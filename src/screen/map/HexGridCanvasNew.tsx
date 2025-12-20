import React, { useRef, useState, useCallback, useEffect } from 'react';
import type { ReactElement } from 'react';
import type { ApiMine, ApiTile, MineType, ApiEvent, FactionListItem } from '../../api/map';
import { RendererManager } from './RendererManager';
import type { RenderData } from './IMapRenderer';
import { MOCK_MODE } from '../../config';

// Import BattleInteractionType from old implementation
type BattleInteractionType = 'our_attack' | 'enemy_attack_our_tile' | 'other_battle' | null;

interface HexGridCanvasProps {
	cols?: number;
	rows?: number;
	tileWidth?: number;
	tileHeight?: number;
	apiTiles?: ApiTile[];
	mines?: ApiMine[];
	events?: ApiEvent[];
	capitals?: { x: number; y: number }[];
	onTileClick?: (x: number, y: number) => void;
	mineIconByType?: Record<MineType, string>;
	capitalIconByZone?: Record<'NORTH' | 'EAST' | 'SOUTH' | 'WEST', string>;
	className?: string;
	clientFactionId?: string | null;
	getBattleInteractionType?: (tile: ApiTile, event: ApiEvent | null) => BattleInteractionType;
	getBattleEventForTile?: (tileId: string) => ApiEvent | null;
	getBattleTimeRemaining?: (event: ApiEvent) => number;
	factions?: FactionListItem[];
	tileDamage?: Record<string, number>; // tile_id/mine_id -> current HP
}

/**
 * HexGridCanvas с поддержкой WebGL и Canvas 2D рендеринга
 * Автоматически выбирает оптимальный рендерер с fallback
 */
