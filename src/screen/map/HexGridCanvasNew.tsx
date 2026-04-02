import React, { useRef, useState, useCallback, useEffect, useLayoutEffect } from 'react';
import type { ReactElement } from 'react';
import type { ApiMine, ApiTile, MineType, ApiEvent, FactionListItem } from '../../api/map';
import { RendererManager } from './RendererManager';
import type { RenderData } from './IMapRenderer';
import { MOCK_MODE } from '../../config';
import { apiHexToWorldXY } from './mapHexWorldCoords';

// ОПТИМИЗАЦИЯ: Интерфейс для хранения последних данных рендера
interface LastRenderData extends RenderData {
	// Маркер для проверки инициализации
	initialized: boolean;
}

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
	immunityOutcomeByKey?: Record<string, 'win' | 'lose'>;
	pendingReportKeys?: Set<string>; // Ключи клеток/шахт, для которых виджет еще не завершился
	getBattleInteractionType?: (tile: ApiTile, event: ApiEvent | null) => BattleInteractionType;
	getBattleEventForTile?: (tileId: string) => ApiEvent | null;
	getBattleTimeRemaining?: (event: ApiEvent) => number;
	factions?: FactionListItem[];
	tileDamage?: Record<string, number>; // tile_id/mine_id -> current HP
	visibleTileIds?: Set<string>; // FOG OF WAR: Set of visible tile IDs
	fogShaderEnabled?: boolean; // Debug: animate fog via shader (no extra WebGL context)
	onRenderComplete?: () => void; // Callback когда карта полностью отрисована
	onViewportChange?: (viewport: { x: number; y: number; scale: number }) => void; // Callback при изменении viewport
	onRendererError?: (error: string) => void; // Callback если рендерер не смог инициализироваться
	isMapVisible?: boolean; // Остановить ticker при скрытой карте (переключение вкладок) — экономия памяти
	/** Смена requestId центрирует камеру на гексе (apiX, apiY) при текущем scale. */
	focusTileRequest?: { apiX: number; apiY: number; requestId: number };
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
		immunityOutcomeByKey = {},
		pendingReportKeys = new Set(),
		tileDamage = {},
		onTileClick,
		visibleTileIds,
		fogShaderEnabled,
		onRenderComplete,
		onViewportChange,
		onRendererError,
		isMapVisible = true,
		focusTileRequest,
	} = props;
	
	// Canvas reference
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	
	// Храним onRenderComplete в ref чтобы всегда использовать актуальную версию
	const onRenderCompleteRef = useRef(onRenderComplete);
	useEffect(() => {
		onRenderCompleteRef.current = onRenderComplete;
	}, [onRenderComplete]);

	// Храним onRendererError в ref чтобы всегда использовать актуальную версию
	const onRendererErrorRef = useRef(onRendererError);
	useEffect(() => {
		onRendererErrorRef.current = onRendererError;
	}, [onRendererError]);
	
	// ОПТИМИЗАЦИЯ: Ref для хранения последних данных (чтобы не пересоздавать при каждом view изменении)
	const lastRenderDataRef = useRef<LastRenderData | null>(null);
	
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
		
		return { mapWidth, mapHeight, rows, cols };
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
	const constrainView = useCallback((
		view: { x: number; y: number; scale: number },
		options?: { preserveScale?: boolean }
	) => {
		// В моковом режиме отключаем все ограничения
		if (MOCK_MODE) {
			// console.log('🔒 [DEBUG] constrainView: MOCK_MODE, no constraints');
			return view;
		}
		
		const preserveScale = options?.preserveScale === true;

		// Constrain scale
		const constrainedScale = preserveScale
			? Math.min(MAX_SCALE, view.scale)
			: Math.max(minScale, Math.min(MAX_SCALE, view.scale));
		
		// Получаем границы допустимой области видимости из renderer (красный прямоугольник)
		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer) {
			// console.log('🔒 [DEBUG] constrainView: renderer not ready');
			// Если границы не готовы, возвращаем view без изменений
			return { ...view, scale: constrainedScale };
		}
		
		// Проверяем что метод существует (WebGLRenderer)
		if (!('getViewportBounds' in renderer)) {
			// console.log('🔒 [DEBUG] constrainView: getViewportBounds method not found');
			return { ...view, scale: constrainedScale };
		}
		
		const bounds = (renderer as any).getViewportBounds();
		
		// Проверяем что границы инициализированы
		if (bounds.minX === 0 && bounds.maxX === 0 && bounds.minY === 0 && bounds.maxY === 0) {
			// console.log('🔒 [DEBUG] constrainView: bounds not initialized yet, using unconstrained view');
			return { ...view, scale: constrainedScale };
		}
		
		// Вычисляем размеры красного прямоугольника в world координатах
		const boundsWidth = bounds.maxX - bounds.minX;
		const boundsHeight = bounds.maxY - bounds.minY;
		
		// Вычисляем минимальный scale, при котором bounds полностью помещается в canvas
		// (красный прямоугольник должен всегда заполнять экран целиком)
		const minScaleX = canvasSize.width / boundsWidth;
		const minScaleY = canvasSize.height / boundsHeight;
		const minAllowedScale = Math.max(minScaleX, minScaleY);
		
		// Ограничиваем scale: не меньше minAllowedScale, не больше MAX_SCALE
		// При resize (например, из‑за клавиатуры) не хотим авто‑увеличения масштаба — иначе карта "растягивается".
		const finalConstrainedScale = preserveScale
			? constrainedScale
			: Math.max(minAllowedScale, Math.min(MAX_SCALE, constrainedScale));
		
		// console.log('🔒 [DEBUG] constrainView called:', {
		// 	inputView: { x: view.x.toFixed(0), y: view.y.toFixed(0), scale: view.scale.toFixed(2) },
		// 	bounds: { minX: bounds.minX.toFixed(0), maxX: bounds.maxX.toFixed(0), minY: bounds.minY.toFixed(0), maxY: bounds.maxY.toFixed(0) },
		// 	canvasSize: { width: canvasSize.width, height: canvasSize.height },
		// 	boundsSize: { width: boundsWidth.toFixed(0), height: boundsHeight.toFixed(0) },
		// 	scaleConstraints: { 
		// 		minAllowed: minAllowedScale.toFixed(2), 
		// 		maxAllowed: MAX_SCALE.toFixed(2),
		// 		input: view.scale.toFixed(2),
		// 		output: finalConstrainedScale.toFixed(2)
		// 	}
		// });
		
		// Границы определяют world-координаты допустимой области (красный прямоугольник)
		// view.x, view.y - позиция камеры в world координатах
		// Спрайт на экране: screenX = worldX * scale - view.x
		
		// Левый край canvas показывает world координату: view.x / scale
		// Правый край canvas показывает: (view.x + canvas.width) / scale
		// Нам нужно: bounds.minX <= view.x/scale И (view.x + canvas.width)/scale <= bounds.maxX
		
		// Ограничения для view.x:
		// view.x >= bounds.minX * scale  (левый край не левее bounds.minX)
		// view.x <= bounds.maxX * scale - canvas.width  (правый край не правее bounds.maxX)
		
		const minViewX = bounds.minX * finalConstrainedScale;
		const maxViewX = bounds.maxX * finalConstrainedScale - canvasSize.width;
		const minViewY = bounds.minY * finalConstrainedScale;
		const maxViewY = bounds.maxY * finalConstrainedScale - canvasSize.height;
		
		// console.log('🔒 [DEBUG] Calculated limits:', {
		// 	minViewX: minViewX.toFixed(0),
		// 	maxViewX: maxViewX.toFixed(0),
		// 	minViewY: minViewY.toFixed(0),
		// 	maxViewY: maxViewY.toFixed(0)
		// });
		
		// Если canvas больше чем допустимая область, центрируем
		let constrainedX: number;
		let constrainedY: number;
		
		if (minViewX > maxViewX) {
			// Canvas шире чем bounds, центрируем по X
			constrainedX = (minViewX + maxViewX) / 2;
			// console.log('🔒 [DEBUG] Canvas wider than bounds, centering X at', constrainedX.toFixed(0));
		} else {
			constrainedX = Math.max(minViewX, Math.min(maxViewX, view.x));
		}
		
		if (minViewY > maxViewY) {
			// Canvas выше чем bounds, центрируем по Y
			constrainedY = (minViewY + maxViewY) / 2;
			// console.log('🔒 [DEBUG] Canvas taller than bounds, centering Y at', constrainedY.toFixed(0));
		} else {
			constrainedY = Math.max(minViewY, Math.min(maxViewY, view.y));
		}
		
		const result = {
			x: constrainedX,
			y: constrainedY,
			scale: finalConstrainedScale
		};
		
		// const wasConstrained = constrainedX !== view.x || constrainedY !== view.y;
		// if (wasConstrained) {
		// 	console.log('🔒 [DEBUG] View WAS constrained:', {
		// 		before: { x: view.x.toFixed(0), y: view.y.toFixed(0) },
		// 		after: { x: constrainedX.toFixed(0), y: constrainedY.toFixed(0) }
		// 	});
		// }
		
		return result;
	}, [minScale, canvasSize.width, canvasSize.height]);
	
	// Calculate initial view (centered on player's faction tiles)
	const initialView = React.useMemo(() => {
		if (canvasSize.width === 0 || canvasSize.height === 0) {
			return { x: 0, y: 0, scale: 1.0 };
		}
		
		// 🎯 ЦЕНТРИРОВАНИЕ НА СТОЛИЦЕ СВОЕЙ ФРАКЦИИ (fallback: тайлы фракции -> все тайлы)
		let centerTileX = 50; // Дефолт - центр карты
		let centerTileY = 25;

		// 1) Пытаемся центрироваться на столице моей фракции
		const myFaction = clientFactionId ? factions.find(f => f.id === clientFactionId) : null;
		if (myFaction?.capital?.x != null && myFaction?.capital?.y != null) {
			centerTileX = myFaction.capital.x;
			centerTileY = myFaction.capital.y;
		} else if (myFaction?.capital_tile_id) {
			const capitalTile = apiTiles.find(t => t.id === myFaction.capital_tile_id);
			if (capitalTile) {
				centerTileX = capitalTile.x;
				centerTileY = capitalTile.y;
			}
		} else {
			// 2) Фолбэк: тайлы своей фракции (среднее)
			const myFactionTiles = clientFactionId
				? apiTiles.filter(t => t.faction_id === clientFactionId)
				: [];

			if (myFactionTiles.length > 0) {
				const avgX = myFactionTiles.reduce((sum, t) => sum + t.x, 0) / myFactionTiles.length;
				const avgY = myFactionTiles.reduce((sum, t) => sum + t.y, 0) / myFactionTiles.length;
				centerTileX = avgX;
				centerTileY = avgY;
			} else if (apiTiles.length > 0) {
				// 3) Фолбэк: все тайлы (среднее)
				const avgX = apiTiles.reduce((sum, t) => sum + t.x, 0) / apiTiles.length;
				const avgY = apiTiles.reduce((sum, t) => sum + t.y, 0) / apiTiles.length;
				centerTileX = avgX;
				centerTileY = avgY;
			}
		}
		
		// Конвертируем тайловые координаты в world-координаты
		// Используем ТУ ЖЕ формулу что и в PixiHexGrid.apiCoordsToScreen()
		const DIAG_DX = 79.06;
		const DIAG_DY = 12.19;
		const LINE_DX = 22.61;
		const LINE_DY = 67.0;
		const ROW_SHIFT_X = -tileWidth * 1.35;
		const ROW_SHIFT_Y = -tileHeight / 1.5;
		const ORIGIN_X = (mapDimensions.rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (mapDimensions.rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		const centerWorldX = ORIGIN_X + centerTileX * DIAG_DX + centerTileY * LINE_DX + centerTileY * ROW_SHIFT_X;
		const centerWorldY = ORIGIN_Y + centerTileX * DIAG_DY + centerTileY * LINE_DY + centerTileY * ROW_SHIFT_Y;
		
		console.log(`🎯 [DEBUG] Center world coords: x=${centerWorldX.toFixed(0)}, y=${centerWorldY.toFixed(0)}`);
		
		// Начальный зум - максимальный
		const scale = MAX_SCALE;
		
		// Вычисляем позицию камеры чтобы центрировать на этих координатах
		const viewX = centerWorldX * scale - canvasSize.width / 2;
		const viewY = centerWorldY * scale - canvasSize.height / 2;
		
		const beforeConstraint = { x: viewX, y: viewY, scale };
		const afterConstraint = constrainView(beforeConstraint);
		
		console.log(`🎯 [DEBUG] Initial view (unconstrained): x=${afterConstraint.x.toFixed(0)}, y=${afterConstraint.y.toFixed(0)}, scale=${afterConstraint.scale.toFixed(2)}`);
		
		return afterConstraint;
	}, [minScale, canvasSize, constrainView, apiTiles, factions, clientFactionId, tileWidth, tileHeight, mapDimensions.rows]);
	
	// View state (initialize with calculated initial view)
	const [view, setView] = useState(initialView);

	// Ref для текущих view значений (чтобы использовать актуальные при полном рендере)
	// Держим рядом с view, чтобы можно было синхронно обновлять ref при установке initial view.
	const viewRef = useRef(view);
	viewRef.current = view;
	
	// Notify parent about viewport changes
	useLayoutEffect(() => {
		if (onViewportChange) {
			onViewportChange({ x: view.x, y: view.y, scale: view.scale });
		}
	}, [view.x, view.y, view.scale, onViewportChange]);

	// RAF для плавного перемещения камеры к столице
	const focusAnimationRafRef = useRef<number | null>(null);

	// Программный фокус на гекс (например «к столице») — плавная анимация ease-out
	useEffect(() => {
		if (!focusTileRequest || focusTileRequest.requestId < 1) return;
		if (canvasSize.width === 0 || canvasSize.height === 0) return;
		const { worldX, worldY } = apiHexToWorldXY(
			focusTileRequest.apiX,
			focusTileRequest.apiY,
			tileWidth,
			tileHeight,
			mapDimensions.rows,
		);

		const scale = viewRef.current.scale;
		const targetX = worldX * scale - canvasSize.width / 2;
		const targetY = worldY * scale - canvasSize.height / 2;
		const target = constrainView({ x: targetX, y: targetY, scale }, { preserveScale: true });

		const startX = viewRef.current.x;
		const startY = viewRef.current.y;

		// Если уже почти там — не анимируем
		if (Math.abs(target.x - startX) < 1 && Math.abs(target.y - startY) < 1) return;

		if (focusAnimationRafRef.current !== null) {
			cancelAnimationFrame(focusAnimationRafRef.current);
			focusAnimationRafRef.current = null;
		}

		const DURATION_MS = 600;
		const startTime = performance.now();

		const tick = (now: number) => {
			const elapsed = now - startTime;
			const rawT = Math.min(elapsed / DURATION_MS, 1);
			// Cubic ease-out: быстро стартует, плавно тормозит
			const t = 1 - Math.pow(1 - rawT, 3);

			const x = startX + (target.x - startX) * t;
			const y = startY + (target.y - startY) * t;
			const next = { x, y, scale: target.scale };
			viewRef.current = next;
			setView(next);

			if (rawT < 1) {
				focusAnimationRafRef.current = requestAnimationFrame(tick);
			} else {
				focusAnimationRafRef.current = null;
			}
		};

		focusAnimationRafRef.current = requestAnimationFrame(tick);

		return () => {
			if (focusAnimationRafRef.current !== null) {
				cancelAnimationFrame(focusAnimationRafRef.current);
				focusAnimationRafRef.current = null;
			}
		};
	}, [
		focusTileRequest?.requestId,
		focusTileRequest?.apiX,
		focusTileRequest?.apiY,
		canvasSize.width,
		canvasSize.height,
		tileWidth,
		tileHeight,
		mapDimensions.rows,
		constrainView,
	]);
	
	// Track if initial view has been set (to prevent resetting on data updates)
	const initialViewSetRef = useRef(false);

	// Track user interactions to avoid stealing camera after user panned/zoomed
	const userInteractedRef = useRef(false);
	// Track for which faction we already auto-centered on capital (so changing faction can re-center)
	const autoCenteredCapitalForFactionIdRef = useRef<string | null>(null);
	
	// Track if viewport bounds have been applied
	const boundsAppliedRef = useRef(false);
	
// Bounds применяются автоматически после рендера в RAF callback выше
// Этот useEffect нужен только как fallback если что-то пошло не так
React.useEffect(() => {
	if (boundsAppliedRef.current) return;
	if (!initialViewSetRef.current) return;
	if (apiTiles.length === 0) return;
	if (rendererStatus !== 'ready') return;
	
	// Проверяем через некоторое время если bounds всё ещё не применены
	const fallbackTimer = setTimeout(() => {
		if (boundsAppliedRef.current) return; // Уже применены
		
		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer || !('getViewportBounds' in renderer)) return;
		
		const bounds = (renderer as any).getViewportBounds();
		if (!bounds || (bounds.minX === 0 && bounds.maxX === 0 && bounds.minY === 0 && bounds.maxY === 0)) {
			// console.log('🔒 [DEBUG] Bounds still not ready (fallback)');
			return;
		}
		
		// console.log('🔒 [DEBUG] Applying bounds constraints (fallback)');
		setView(currentView => constrainView(currentView, { preserveScale: true }));
		boundsAppliedRef.current = true;
	}, 500); // Fallback через 500мс
	
	return () => clearTimeout(fallbackTimer);
}, [rendererStatus, constrainView, apiTiles.length]);
	
	// Set initial view ONLY ONCE when canvas size becomes available
	// DO NOT reset view when apiTiles, factions, or other data changes!
	React.useEffect(() => {
		if (canvasSize.width > 0 && canvasSize.height > 0 && !initialViewSetRef.current && apiTiles.length > 0) {
			console.log('🎯 [DEBUG] Setting initial view ONCE with tiles data');
			// Use functional update to access latest initialView without adding it to dependencies
			setView(() => {
				// Recalculate initial view centered on capital of player's faction (fallbacks below)
				const myFaction = clientFactionId ? factions.find(f => f.id === clientFactionId) : null;
				let centerTileX: number | null = null;
				let centerTileY: number | null = null;

				if (myFaction?.capital?.x != null && myFaction?.capital?.y != null) {
					centerTileX = myFaction.capital.x;
					centerTileY = myFaction.capital.y;
					autoCenteredCapitalForFactionIdRef.current = clientFactionId;
				} else if (myFaction?.capital_tile_id) {
					const capitalTile = apiTiles.find(t => t.id === myFaction.capital_tile_id);
					if (capitalTile) {
						centerTileX = capitalTile.x;
						centerTileY = capitalTile.y;
						autoCenteredCapitalForFactionIdRef.current = clientFactionId;
					}
				}

				// Fallback: center on my faction tiles average
				if (centerTileX == null || centerTileY == null) {
					const myFactionTiles = clientFactionId
						? apiTiles.filter(t => t.faction_id === clientFactionId)
						: [];
					if (myFactionTiles.length > 0) {
						centerTileX = myFactionTiles.reduce((sum, t) => sum + t.x, 0) / myFactionTiles.length;
						centerTileY = myFactionTiles.reduce((sum, t) => sum + t.y, 0) / myFactionTiles.length;
					}
				}

				// Fallback: center on all tiles average
				if ((centerTileX == null || centerTileY == null) && apiTiles.length > 0) {
					centerTileX = apiTiles.reduce((sum, t) => sum + t.x, 0) / apiTiles.length;
					centerTileY = apiTiles.reduce((sum, t) => sum + t.y, 0) / apiTiles.length;
				}

				// Last fallback: default center
				const avgX = centerTileX ?? 50;
				const avgY = centerTileY ?? 25;
				
				// Используем ТУ ЖЕ формулу что и в PixiHexGrid.apiCoordsToScreen()
				const DIAG_DX = 79.06;
				const DIAG_DY = 12.19;
				const LINE_DX = 22.61;
				const LINE_DY = 67.0;
				const ROW_SHIFT_X = -tileWidth * 1.35;
				const ROW_SHIFT_Y = -tileHeight / 1.5;
				const ORIGIN_X = (mapDimensions.rows - 1) * Math.abs(ROW_SHIFT_X);
				const ORIGIN_Y = (mapDimensions.rows - 1) * Math.abs(ROW_SHIFT_Y);
				
			const centerWorldX = ORIGIN_X + avgX * DIAG_DX + avgY * LINE_DX + avgY * ROW_SHIFT_X;
			const centerWorldY = ORIGIN_Y + avgX * DIAG_DY + avgY * LINE_DY + avgY * ROW_SHIFT_Y;
			
			const scale = MAX_SCALE; // Максимальный зум
			const viewX = centerWorldX * scale - canvasSize.width / 2;
			const viewY = centerWorldY * scale - canvasSize.height / 2;
			
			const calculatedView = { x: viewX, y: viewY, scale };
			console.log('🎯 [DEBUG] Initial view calculated:', { x: calculatedView.x.toFixed(0), y: calculatedView.y.toFixed(0), scale: calculatedView.scale.toFixed(2) });
			
			// Пытаемся применить constraints если bounds уже готовы
			const renderer = rendererManagerRef.current?.getRenderer();
			if (renderer && 'getViewportBounds' in renderer) {
				const bounds = (renderer as any).getViewportBounds();
				if (bounds && !(bounds.minX === 0 && bounds.maxX === 0)) {
					// console.log('🔒 [DEBUG] Bounds available, applying constraints to initial view');
					const constrainedView = constrainView(calculatedView);
					boundsAppliedRef.current = true;
					// Синхронно обновляем viewRef, чтобы первый heavy render не произошёл в (0,0,1)
					viewRef.current = constrainedView;
					return constrainedView;
				}
			}
			
			console.log('🎯 [DEBUG] Bounds not ready, using unconstrained view (will be corrected later)');
			// Синхронно обновляем viewRef, чтобы первый heavy render не произошёл в (0,0,1)
			viewRef.current = calculatedView;
			return calculatedView;
			});
			initialViewSetRef.current = true;
		}
	}, [canvasSize.width, canvasSize.height, apiTiles, factions, clientFactionId, tileWidth, tileHeight, mapDimensions.rows]);

	// If clientFactionId/factions arrive after initial render (or after token switch), auto-center ONCE on capital.
	React.useEffect(() => {
		if (userInteractedRef.current) return;
		if (canvasSize.width === 0 || canvasSize.height === 0) return;
		if (apiTiles.length === 0) return;
		if (!clientFactionId) return;
		if (autoCenteredCapitalForFactionIdRef.current === clientFactionId) return;

		const myFaction = factions.find(f => f.id === clientFactionId);
		let capX: number | null = null;
		let capY: number | null = null;

		if (myFaction?.capital?.x != null && myFaction?.capital?.y != null) {
			capX = myFaction.capital.x;
			capY = myFaction.capital.y;
		} else if (myFaction?.capital_tile_id) {
			const capitalTile = apiTiles.find(t => t.id === myFaction.capital_tile_id);
			if (capitalTile) {
				capX = capitalTile.x;
				capY = capitalTile.y;
			}
		}

		if (capX == null || capY == null) return;

		setView(() => {
			const DIAG_DX = 79.06;
			const DIAG_DY = 12.19;
			const LINE_DX = 22.61;
			const LINE_DY = 67.0;
			const ROW_SHIFT_X = -tileWidth * 1.35;
			const ROW_SHIFT_Y = -tileHeight / 1.5;
			const ORIGIN_X = (mapDimensions.rows - 1) * Math.abs(ROW_SHIFT_X);
			const ORIGIN_Y = (mapDimensions.rows - 1) * Math.abs(ROW_SHIFT_Y);

			const centerWorldX = ORIGIN_X + capX * DIAG_DX + capY * LINE_DX + capY * ROW_SHIFT_X;
			const centerWorldY = ORIGIN_Y + capX * DIAG_DY + capY * LINE_DY + capY * ROW_SHIFT_Y;

			const scale = MAX_SCALE;
			const viewX = centerWorldX * scale - canvasSize.width / 2;
			const viewY = centerWorldY * scale - canvasSize.height / 2;
			const calculatedView = { x: viewX, y: viewY, scale };

			// Apply constraints if bounds are ready; otherwise use raw view (will be constrained later)
			const renderer = rendererManagerRef.current?.getRenderer();
			if (renderer && 'getViewportBounds' in renderer) {
				const bounds = (renderer as any).getViewportBounds();
				if (bounds && !(bounds.minX === 0 && bounds.maxX === 0)) {
					boundsAppliedRef.current = true;
					const constrained = constrainView(calculatedView);
					viewRef.current = constrained;
					return constrained;
				}
			}
			viewRef.current = calculatedView;
			return calculatedView;
		});

		autoCenteredCapitalForFactionIdRef.current = clientFactionId;
		initialViewSetRef.current = true;
	}, [apiTiles, factions, clientFactionId, canvasSize.width, canvasSize.height, tileWidth, tileHeight, mapDimensions.rows, constrainView]);
	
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
		console.log('🎨 [HexGridCanvas] Initializing renderer...');
		
		// Защита от повторной инициализации
		if (rendererManagerRef.current) {
			console.log('⚠️ [HexGridCanvas] Renderer already exists, destroying old one first');
			rendererManagerRef.current.destroy();
			rendererManagerRef.current = null;
			// Небольшая задержка для полного освобождения WebGL context
			await new Promise(resolve => setTimeout(resolve, 100));
		}
		
		setRendererStatus('initializing');
		
		// Создаем renderer manager
		const manager = new RendererManager();
		rendererManagerRef.current = manager;
		
		console.log('🎨 [HexGridCanvas] Calling manager.initializeRenderer()...');
		// Инициализируем рендерер
		const result = await manager.initializeRenderer(canvas);
		console.log('🎨 [HexGridCanvas] initializeRenderer() completed:', result);
		
		if (result.success && result.renderer) {
			setRendererType(result.renderer.getType());
			setRendererStatus('ready');
			console.log(`✅ [HexGridCanvas] Renderer initialized: ${result.renderer.getType()}`);
	} else {
		setRendererStatus('error');
		console.error(`❌ [HexGridCanvas] Failed to initialize renderer: ${result.error}`);
		if (onRendererErrorRef.current) {
			onRendererErrorRef.current(result.error || 'WebGL renderer initialization failed');
		}
		
		// НЕ вызываем onRenderComplete при ошибке
		// Пользователь увидит Loading screen пока не перезагрузит страницу
		console.log('⚠️ [HexGridCanvas] Renderer initialization failed, staying on loading screen');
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
	
	// Важно: эффект настраивается один раз, поэтому нельзя читать `canvasSize` из замыкания —
	// оно будет устаревшим после первого resize. Храним предыдущий размер локально внутри эффекта.
	let prevWidth = 0;
	let prevHeight = 0;

	const isKeyboardLikelyOpen = () => {
		const ae = document.activeElement as HTMLElement | null;
		const focused =
			!!ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable);

		const tg = (window as any).Telegram?.WebApp;
		const stableH =
			typeof tg?.viewportStableHeight === 'number' && tg.viewportStableHeight > 0
				? tg.viewportStableHeight
				: null;
		const vvH = window.visualViewport?.height ?? null;

		// В Telegram/мобильных WebView при клавиатуре часто уменьшается visualViewport.height.
		// На этот период мы НЕ ресайзим карту, чтобы избежать "растягивания" после закрытия.
		const keyboardDrop = stableH && vvH ? vvH < stableH - 120 : false;

		return focused || keyboardDrop;
	};

	const updateSize = () => {
		// Клавиатура должна быть "поверх" карты, а не через resize карты.
		// Поэтому игнорируем resize события, пока клавиатура открыта/активен ввод.
		if (isKeyboardLikelyOpen()) return;

		const width = container.clientWidth;
		const height = container.clientHeight;
		
		// Сохраняем старый размер для пересчета view
		const oldWidth = prevWidth;
		const oldHeight = prevHeight;
		
		// Предотвращаем бесконечный цикл: обновляем только если размер действительно изменился
		if (width === oldWidth && height === oldHeight) {
			return;
		}

		prevWidth = width;
		prevHeight = height;
		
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
			
			return constrainView(
				{ x: newX, y: newY, scale: currentView.scale },
				{ preserveScale: true }
			);
		});
		}
	};
	
	updateSize();
	
	const resizeObserver = new ResizeObserver(updateSize);
	resizeObserver.observe(container);
	
	return () => resizeObserver.disconnect();
	// eslint-disable-next-line react-hooks/exhaustive-deps
}, []); // Пустой массив зависимостей - настраиваем observer только один раз
	
	// // Ref для текущих view значений (чтобы использовать актуальные при полном рендере)
	// const viewRef = useRef(view);
	// viewRef.current = view;
	
	// ОПТИМИЗАЦИЯ: Refs для events и tileDamage (они меняются каждую секунду из-за таймера)
	const eventsRef = useRef(events);
	eventsRef.current = events;
	const tileDamageRef = useRef(tileDamage);
	tileDamageRef.current = tileDamage;

	// IMPORTANT: `events` в MapScreen меняются каждую секунду (time_remaining--).
	// Чтобы иконки боя/апгрейда появлялись сразу по WS, но мы не рендерили каждую секунду,
	// вычисляем "структурный" ключ, который игнорирует time_remaining.
	const eventsRenderKey = React.useMemo(() => {
		if (!events || events.length === 0) return 'events:none';
		const parts = events.map((e) => {
			const goal = (e as any).goal ?? '';
			const progress = (e as any).progress ?? '';
			const totalDamage = (e as any).total_damage ?? '';
			const defenseContrib = (e as any).defense_contributed ?? '';
			return `${e.type}:${e.tile_id}:${e.end_time}:${e.x}:${e.y}:${goal}:${progress}:${totalDamage}:${defenseContrib}`;
		});
		parts.sort();
		return `events:${parts.join('|')}`;
	}, [events]);

	const tileDamageRenderKey = React.useMemo(() => {
		const entries = Object.entries(tileDamage || {});
		if (entries.length === 0) return 'tiledmg:none';
		entries.sort((a, b) => a[0].localeCompare(b[0]));
		return `tiledmg:${entries.map(([k, v]) => `${k}:${v}`).join('|')}`;
	}, [tileDamage]);

	// ОПТИМИЗАЦИЯ: Быстрое обновление view - срабатывает при каждом перемещении/зуме
	useEffect(() => {
		if (rendererStatus !== 'ready') return;
		
		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer) return;
		
		// Только обновляем view трансформацию (без пересоздания спрайтов)
		if (lastRenderDataRef.current) {
			lastRenderDataRef.current.viewX = view.x;
			lastRenderDataRef.current.viewY = view.y;
			lastRenderDataRef.current.viewScale = view.scale;
			lastRenderDataRef.current.width = canvasSize.width;
			lastRenderDataRef.current.height = canvasSize.height;
			
			// Вызываем легковесный метод обновления view
			if ('updateViewOnly' in renderer) {
				(renderer as any).updateViewOnly(view.x, view.y, view.scale, canvasSize.width, canvasSize.height);
			}
		}
	}, [rendererStatus, view.x, view.y, view.scale, canvasSize.width, canvasSize.height]);

	// ОПТИМИЗАЦИЯ: при переключении вкладки останавливаем Pixi ticker — не тратим память/GPU на невидимую карту
	useEffect(() => {
		if (rendererStatus !== 'ready') return;
		const renderer = rendererManagerRef.current?.getRenderer();
		if (renderer && 'setRenderLoopActive' in renderer) {
			(renderer as { setRenderLoopActive: (v: boolean) => void }).setRenderLoopActive(isMapVisible);
		}
	}, [isMapVisible, rendererStatus]);

	// Полное обновление данных - срабатывает только при изменении tiles/mines/factions
	// ВАЖНО: events и tileDamage НЕ в зависимостях (они меняются каждую секунду!)
	useEffect(() => {
		// console.log('🎨 [DEBUG] Full render useEffect triggered:', { 
		// 	rendererStatus, 
		// 	tilesCount: apiTiles.length, 
		// 	visibleTileIdsSize: visibleTileIds?.size 
		// });
		
		if (rendererStatus !== 'ready') {
			// console.log('⏸️ [DEBUG] Renderer not ready, skipping render');
			return;
		}
		
		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer) {
			// console.log('❌ [DEBUG] No renderer available');
			return;
		}
		
		// Используем актуальные значения из refs
		const currentView = viewRef.current;
		
		// Подготовка данных для рендеринга
		const renderData: RenderData = {
			tiles: apiTiles,
			mines: mines,
		events: eventsRef.current, // Из ref!
		factions: factions,
		clientFactionId: clientFactionId,
		immunityOutcomeByKey: immunityOutcomeByKey,
		pendingReportKeys: pendingReportKeys,
		tileDamage: tileDamageRef.current, // Из ref!
			visibleTileIds: visibleTileIds, // FOG OF WAR
			fogShaderEnabled: Boolean(fogShaderEnabled),
			viewX: currentView.x,
			viewY: currentView.y,
			viewScale: currentView.scale,
			width: canvasSize.width,
			height: canvasSize.height,
			tileWidth: tileWidth,
			tileHeight: tileHeight,
			cols: cols,
			rows: rows,
		};
		
		// Сохраняем для быстрого обновления view
		lastRenderDataRef.current = { ...renderData, initialized: true };
		
		// console.log('✅ [DEBUG] Calling renderer.render() with data:', {
		// 	tiles: renderData.tiles.length,
		// 	mines: renderData.mines.length,
		// 	visibleTileIds: renderData.visibleTileIds?.size,
		// });
		
		// Рендерим (WebGL рендерер может быть асинхронным)
	const result = renderer.render(renderData);
	if (result instanceof Promise) {
		result
			.then(() => {
				// console.log('✅ [DEBUG] Render completed successfully, tiles:', apiTiles.length);
				
				// НЕ вызываем onRenderComplete если нет данных (первый рендер)
				if (apiTiles.length === 0) {
					// console.log('⏭️ [DEBUG] Skipping onRenderComplete - no tiles to render yet');
					return;
				}
				
		// Call onRenderComplete as soon as the first successful render is done (next frame),
		// so the UI can hide Loading and show tiles faster.
		requestAnimationFrame(() => {
			if (onRenderCompleteRef.current) {
				onRenderCompleteRef.current();
			}
		});

		// Bounds constraints are still applied, but should not block the initial "ready" signal.
		requestAnimationFrame(() => {
			if (boundsAppliedRef.current) return;
			if (!initialViewSetRef.current) return;

			const renderer = rendererManagerRef.current?.getRenderer();
			if (!renderer || !('getViewportBounds' in renderer)) return;

			const bounds = (renderer as any).getViewportBounds();
			if (!bounds || (bounds.minX === 0 && bounds.maxX === 0 && bounds.minY === 0 && bounds.maxY === 0)) return;

			setView(currentView => constrainView(currentView, { preserveScale: true }));
			boundsAppliedRef.current = true;
		});
			})
			.catch((error) => {
				console.error('❌ [HexGridCanvas] Render error:', error);
			});
	} else {
		// Для синхронных рендереров вызываем callback сразу
		if (onRenderCompleteRef.current && apiTiles.length > 0) {
			// console.log('📞 [DEBUG] Calling onRenderComplete callback (sync)');
			onRenderCompleteRef.current();
		}
	}
	}, [
		rendererStatus,
		apiTiles, mines, factions, // Данные карты (БЕЗ events и tileDamage!)
		clientFactionId,
		immunityOutcomeByKey,
		visibleTileIds, // FOG OF WAR
		fogShaderEnabled, // toggle shader should trigger a render
		canvasSize.width, canvasSize.height,
		tileWidth, tileHeight, cols, rows,
		// ОПТИМИЗАЦИЯ: events, tileDamage, view.x, view.y, view.scale убраны из зависимостей!
		// events и tileDamage меняются каждую секунду - используем refs
		// view обрабатывается в отдельном useEffect
	]);

	// Лёгкий апдейт динамических слоёв (events / tileDamage) без полного пересоздания тайлов.
	// Триггерим только на "структурные" изменения, а не на time_remaining tick.
	useEffect(() => {
		if (rendererStatus !== 'ready') return;

		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer) return;

		const last = lastRenderDataRef.current;
		if (!last || !last.initialized) return;

		const currentView = viewRef.current;
		const renderData: RenderData = {
			...last,
			viewX: currentView.x,
			viewY: currentView.y,
			viewScale: currentView.scale,
			width: canvasSize.width,
			height: canvasSize.height,
			events: eventsRef.current,
			tileDamage: tileDamageRef.current,
			fogShaderEnabled: Boolean(fogShaderEnabled),
		};

		lastRenderDataRef.current = { ...renderData, initialized: true };

		const result = renderer.render(renderData);
		if (result instanceof Promise) {
			result.catch((e) => console.error('❌ [HexGridCanvas] Dynamic render error:', e));
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [rendererStatus, eventsRenderKey, tileDamageRenderKey, canvasSize.width, canvasSize.height]);

	// Включение/выключение fog shader не меняет tiles/mines, поэтому отдельно триггерим легкий render.
	useEffect(() => {
		if (rendererStatus !== 'ready') return;
		const renderer = rendererManagerRef.current?.getRenderer();
		if (!renderer) return;
		const last = lastRenderDataRef.current;
		if (!last || !last.initialized) return;

		const currentView = viewRef.current;
		const renderData: RenderData = {
			...last,
			viewX: currentView.x,
			viewY: currentView.y,
			viewScale: currentView.scale,
			width: canvasSize.width,
			height: canvasSize.height,
			events: eventsRef.current,
			tileDamage: tileDamageRef.current,
			fogShaderEnabled: Boolean(fogShaderEnabled),
		};

		lastRenderDataRef.current = { ...renderData, initialized: true };

		const result = renderer.render(renderData);
		if (result instanceof Promise) {
			result.catch((e) => console.error('❌ [HexGridCanvas] Fog shader toggle render error:', e));
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [rendererStatus, fogShaderEnabled, canvasSize.width, canvasSize.height]);
	
	// Обработка zoom (колесо мыши) перенесена в useEffect с { passive: false }
	
	// Обработка перетаскивания (pan)
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
	const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
	// Refs для RAF-батчинга: не триггерим лишние ре-рендеры при быстром pan
	const dragStartRef = useRef({ x: 0, y: 0 });
	const viewFlushRafRef = useRef<number | null>(null);

	useEffect(() => () => {
		if (viewFlushRafRef.current !== null) {
			cancelAnimationFrame(viewFlushRafRef.current);
		}
	}, []);
	
	// Touch state для pinch-zoom
	const touchStateRef = useRef<{
		initialDistance: number;
		initialScale: number;
		initialCenter: { x: number; y: number };
		initialView: { x: number; y: number; scale: number };
	} | null>(null);
	
	const handlePointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
		// Отменяем плавную анимацию при ручном взаимодействии
		if (focusAnimationRafRef.current !== null) {
			cancelAnimationFrame(focusAnimationRafRef.current);
			focusAnimationRafRef.current = null;
		}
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
				userInteractedRef.current = true;
				setIsDragging(true);
				dragStartRef.current = { x: e.clientX, y: e.clientY };
			}
		}
		
		if (!isDragging) return;
		
		const dx = e.clientX - dragStartRef.current.x;
		const dy = e.clientY - dragStartRef.current.y;
		dragStartRef.current = { x: e.clientX, y: e.clientY };
		
		// RAF-батчинг: не более 1 setView/рендера за кадр — снижает нагрузку на GPU при быстром pan
		const newView = constrainView(
			{
				...viewRef.current,
				x: viewRef.current.x - dx,
				y: viewRef.current.y - dy,
			},
			{ preserveScale: true }
		);
		viewRef.current = newView;

		if (viewFlushRafRef.current === null) {
			viewFlushRafRef.current = requestAnimationFrame(() => {
				viewFlushRafRef.current = null;
				setView(viewRef.current);
			});
		}
	}, [isDragging, constrainView]);
	
	const handlePointerUp = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
		// Финальная синхронизация view при завершении drag (если RAF ещё не отработал)
		if (isDragging && viewFlushRafRef.current !== null) {
			cancelAnimationFrame(viewFlushRafRef.current);
			viewFlushRafRef.current = null;
			setView(viewRef.current);
		}
		let handledByFogRipple = false;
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

					// Приоритет: если клик в туман (скрытая зона), показываем ripple и не открываем тайл.
					if (renderer.isFogAtScreenPosition(screenX, screenY)) {
						// Подавляем глобальный click-ring для этого клика (иначе эффекты накладываются).
						(globalThis as any).__suppressGlobalClickRingUntil = Date.now() + 250;
						renderer.triggerFogClickRipple(screenX, screenY);
						handledByFogRipple = true;
					}

					const tile = renderer.getTileAtScreenPosition(screenX, screenY);
					if (tile && !handledByFogRipple) {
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
			// Отменяем плавную анимацию при ручном взаимодействии
			if (focusAnimationRafRef.current !== null) {
				cancelAnimationFrame(focusAnimationRafRef.current);
				focusAnimationRafRef.current = null;
			}
			if (e.touches.length === 2) {
				e.preventDefault();
				userInteractedRef.current = true;
				const rect = canvas.getBoundingClientRect();
				const distance = getTouchDistance(e.touches[0], e.touches[1]);
				const center = getTouchCenter(e.touches[0], e.touches[1], rect);
				const currentView = viewRef.current;
				
				touchStateRef.current = {
					initialDistance: distance,
					initialScale: currentView.scale,
					initialCenter: center,
					initialView: { ...currentView },
				};
			}
		};
		
		const onTouchMove = (e: TouchEvent) => {
			if (e.touches.length === 2 && touchStateRef.current) {
				e.preventDefault();
				userInteractedRef.current = true;
				const rect = canvas.getBoundingClientRect();
				const currentDistance = getTouchDistance(e.touches[0], e.touches[1]);
				const currentCenter = getTouchCenter(e.touches[0], e.touches[1], rect);
				
			// Вычисляем изменение масштаба
			const scaleChange = currentDistance / touchStateRef.current.initialDistance;
			let requestedScale = touchStateRef.current.initialScale * scaleChange;
			
			// Вычисляем world координаты центра pinch используя НАЧАЛЬНЫЕ параметры
			const worldCenterX = (touchStateRef.current.initialCenter.x + touchStateRef.current.initialView.x) / touchStateRef.current.initialView.scale;
			const worldCenterY = (touchStateRef.current.initialCenter.y + touchStateRef.current.initialView.y) / touchStateRef.current.initialView.scale;
			
			// Вычисляем смещение центра
			const centerDeltaX = currentCenter.x - touchStateRef.current.initialCenter.x;
			const centerDeltaY = currentCenter.y - touchStateRef.current.initialCenter.y;
			
			// Сначала получаем финальный scale через constrainView (чтобы учесть все ограничения)
			const tempView = constrainView({
				x: touchStateRef.current.initialView.x,
				y: touchStateRef.current.initialView.y,
				scale: requestedScale,
			});
			const finalScale = tempView.scale;
			
			// Теперь вычисляем позицию используя ФИНАЛЬНЫЙ scale
			const newX = worldCenterX * finalScale - (touchStateRef.current.initialCenter.x + centerDeltaX);
			const newY = worldCenterY * finalScale - (touchStateRef.current.initialCenter.y + centerDeltaY);
			
			// RAF-батчинг для pinch (аналогично pan)
			const newView = constrainView({ x: newX, y: newY, scale: finalScale });
			viewRef.current = newView;
			if (viewFlushRafRef.current === null) {
				viewFlushRafRef.current = requestAnimationFrame(() => {
					viewFlushRafRef.current = null;
					setView(viewRef.current);
				});
			}
		}
		};
		
		const onTouchEnd = (e: TouchEvent) => {
			if (e.touches.length < 2) {
				touchStateRef.current = null;
				// Синхронизация view при завершении pinch
				if (viewFlushRafRef.current !== null) {
					cancelAnimationFrame(viewFlushRafRef.current);
					viewFlushRafRef.current = null;
					setView(viewRef.current);
				}
			}
		};

		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			userInteractedRef.current = true;
			// Отменяем плавную анимацию при ручном взаимодействии
			if (focusAnimationRafRef.current !== null) {
				cancelAnimationFrame(focusAnimationRafRef.current);
				focusAnimationRafRef.current = null;
			}

			const rect = canvas.getBoundingClientRect();
			const mouseX = e.clientX - rect.left;
			const mouseY = e.clientY - rect.top;

			const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;

			setView(prev => {
				const newScale = Math.max(minScale, Math.min(MAX_SCALE, prev.scale * zoomFactor));
				const worldX = (mouseX + prev.x) / prev.scale;
				const worldY = (mouseY + prev.y) / prev.scale;
				const newX = worldX * newScale - mouseX;
				const newY = worldY * newScale - mouseY;

				return constrainView({
					x: newX,
					y: newY,
					scale: newScale,
				});
			});
		};
		
		canvas.addEventListener('touchstart', onTouchStart, { passive: false });
		canvas.addEventListener('touchmove', onTouchMove, { passive: false });
		canvas.addEventListener('touchend', onTouchEnd);
		canvas.addEventListener('wheel', onWheel, { passive: false });
		
		return () => {
			canvas.removeEventListener('touchstart', onTouchStart);
			canvas.removeEventListener('touchmove', onTouchMove);
			canvas.removeEventListener('touchend', onTouchEnd);
			canvas.removeEventListener('wheel', onWheel);
		};
	}, [minScale, getTouchDistance, getTouchCenter, constrainView]);
	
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
			// IMPORTANT:
			// НЕ умножаем width/height на devicePixelRatio здесь.
			// PixiJS сам применяет resolution (dpr) + autoDensity, иначе получаем "двойной" dpr
			// и огромный canvas (width*dpr*dpr) -> долгий рендер/возможный context lost.
			width={canvasSize.width}
			height={canvasSize.height}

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