export default function HexGridCanvasNew(props: HexGridCanvasProps): ReactElement {
	const {
		cols = 100,
		rows = 50,
		tileWidth = 50,
		tileHeight = 50,
		apiTiles = [],
		mines = [],
		events = [],
		factions = [],
		clientFactionId = null,
		tileDamage = {},
		onTileClick,
	} = props;
	
	// Canvas reference
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	
	// Renderer manager
	const rendererManagerRef = useRef<RendererManager | null>(null);
	const [, setRendererType] = useState<'webgl' | 'canvas2d' | null>(null);
	const [rendererStatus, setRendererStatus] = useState<'initializing' | 'ready' | 'error'>('initializing');
	
	// Canvas size
	const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
	
	// Calculate map dimensions
	const mapDimensions = React.useMemo(() => {
		const hexWidth = tileWidth;
		const hexHeight = tileHeight;
		const ROW_SHIFT_X = -hexWidth * 1.35;
		const ROW_SHIFT_Y = -hexHeight / 1.5;
		const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Hex grid константы (должны совпадать с PixiHexGrid.ts)
		const DIAG_DX = 79.06;
		const DIAG_DY = 12.19;
		const LINE_DX = 22.61;
		const LINE_DY = 67.0;
		
		// Реальные размеры карты (включая ORIGIN)
		const mapWidth = ORIGIN_X + cols * DIAG_DX + (rows - 1) * Math.abs(LINE_DX + ROW_SHIFT_X) + hexWidth * 2;
		const mapHeight = ORIGIN_Y + cols * DIAG_DY + (rows - 1) * (LINE_DY + ROW_SHIFT_Y) + hexHeight * 2;
		
		return { mapWidth, mapHeight };
	}, [cols, rows, tileWidth, tileHeight]);
	
	// Maximum scale constant
	const MAX_SCALE = 2.0;
	
	// Calculate minimum scale
	const minScale = React.useMemo(() => {
		if (canvasSize.width === 0 || canvasSize.height === 0) return 1.0;
		
		const scaleX = canvasSize.width / mapDimensions.mapWidth;
		const scaleY = canvasSize.height / mapDimensions.mapHeight;
		const baseScale = Math.max(scaleX, scaleY);
		return baseScale * 1.4; // Минимальный масштаб: карта хорошо заполняет экран
	}, [canvasSize.width, canvasSize.height, mapDimensions]);
	
	// Кэшируем границы карты на основе реальных координат тайлов от сервера
	const mapBoundaries = React.useMemo(() => {
		// Если нет тайлов, используем дефолтные границы
		if (apiTiles.length === 0 && mines.length === 0) {
			return {
				minWorldX: 0,
				maxWorldX: mapDimensions.mapWidth,
				minWorldY: 0,
				maxWorldY: mapDimensions.mapHeight
			};
		}
		
		// Находим реальные границы тайлов от сервера
		const allItems = [...apiTiles, ...mines];
		
		// Константы hex grid (из PixiHexGrid)
		const DIAG_DX = 79.06;
		const DIAG_DY = 12.19;
		const LINE_DX = 22.61;
		const LINE_DY = 67.0;
		const ORIGIN_X = 1000;
		const ORIGIN_Y = 500;
		const ROW_SHIFT_X = 39.53;
		const ROW_SHIFT_Y = 0;
		
		// Функция hexToScreen (упрощенная из PixiHexGrid)
		const hexToScreen = (x: number, y: number) => {
			const screenX = ORIGIN_X + x * DIAG_DX + y * (LINE_DX + ROW_SHIFT_X);
			const screenY = ORIGIN_Y + x * DIAG_DY + y * (LINE_DY + ROW_SHIFT_Y);
			return { x: screenX, y: screenY };
		};
		
		// Преобразуем все тайлы в screen-координаты
		const screenCoords = allItems.map(item => hexToScreen(item.x, item.y));
		
		// Находим минимальные и максимальные screen-координаты
		let minScreenX = Infinity, maxScreenX = -Infinity;
		let minScreenY = Infinity, maxScreenY = -Infinity;
		
		screenCoords.forEach(coord => {
			minScreenX = Math.min(minScreenX, coord.x);
			maxScreenX = Math.max(maxScreenX, coord.x);
			minScreenY = Math.min(minScreenY, coord.y);
			maxScreenY = Math.max(maxScreenY, coord.y);
		});
		
		// Размер одного тайла в screen-координатах (примерно)
		const tileScreenSize = 67; // LINE_DY
		
		// ========================================
		// 🎯 НАСТРОЙКА ГРАНИЦ (независимо для каждой стороны)
		// ========================================
		// Всего 16 океанских тайлов с каждой стороны
		// Устанавливайте значения от 0 (нет ограничений) до 16 (максимум)
		// Рекомендуется оставлять запас 3-4 тайла до заднего фона
		
		const leftMarginTiles = -105;   // Граница слева (тайлов от края карты)
		const rightMarginTiles = -48;  // Граница справа
		const topMarginTiles = -28;    // Граница сверху
		const bottomMarginTiles = 3; // Граница снизу
		
		// ========================================
		
		const leftMarginPixels = leftMarginTiles * tileScreenSize;
		const rightMarginPixels = rightMarginTiles * tileScreenSize;
		const topMarginPixels = topMarginTiles * tileScreenSize;
		const bottomMarginPixels = bottomMarginTiles * tileScreenSize;
		
		// console.log(`🗺️ [HexGridCanvasNew] Screen bounds BEFORE margin: X(${minScreenX.toFixed(0)} → ${maxScreenX.toFixed(0)}), Y(${minScreenY.toFixed(0)} → ${maxScreenY.toFixed(0)})`);
		
		// Добавляем отступы (независимо для каждой стороны)
		const boundaries = {
			minWorldX: minScreenX - leftMarginPixels,
			maxWorldX: maxScreenX + rightMarginPixels,
			minWorldY: minScreenY - topMarginPixels,
			maxWorldY: maxScreenY + bottomMarginPixels
		};
		
		// console.log(`🔷 [HexGridCanvasNew] Boundaries WITH margin:`);
		// console.log(`   Left:   ${leftMarginTiles} tiles = ${leftMarginPixels}px`);
		// console.log(`   Right:  ${rightMarginTiles} tiles = ${rightMarginPixels}px`);
		// console.log(`   Top:    ${topMarginTiles} tiles = ${topMarginPixels}px`);
		// console.log(`   Bottom: ${bottomMarginTiles} tiles = ${bottomMarginPixels}px`);
		// console.log(`   Final X: ${boundaries.minWorldX.toFixed(0)} → ${boundaries.maxWorldX.toFixed(0)}`);
		// console.log(`   Final Y: ${boundaries.minWorldY.toFixed(0)} → ${boundaries.maxWorldY.toFixed(0)}`);
		
		return boundaries;
	}, [apiTiles, mines, mapDimensions]);
	
	// Function to constrain view within map bounds
	const constrainView = useCallback((view: { x: number; y: number; scale: number }) => {
		// В моковом режиме отключаем все ограничения
		if (MOCK_MODE) {
			return view;
		}
		
		// Constrain scale
		const constrainedScale = Math.max(minScale, Math.min(MAX_SCALE, view.scale));
		
		// Границы в world-координатах фиксированы, применяем их с текущим масштабом
		// view.x и view.y - это screen-координаты, границы - в world-координатах
		// Преобразуем границы из world в screen для текущего масштаба
		const minX = mapBoundaries.minWorldX * constrainedScale;
		const maxX = mapBoundaries.maxWorldX * constrainedScale - canvasSize.width;
		const constrainedX = Math.max(minX, Math.min(maxX, view.x));
		
		const minY = mapBoundaries.minWorldY * constrainedScale;
		const maxY = mapBoundaries.maxWorldY * constrainedScale - canvasSize.height;
		const constrainedY = Math.max(minY, Math.min(maxY, view.y));
		
		return {
			x: constrainedX,
			y: constrainedY,
			scale: constrainedScale
		};
	}, [minScale, mapBoundaries, canvasSize.width, canvasSize.height]);
	
	// Calculate initial view (centered map)
	const initialView = React.useMemo(() => {
		if (canvasSize.width === 0 || canvasSize.height === 0) {
			return { x: 0, y: 0, scale: 1.0 };
		}
		
		// 🎯 НАЧАЛЬНЫЙ ЗУМ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
		// Варианты:
		// const scale = minScale;                    // Минимальный зум
		// const scale = minScale * 1.5;              // В 1.5 раза больше минимального
		// const scale = (minScale + MAX_SCALE) / 2;  // Среднее между min и max
		// const scale = MAX_SCALE;                   // Максимальный зум
		const scale = MAX_SCALE / 2; // 👈 Установите нужное значение здесь
		
		const scaledMapWidth = mapDimensions.mapWidth * scale;
		const scaledMapHeight = mapDimensions.mapHeight * scale;
		
		// Центрируем карту по середине
		const centerX = (scaledMapWidth - canvasSize.width) / 2;
		const centerY = (scaledMapHeight - canvasSize.height) / 2;
		
		// 🎯 СМЕЩЕНИЕ НАЧАЛЬНОЙ ПОЗИЦИИ КАРТЫ
		// view.x/y - это позиция КАМЕРЫ (левый верхний угол видимой области)
		// Для показа ЛЕВОЙ части: уменьшаем view.x (отрицательное offset)
		// Для показа НИЖНЕЙ части: увеличиваем view.y (положительное offset)
		const offsetX = -1650;  // Еще левее (показываем левую часть карты)
		const offsetY = 1050;    // Вниз (показываем нижнюю часть карты)
		
		const beforeConstraint = { x: centerX + offsetX, y: centerY + offsetY, scale };
		const afterConstraint = constrainView(beforeConstraint);
		
		// console.log(`🎯 [HexGridCanvasNew] Initial view:`);
		// console.log(`   Before constraint: x=${beforeConstraint.x.toFixed(0)}, y=${beforeConstraint.y.toFixed(0)}`);
		// console.log(`   After constraint:  x=${afterConstraint.x.toFixed(0)}, y=${afterConstraint.y.toFixed(0)}`);
		// console.log(`   Offset applied: offsetX=${offsetX}, offsetY=${offsetY}`);
		
		return afterConstraint;
	}, [minScale, mapDimensions, canvasSize, constrainView]);
	
	// View state (initialize with calculated initial view)
	const [view, setView] = useState(initialView);
	
	// Track if initial view has been set (to prevent resetting on data updates)
	const initialViewSetRef = useRef(false);
	
	// Set initial view ONLY ONCE when canvas size becomes available
	// DO NOT reset view when apiTiles, factions, or other data changes!
	React.useEffect(() => {
		if (canvasSize.width > 0 && canvasSize.height > 0 && !initialViewSetRef.current) {
			// console.log('🎯 [HexGridCanvasNew] Setting initial view (first time only)');
			// Use functional update to access latest initialView without adding it to dependencies
			setView(() => {
				// Recalculate initial view at the moment of first render
				const scale = MAX_SCALE / 2;
				const scaledMapWidth = mapDimensions.mapWidth * scale;
				const scaledMapHeight = mapDimensions.mapHeight * scale;
				const centerX = (scaledMapWidth - canvasSize.width) / 2;
				const centerY = (scaledMapHeight - canvasSize.height) / 2;
				const offsetX = -1650;
				const offsetY = 1050;
				const calculatedView = { x: centerX + offsetX, y: centerY + offsetY, scale };
				const constrainedView = constrainView(calculatedView);
				// console.log('   View set to:', constrainedView);
				return constrainedView;
			});
			initialViewSetRef.current = true;
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [canvasSize.width, canvasSize.height]);
	
	// Debug: Log when props change (to verify view is NOT reset)
	React.useEffect(() => {
		if (initialViewSetRef.current) {
			// console.log('📦 [HexGridCanvasNew] Props updated, but view should NOT reset:', {
			// 	tilesCount: apiTiles.length,
			// 	minesCount: mines.length,
			// 	eventsCount: events.length,
			// 	factionsCount: factions.length,
			// 	currentView: { x: Math.round(view.x), y: Math.round(view.y), scale: view.scale.toFixed(2) }
			// });
		}
	}, [apiTiles.length, mines.length, events.length, factions.length, view.x, view.y, view.scale]);
	
	// Инициализация рендерера
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		
		const initRenderer = async () => {
			// console.log('🎨 [HexGridCanvas] Initializing renderer...');
			setRendererStatus('initializing');
			
			// Создаем renderer manager
			const manager = new RendererManager();
			rendererManagerRef.current = manager;
			
			// Инициализируем рендерер
			const result = await manager.initializeRenderer(canvas);
			
			if (result.success && result.renderer) {
				setRendererType(result.renderer.getType());
				setRendererStatus('ready');
				// console.log(`✅ [HexGridCanvas] Renderer initialized: ${result.renderer.getType()}`);
			} else {
				setRendererStatus('error');
				console.error(`❌ [HexGridCanvas] Failed to initialize renderer: ${result.error}`);
			}
		};
		
		initRenderer();
		
		// Cleanup
		return () => {
			if (rendererManagerRef.current) {
				rendererManagerRef.current.destroy();
				rendererManagerRef.current = null;
			}
		};
	}, []);
	
// Обновление размера canvas
useEffect(() => {
	const container = containerRef.current;
	if (!container) return;
	
	const updateSize = () => {
		const width = container.clientWidth;
		const height = container.clientHeight;
		
		// Сохраняем старый размер для пересчета view
		const oldWidth = canvasSize.width;
		const oldHeight = canvasSize.height;
		
		setCanvasSize({ width, height });
		
		// Обновляем размер рендерера
		const renderer = rendererManagerRef.current?.getRenderer();
		if (renderer) {
			renderer.resize(width, height);
		}
		
		// ИСПРАВЛЕНИЕ: При resize НЕ меняем масштаб, только пересчитываем позицию
		// чтобы сохранить видимую область карты
		if (oldWidth > 0 && oldHeight > 0 && initialViewSetRef.current) {
			setView(currentView => {
				// Вычисляем какая точка мира была в центре старого экрана
				const centerWorldX = (currentView.x + oldWidth / 2) / currentView.scale;
				const centerWorldY = (currentView.y + oldHeight / 2) / currentView.scale;
				
				// Вычисляем новую позицию view чтобы эта же точка осталась в центре нового экрана
				// МАСШТАБ НЕ МЕНЯЕМ - оставляем currentView.scale
				const newX = centerWorldX * currentView.scale - width / 2;
				const newY = centerWorldY * currentView.scale - height / 2;
				
				// Применяем ограничения view
				const constrainedView = constrainView({ x: newX, y: newY, scale: currentView.scale });
				
				return constrainedView;
			});
		}
	};
	
	updateSize();
	
	const resizeObserver = new ResizeObserver(updateSize);
	resizeObserver.observe(container);
	
	return () => resizeObserver.disconnect();
}, [mapDimensions, constrainView]);
	
	// Рендеринг карты
	useEffect(() => {
		if (rendererStatus !== 'ready') return;
		
		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer) return;
		
		// Подготовка данных для рендеринга
		const renderData: RenderData = {
			tiles: apiTiles,
			mines: mines,
			events: events,
			factions: factions,
			clientFactionId: clientFactionId,
			tileDamage: tileDamage,
			viewX: view.x,
			viewY: view.y,
			viewScale: view.scale,
			width: canvasSize.width,
			height: canvasSize.height,
			tileWidth: tileWidth,
			tileHeight: tileHeight,
			cols: cols,
			rows: rows,
		};
		
		// Рендерим (WebGL рендерер может быть асинхронным)
		const result = renderer.render(renderData);
		if (result instanceof Promise) {
			result.catch((error) => {
				console.error('❌ [HexGridCanvas] Render error:', error);
			});
		}
	}, [rendererStatus, apiTiles, mines, events, factions, clientFactionId, tileDamage, view, canvasSize, tileWidth, tileHeight, cols, rows]);
	
	// Обработка zoom (колесо мыши) с учетом позиции курсора
	const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
		e.preventDefault();
		
		const canvas = canvasRef.current;
		if (!canvas) return;
		
		const rect = canvas.getBoundingClientRect();
		const mouseX = e.clientX - rect.left;
		const mouseY = e.clientY - rect.top;
		
		const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
		
		setView(prev => {
			// Ограничиваем масштаб (максимум 2x)
			const newScale = Math.max(minScale, Math.min(MAX_SCALE, prev.scale * zoomFactor));
			
			// Вычисляем world координаты под курсором
			const worldX = (mouseX + prev.x) / prev.scale;
			const worldY = (mouseY + prev.y) / prev.scale;
			
			// Вычисляем новую позицию view чтобы world точка осталась под курсором
			const newX = worldX * newScale - mouseX;
			const newY = worldY * newScale - mouseY;
			
			// Применяем ограничения границ
			return constrainView({
				x: newX,
				y: newY,
				scale: newScale,
			});
		});
	}, [minScale, constrainView]);
	
	// Обработка перетаскивания (pan)
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
	const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
	
	// Touch state для pinch-zoom
	const touchStateRef = useRef<{
		initialDistance: number;
		initialScale: number;
		initialCenter: { x: number; y: number };
		initialView: { x: number; y: number; scale: number };
	} | null>(null);
	
	const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
		// Запоминаем начальную позицию для определения клика vs drag
		pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
		setDragStart({ x: e.clientX, y: e.clientY });
		e.currentTarget.setPointerCapture(e.pointerId);
	}, []);
	
	const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
		// Начинаем drag только если сдвинулись более чем на 5px
		if (!isDragging && pointerDownPosRef.current) {
			const dx = e.clientX - pointerDownPosRef.current.x;
			const dy = e.clientY - pointerDownPosRef.current.y;
			const distance = Math.sqrt(dx * dx + dy * dy);
			
			if (distance > 5) {
				setIsDragging(true);
			}
		}
		
		if (!isDragging) return;
		
		const dx = e.clientX - dragStart.x;
		const dy = e.clientY - dragStart.y;
		
		// Движение одинаковое при любом масштабе (не делим на scale)
		setView(prev => constrainView({
			...prev,
			x: prev.x - dx,
			y: prev.y - dy,
		}));
		
		setDragStart({ x: e.clientX, y: e.clientY });
	}, [isDragging, dragStart, constrainView]);
	
	const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
		// Если не было перетаскивания - это клик
		if (!isDragging && pointerDownPosRef.current && onTileClick) {
			const dx = e.clientX - pointerDownPosRef.current.x;
			const dy = e.clientY - pointerDownPosRef.current.y;
			const distance = Math.sqrt(dx * dx + dy * dy);
			
			// Клик только если сдвиг меньше 5px
			if (distance < 5) {
				const renderer = rendererManagerRef.current?.getRenderer();
				if (renderer) {
					const rect = e.currentTarget.getBoundingClientRect();
					const screenX = e.clientX - rect.left;
					const screenY = e.clientY - rect.top;
					
					const tile = renderer.getTileAtScreenPosition(screenX, screenY);
					if (tile) {
						onTileClick(tile.x, tile.y);
					}
				}
			}
		}
		
		setIsDragging(false);
		pointerDownPosRef.current = null;
		e.currentTarget.releasePointerCapture(e.pointerId);
	}, [isDragging, onTileClick]);
	
	// Pinch-zoom для мобильных (touch events)
	const getTouchDistance = useCallback((touch1: Touch, touch2: Touch) => {
		const dx = touch1.clientX - touch2.clientX;
		const dy = touch1.clientY - touch2.clientY;
		return Math.sqrt(dx * dx + dy * dy);
	}, []);
	
	const getTouchCenter = useCallback((touch1: Touch, touch2: Touch, rect: DOMRect) => {
		return {
			x: (touch1.clientX + touch2.clientX) / 2 - rect.left,
			y: (touch1.clientY + touch2.clientY) / 2 - rect.top,
		};
	}, []);
	
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		
		const onTouchStart = (e: TouchEvent) => {
			if (e.touches.length === 2) {
				e.preventDefault();
				const rect = canvas.getBoundingClientRect();
				const distance = getTouchDistance(e.touches[0], e.touches[1]);
				const center = getTouchCenter(e.touches[0], e.touches[1], rect);
				
				touchStateRef.current = {
					initialDistance: distance,
					initialScale: view.scale,
					initialCenter: center,
					initialView: { ...view },
				};
			}
		};
		
		const onTouchMove = (e: TouchEvent) => {
			if (e.touches.length === 2 && touchStateRef.current) {
				e.preventDefault();
				const rect = canvas.getBoundingClientRect();
				const currentDistance = getTouchDistance(e.touches[0], e.touches[1]);
				const currentCenter = getTouchCenter(e.touches[0], e.touches[1], rect);
				
			// Вычисляем изменение масштаба
			const scaleChange = currentDistance / touchStateRef.current.initialDistance;
			let newScale = touchStateRef.current.initialScale * scaleChange;
			newScale = Math.max(minScale, Math.min(MAX_SCALE, newScale));
			
			// Вычисляем world координаты центра pinch
			const worldCenterX = (touchStateRef.current.initialCenter.x + touchStateRef.current.initialView.x) / touchStateRef.current.initialView.scale;
			const worldCenterY = (touchStateRef.current.initialCenter.y + touchStateRef.current.initialView.y) / touchStateRef.current.initialView.scale;
			
			// Вычисляем смещение центра
			const centerDeltaX = currentCenter.x - touchStateRef.current.initialCenter.x;
			const centerDeltaY = currentCenter.y - touchStateRef.current.initialCenter.y;
			
			// Новая позиция view чтобы сохранить world точку под центром pinch
			const newX = worldCenterX * newScale - (touchStateRef.current.initialCenter.x + centerDeltaX);
			const newY = worldCenterY * newScale - (touchStateRef.current.initialCenter.y + centerDeltaY);
			
			// Применяем ограничения границ
			setView(constrainView({
				x: newX,
				y: newY,
				scale: newScale,
			}));
			}
		};
		
		const onTouchEnd = (e: TouchEvent) => {
			if (e.touches.length < 2) {
				touchStateRef.current = null;
			}
		};
		
		canvas.addEventListener('touchstart', onTouchStart, { passive: false });
		canvas.addEventListener('touchmove', onTouchMove, { passive: false });
		canvas.addEventListener('touchend', onTouchEnd);
		
		return () => {
			canvas.removeEventListener('touchstart', onTouchStart);
			canvas.removeEventListener('touchmove', onTouchMove);
			canvas.removeEventListener('touchend', onTouchEnd);
		};
	}, [view, minScale, getTouchDistance, getTouchCenter, constrainView]);
	
	return (
		<div 
			ref={containerRef}
			style={{ 
				width: '100%', 
				height: '100%', 
				position: 'relative',
				overflow: 'hidden',
			}}
		>
		<canvas
			ref={canvasRef}
			width={canvasSize.width * (window.devicePixelRatio || 1)}
			height={canvasSize.height * (window.devicePixelRatio || 1)}
			onWheel={handleWheel}
			onPointerDown={handlePointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={handlePointerUp}
			style={{
				display: 'block',
				width: `${canvasSize.width}px`,
				height: `${canvasSize.height}px`,
				touchAction: 'none',
				cursor: isDragging ? 'grabbing' : 'pointer',
			}}
		/>
			
			
			
		</div>
	);
}

