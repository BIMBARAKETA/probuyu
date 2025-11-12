import { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import type { ReactElement, PointerEvent as ReactPointerEvent } from 'react';
import type { ApiMine, ApiTile, MineType, ApiEvent, FactionListItem } from '../../api/map';
import { drawHex } from './canvas2d_outdated/components/HexDraw';
import { drawHexesBatched, drawHexesUltraBatched } from './canvas2d_outdated/components/HexDrawBatched';
// import { drawGrass } from './canvas2d_outdated/components/GrassDraw'; // DISABLED: Grass rendering disabled
import { drawMine } from './canvas2d_outdated/components/MinesDraw';
import { drawCapital } from './canvas2d_outdated/components/CapitalDraw';
import { drawTileTexture, drawTileTextureWithTint } from './canvas2d_outdated/components/TileDraw';
import { drawBattleEvent, drawUpgradeEvent, type BattleInteractionType } from './canvas2d_outdated/components/EventsDraw';
import { getFactionIcon } from './canvas2d_outdated/components/FactionIconDraw';
import { MemoryPools, PooledVisibleTile, PooledVisibleMine } from './canvas2d_outdated/optimization/MemoryPool';
import { CompiledPaths } from './canvas2d_outdated/optimization/CompiledPaths';
import { TileTextureManager } from './canvas2d_outdated/optimization/TileTextureManager';
import { PerformanceProfiler, FPSMonitor, MemoryMonitor } from '../../utils/performance';
import PerformanceOverlay from '../../components/PerformanceOverlay';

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
}

const MAX_SCALE = 100;

// Hex colors by zone
const HEX_COLORS = {
	NORTH: { bg: '#5AA09E', border: '#539894' },  // Teal
	EAST: { bg: '#84CB41', border: '#79C43B' },   // Green
	SOUTH: { bg: '#EB7B32', border: '#E76D1A' },  // Orange
	WEST: { bg: '#F1C943', border: '#E9C034' },   // Yellow
};

// Helper function to darken a hex color
function darkenColor(hex: string, amount: number): string {
	// Remove # if present
	hex = hex.replace('#', '');
	
	// Parse RGB
	const r = parseInt(hex.substring(0, 2), 16);
	const g = parseInt(hex.substring(2, 4), 16);
	const b = parseInt(hex.substring(4, 6), 16);
	
	// Darken by amount (0-1)
	const newR = Math.max(0, Math.floor(r * (1 - amount)));
	const newG = Math.max(0, Math.floor(g * (1 - amount)));
	const newB = Math.max(0, Math.floor(b * (1 - amount)));
	
	// Convert back to hex
	const toHex = (n: number) => n.toString(16).padStart(2, '0');
	return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
}

export default function HexGridCanvas({
	cols = 50,
	rows = 100,
	tileWidth = 45.61,
	tileHeight = 50.5,
	apiTiles = [],
	onTileClick,
	mines = [],
	events = [],
	mineIconByType,
	capitalIconByZone,
	className,
	clientFactionId,
	getBattleInteractionType,
	getBattleEventForTile,
	getBattleTimeRemaining,
	factions = [],
}: HexGridCanvasProps): ReactElement {
	
	// Debug factions data
	/*
	useEffect(() => {
		if (factions.length > 0) {
			// console.log('🏰 Factions loaded in HexGridCanvas:', factions.length);
			factions.forEach(faction => {
				if (faction.capital_tile_id) {
					// console.log(`  - ${faction.name}: capital_tile_id = ${faction.capital_tile_id}`);
				} else {
					// console.log(`  - ${faction.name}: no capital`);
				}
			});
		}
	}, [factions]);
	*/
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const panState = useRef<{
		isPanning: boolean;
		startPos: { x: number, y: number };
		startView: { x: number, y: number };
	} | null>(null);

	// Multi-touch state for pinch-to-zoom
	const touchState = useRef<{
		touches: Array<{ id: number; x: number; y: number }>;
		initialDistance: number;
		initialScale: number;
		initialCenter: { x: number; y: number };
		initialView: { x: number; y: number; scale: number };
	} | null>(null);

	// Flag to block panning during zoom animation
	const isZoomingRef = useRef<boolean>(false);
	
	// Flag for simplified rendering during active zoom
	const isActivelyZooming = useRef<boolean>(false);
	const zoomDebounceTimer = useRef<number | null>(null);
	
	// Reset zoom flag on mount
	useEffect(() => {
		isActivelyZooming.current = false;
		isZoomingRef.current = false;
	}, []);

	// Calculate canvas dimensions with high DPI support
	const pixelRatio = window.devicePixelRatio || 1;
	const width = window.innerWidth || 1200;
	const height = window.innerHeight || 800;
	const canvasWidth = width * pixelRatio;
	const canvasHeight = height * pixelRatio;

	// Calculate map dimensions and bounds
	const mapDimensions = useMemo(() => {
		const hexWidth = tileWidth;
		const hexHeight = tileHeight;
		const ROW_SHIFT_X = -hexWidth * 1.35;
		const ROW_SHIFT_Y = -hexHeight / 1.5;
		const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Calculate approximate map dimensions
		const DIAG_DX = 49.96;
		const DIAG_DY = 8.69;
		const LINE_DX = 45.61;
		const LINE_DY = 50.5;
		
		// Estimate map bounds (approximate)
		const mapWidth = ORIGIN_X + (cols + 50) * DIAG_DX + rows * Math.abs(LINE_DX) + hexWidth;
		const mapHeight = ORIGIN_Y + (cols + 50) * DIAG_DY + rows * LINE_DY + hexHeight;
		
		return { mapWidth, mapHeight };
	}, [cols, rows, tileWidth, tileHeight]);

	// Calculate minimum scale to fill screen completely (no side borders)
	const minScale = useMemo(() => {
		const scaleX = width / mapDimensions.mapWidth;
		const scaleY = height / mapDimensions.mapHeight;
		// Используем МАКСИМУМ из scaleX и scaleY, чтобы карта заполняла весь экран
		const baseScale = Math.max(scaleX, scaleY);
		return baseScale * 1.7; // Увеличенный минимальный масштаб (70% больше)
	}, [width, height, mapDimensions]);

	// Кэшируем границы карты (вычисляются один раз, а не на каждом кадре зума)
	const mapBoundaries = useMemo(() => {
	const minScaleMapWidth = mapDimensions.mapWidth * minScale;
	const minScaleMapHeight = mapDimensions.mapHeight * minScale;
	const idealCenterX = (minScaleMapWidth - width) / 2; // Центрируем точно по центру
	const idealCenterY = (minScaleMapHeight - height) / 2;
		
		return {
			minWorldX: idealCenterX / minScale,
			maxWorldX: (idealCenterX + width) / minScale,
			minWorldY: idealCenterY / minScale,
			maxWorldY: (idealCenterY + height) / minScale
		};
	}, [minScale, mapDimensions, width, height]);

	// Function to constrain view within map bounds (оптимизировано)
	const constrainView = useCallback((view: { x: number; y: number; scale: number }) => {
		// Constrain scale
		const constrainedScale = Math.max(minScale, Math.min(MAX_SCALE, view.scale));
		
		// Используем закэшированные границы
		const minX = mapBoundaries.minWorldX * constrainedScale;
		const maxX = mapBoundaries.maxWorldX * constrainedScale - width;
		const constrainedX = Math.max(minX, Math.min(maxX, view.x));
		
		const minY = mapBoundaries.minWorldY * constrainedScale;
		const maxY = mapBoundaries.maxWorldY * constrainedScale - height;
		const constrainedY = Math.max(minY, Math.min(maxY, view.y));
		
		return {
			x: constrainedX,
			y: constrainedY,
			scale: constrainedScale
		};
	}, [minScale, mapBoundaries, width, height]);

	// Calculate initial view to center the map and fit to screen
	const initialView = useMemo(() => {
		const scale = minScale;
		
	// Center the map on screen
	const scaledMapWidth = mapDimensions.mapWidth * scale;
	const scaledMapHeight = mapDimensions.mapHeight * scale;
	
	const centerX = (scaledMapWidth - width) / 2; // Центрируем точно по центру
	const centerY = (scaledMapHeight - height) / 2;
		
		return constrainView({ x: centerX, y: centerY, scale });
	}, [minScale, mapDimensions, width, height, constrainView]);

	const [view, setView] = useState(initialView);
	const [forceUpdate, setForceUpdate] = useState(0); // Для принудительного обновления таймеров

	// Function to reset view to center
	const resetToCenter = useCallback(() => {
		// console.log('🎯 Resetting map to center');
		setView(initialView);
	}, [initialView]);

	// Keyboard handler for reset to center (Space key)
	useEffect(() => {
		const handleKeyPress = (event: KeyboardEvent) => {
			// Ignore when typing in inputs/textareas/contenteditable
			const target = event.target as HTMLElement | null;
			if (target) {
				const typingHost = target.closest('input, textarea, [contenteditable="true"]');
				if (typingHost) {
					return;
				}
			}
			if (event.code === 'Space' && !event.ctrlKey && !event.altKey && !event.shiftKey) {
				event.preventDefault();
				resetToCenter();
			}
		};

		window.addEventListener('keydown', handleKeyPress);
		return () => window.removeEventListener('keydown', handleKeyPress);
	}, [resetToCenter]);

	// Handle window resize - recenter map
	useEffect(() => {
		const handleResize = () => {
			// console.log('📐 Window resized, recentering map');
			// Recalculate initial view with new dimensions
			const newWidth = window.innerWidth || 1200;
			const newHeight = window.innerHeight || 800;
			
			// Recalculate center position with new screen dimensions
			const hexWidth = tileWidth;
			const hexHeight = tileHeight;
			const ROW_SHIFT_X = -hexWidth * 1.35;
			const ROW_SHIFT_Y = -hexHeight / 1.5;
			const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
			const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);
			
			const DIAG_DX = 49.96;
			const DIAG_DY = 8.69;
			const LINE_DX = 45.61;
			const LINE_DY = 50.5;
			
	const mapWidth = ORIGIN_X + (cols + 50) * DIAG_DX + rows * Math.abs(LINE_DX) + hexWidth;
	const mapHeight = ORIGIN_Y + (cols + 50) * DIAG_DY + rows * LINE_DY + hexHeight;
	
	// Use max of scaleX and scaleY to fill screen completely (no side borders)
	const scaleX = newWidth / mapWidth;
	const scaleY = newHeight / mapHeight;
	const baseScale = Math.max(scaleX, scaleY);
	const newScale = baseScale * 1.7; // Увеличенный минимальный масштаб (70% больше)
	
	const scaledMapWidth = mapWidth * newScale;
	const scaledMapHeight = mapHeight * newScale;
	
	const newCenterX = (scaledMapWidth - newWidth) / 2 - newWidth * 0.09; // Сдвиг на 12% вправо для центрирования
	const newCenterY = (scaledMapHeight - newHeight) / 2; // Center vertically
	
	setView(constrainView({ x: newCenterX, y: newCenterY, scale: newScale }));
		};

	window.addEventListener('resize', handleResize);
	return () => window.removeEventListener('resize', handleResize);
}, [cols, rows, tileWidth, tileHeight, constrainView]);

	// Random seed for grass generation (generated once per page load)
	// DISABLED: Grass rendering disabled
	// const grassSeed = useRef<number>(Math.random() * 10000);

	// PERFORMANCE: Create fast lookup map for mines - CRITICAL OPTIMIZATION
	const minesByPositionMap = useMemo(() => {
		const map = new Map<string, ApiMine>();
		mines.forEach(mine => {
			map.set(`${mine.x},${mine.y}`, mine);
		});
		return map;
	}, [mines]);

	// PERFORMANCE: Get cache and memory pool instances
	const memoryPools = useMemo(() => MemoryPools.getInstance(), []);
	const compiledPaths = useMemo(() => CompiledPaths.getInstance(), []);
	const textureManager = useMemo(() => TileTextureManager.getInstance(), []);
	
	// PERFORMANCE: Initialize profiling tools
	const profiler = useMemo(() => PerformanceProfiler.getInstance(), []);
	const fpsMonitor = useMemo(() => new FPSMonitor(), []);
	const memoryMonitor = useMemo(() => new MemoryMonitor(), []);
	
	// State for performance overlay
	const [showPerformanceOverlay, setShowPerformanceOverlay] = useState(false);
	
	// Start FPS monitoring
	useEffect(() => {
		fpsMonitor.start();
		return () => fpsMonitor.stop();
	}, [fpsMonitor]);
	
	// PERFORMANCE: Keyboard shortcuts for profiling
	useEffect(() => {
		const handleKeyPress = (e: KeyboardEvent) => {
			// Ctrl+P - показать статистику производительности
			if (e.ctrlKey && e.key === 'p') {
				e.preventDefault();
				// console.group('🔍 Performance Profile (Manual)');
				// console.log(`📊 FPS: ${fpsMonitor.getCurrentFPS().toFixed(1)} (avg: ${fpsMonitor.getAverageFPS().toFixed(1)}, min: ${fpsMonitor.getMinFPS().toFixed(1)})`);
				memoryMonitor.logMemoryInfo();
				profiler.logStats();
				// console.log('💾 Memory Pool Stats:', memoryPools.getStats());
				// console.groupEnd();
			}
			
			// Ctrl+O - переключить overlay производительности
			if (e.ctrlKey && e.key === 'o') {
				e.preventDefault();
				setShowPerformanceOverlay(prev => !prev);
			}
			
			// Ctrl+R - сбросить статистику
			if (e.ctrlKey && e.key === 'r') {
				e.preventDefault();
				profiler.clearStats();
				// console.log('🔄 Performance stats cleared');
			}
		};
		
		document.addEventListener('keydown', handleKeyPress);
		return () => document.removeEventListener('keydown', handleKeyPress);
	}, [profiler, fpsMonitor, memoryMonitor, memoryPools]);

	// Common layout constants (avoid duplication)
	const LAYOUT_CONSTANTS = useMemo(() => ({
		DIAG_DX: 78.96,
		DIAG_DY: 7.69,
		LINE_DX: 23.61,
		LINE_DY: 65.0, // Увеличено для предотвращения наложения PNG тайлов с сохранением пропорций
		ROW_SHIFT_X: -tileWidth * 1.35,
		ROW_SHIFT_Y: -tileHeight / 1.5,
		ORIGIN_X: (rows - 1) * Math.abs(-tileWidth * 1.35),
		ORIGIN_Y: (rows - 1) * Math.abs(-tileHeight / 1.5)
	}), [tileWidth, tileHeight, rows]);

	// Simple pseudo-random function based on position and seed
	// DISABLED: Grass rendering disabled
	// const getGrassRandom = useCallback((x: number, y: number): number => {
	// 	const seed = grassSeed.current;
	// 	const hash = ((x * 1000 + y * 7 + seed) * 9301 + 49297) % 233280;
	// 	return hash / 233280; // Returns value between 0 and 1
	// }, []);

	// Common function to calculate row boundaries (avoid duplication)
	const getRowBoundaries = useCallback((row: number) => {
		const offsetEvery2Rows = Math.floor(row / 2);
		const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
		const colOffset = offsetEvery2Rows + offsetEvery4Rows;
		const totalCols = cols + colOffset;
		
		let startCol, endCol;
		const midRow = Math.floor(rows / 2);
		
		if (row <= midRow) {
			const additionalTiles = row * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = Math.max(0, totalCols - maxTilesToDraw);
			endCol = totalCols;
		} else {
			const mirrorRow = rows - 1 - row;
			const additionalTiles = mirrorRow * 4; // Changed from * 3 to * 4
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = 0;
			endCol = Math.min(totalCols, maxTilesToDraw);
		}
		
		return { colOffset, totalCols, startCol, endCol };
	}, [cols, rows]);

	// Common function to calculate hex position (direct API coordinates, no offsets)
	const getHexPosition = useCallback((apiX: number, apiY: number) => {
		const { DIAG_DX, DIAG_DY, LINE_DX, LINE_DY, ROW_SHIFT_X, ROW_SHIFT_Y, ORIGIN_X, ORIGIN_Y } = LAYOUT_CONSTANTS;
		
		// Use API coordinates directly without any offsets
		const x = Math.round(ORIGIN_X + apiX * DIAG_DX + apiY * LINE_DX + apiY * ROW_SHIFT_X);
		const y = Math.round(ORIGIN_Y + apiX * DIAG_DY + apiY * LINE_DY + apiY * ROW_SHIFT_Y);
		return { x, y };
	}, [LAYOUT_CONSTANTS]);

	// Cache for loaded mine images
	const mineImages = useRef<Record<string, HTMLImageElement>>({});
	
	
	// Cache for loaded capital images
	const capitalImages = useRef<Record<string, HTMLImageElement>>({});
	
	// Cache for loaded tile textures (key format: "NORTH_0" or "CAPITAL_NORTH")
	// Используем TextureImage для GPU-ускоренной отрисовки (HTMLImageElement или ImageBitmap)
	const tileTextures = useRef<Record<string, (HTMLImageElement | ImageBitmap) | null>>({});

	// Function to load SVG as image
		const loadSvgAsImage = useCallback((svgUrl: string, cache: 'mine' | 'capital' = 'mine'): Promise<HTMLImageElement> => {
		return new Promise((resolve, reject) => {
			const imageCache = cache === 'mine' ? mineImages.current : capitalImages.current;
			
			if (imageCache[svgUrl]) {
				resolve(imageCache[svgUrl]);
				return;
			}

			const img = new Image();
			img.onload = () => {
				imageCache[svgUrl] = img;
				resolve(img);
			};
			img.onerror = reject;
			img.src = svgUrl;
		});
	}, []);

	// Function to find hex at world position using exact hex boundaries
	const findHexAtPosition = useCallback((worldX: number, worldY: number): { apiCol: number; row: number } | null => {
		// Create a temporary canvas context for hit testing
		const tempCanvas = document.createElement('canvas');
		const tempCtx = tempCanvas.getContext('2d');
		if (!tempCtx) return null;
		
		// First, check API tiles
		for (const apiTile of apiTiles) {
			const { x, y } = getHexPosition(apiTile.x, apiTile.y);
			
			// Create exact hex path for this tile
			const hexPath = compiledPaths.createScaledHexPath(x, y, tileWidth, tileHeight);
			
			// Test if point is inside this hex path
			if (tempCtx.isPointInPath(hexPath, worldX, worldY)) {
				return { apiCol: apiTile.x, row: apiTile.y };
			}
		}
		
		// If no API tile found, check mines (for hexes under mines without API tiles)
		for (const mine of mines) {
			// Check if there's already an API tile at this position
			const hasApiTile = apiTiles.some(tile => tile.x === mine.x && tile.y === mine.y);
			if (hasApiTile) {
				continue; // Skip if API tile already exists (already checked above)
			}
			
			const { x, y } = getHexPosition(mine.x, mine.y);
			
			// Create exact hex path for this mine position
			const hexPath = compiledPaths.createScaledHexPath(x, y, tileWidth, tileHeight);
			
			// Test if point is inside this hex path
			if (tempCtx.isPointInPath(hexPath, worldX, worldY)) {
				return { apiCol: mine.x, row: mine.y };
			}
		}

		return null;
	}, [apiTiles, mines, tileWidth, tileHeight, getHexPosition]);








	// Render function with performance optimizations
	const render = useCallback((currentView = view) => {
		profiler.start('total_render');
		
		const canvas = canvasRef.current;
		if (!canvas) {
			profiler.end('total_render');
			return;
		}

	const ctx = canvas.getContext('2d', { 
		alpha: false, // Отключаем прозрачность для производительности
		desynchronized: true // Улучшает производительность анимаций
	});
	if (!ctx) {
		profiler.end('total_render');
		return;
	}

		// Set up high DPI rendering
		canvas.width = canvasWidth;
		canvas.height = canvasHeight;
		canvas.style.width = width + 'px';
		canvas.style.height = height + 'px';
		ctx.scale(pixelRatio, pixelRatio);

	// Dynamic quality: ВЫКЛЮЧЕНО во время зума для максимальной скорости
	if (isActivelyZooming.current) {
		ctx.imageSmoothingEnabled = false; // Полностью выключаем во время зума
	} else {
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'low'; // 'low' для баланса качества/скорости
	}

		// Clear canvas
		ctx.clearRect(0, 0, width, height);
		ctx.fillStyle = '#0e254d'; // colors.blue_panel
		ctx.fillRect(0, 0, width, height);

		// Apply view transform
		ctx.save();
		ctx.translate(-currentView.x, -currentView.y);
		ctx.scale(currentView.scale, currentView.scale);

		// PERFORMANCE: Calculate viewport bounds for culling
		const viewportLeft = currentView.x / currentView.scale;
		const viewportTop = currentView.y / currentView.scale;
		const viewportRight = (currentView.x + width) / currentView.scale;
		const viewportBottom = (currentView.y + height) / currentView.scale;

		// PERFORMANCE: Use memory pool for visible tiles (reduces GC pressure)
		const visibleTiles: PooledVisibleTile[] = [];

		// PERFORMANCE: Collect only API tiles that exist - no additional generation
		profiler.start('collect_visible_tiles');
		
		// Process only actual API tiles
		apiTiles.forEach(apiTile => {
			// Calculate hex position based on API coordinates directly
			const { x, y } = getHexPosition(apiTile.x, apiTile.y);
			
			// PERFORMANCE: Viewport culling - skip tiles outside visible area
			if (x + tileWidth < viewportLeft || x - tileWidth > viewportRight ||
				y + tileHeight < viewportTop || y - tileHeight > viewportBottom) {
				return;
			}
			
			// PERFORMANCE: Fast lookup for mines - O(1) instead of O(n)
			const mineAtPosition = minesByPositionMap.get(`${apiTile.x},${apiTile.y}`);
			const zone = mineAtPosition?.zone || apiTile.zone || 'NORTH';
			let colors = HEX_COLORS[zone as keyof typeof HEX_COLORS] || HEX_COLORS.NORTH;
			
			// If tile has a faction, use faction color
			if (apiTile.faction_id) {
				const faction = factions.find(f => f.id === apiTile.faction_id);
				if (faction) {
					const factionColor = getFactionIcon(faction.id, faction.name);
					// Darken the color for border (similar to other hex colors)
					const darkerBorder = darkenColor(factionColor, 0.15);
					colors = { bg: factionColor, border: darkerBorder };
				}
			}
			
		// Determine if this tile is a capital
		const isCapital = factions.some(faction => faction.capital_tile_id === apiTile.id);
		
		// PERFORMANCE: Use memory pool to avoid object creation
		const pooledTile = memoryPools.visibleTilePool.get();
		pooledTile.set(x, y, apiTile.x, apiTile.y, apiTile, zone, colors, isCapital);
		visibleTiles.push(pooledTile);
		});
		
		// Add hexes under mines that don't have corresponding API tiles
		mines.forEach(mine => {
			// Check if there's already an API tile at this position
			const hasApiTile = apiTiles.some(tile => tile.x === mine.x && tile.y === mine.y);
			if (hasApiTile) {
				return; // Skip if API tile already exists at this position
			}
			
			// Calculate hex position for mine
			const { x, y } = getHexPosition(mine.x, mine.y);
			
			// PERFORMANCE: Viewport culling - skip tiles outside visible area
			if (x + tileWidth < viewportLeft || x - tileWidth > viewportRight ||
				y + tileHeight < viewportTop || y - tileHeight > viewportBottom) {
				return;
			}
			
			// Use mine's zone for hex color
			const zone = mine.zone || 'NORTH';
			const colors = HEX_COLORS[zone as keyof typeof HEX_COLORS] || HEX_COLORS.NORTH;
			const isCapital = false;
			
			// Create apiTile with texture: 0 (which maps to _1 variant) for mine tiles
			const mineApiTile = {
				id: `mine-tile-${mine.id}`,
				x: mine.x,
				y: mine.y,
				zone: zone as 'NORTH' | 'EAST' | 'SOUTH' | 'WEST',
				level: 1,
				hp: 100,
				defense: 0,
				faction_id: null,
				texture: 0 // Use texture variant _1 for mine tiles
			};
			
			// PERFORMANCE: Use memory pool to avoid object creation
			const pooledTile = memoryPools.visibleTilePool.get();
			pooledTile.set(x, y, mine.x, mine.y, mineApiTile, zone, colors, isCapital);
			visibleTiles.push(pooledTile);
		});
		
	profiler.end('collect_visible_tiles');
	
	// DEBUG: Log visible tiles count periodically
	if (visibleTiles.length > 0 && Math.random() < 0.02) { // 2% chance to avoid spam
		console.log(`🎯 Rendering: ${visibleTiles.length} tiles (${apiTiles.length} total in map)`);
	}

	// PERFORMANCE: Sort tiles by depth for proper Z-ordering (painter's algorithm)
		// Sort by API coordinates for correct layering in hexagonal grid
		// Primary: by row (apiY), Secondary: by column (apiX)
		visibleTiles.sort((a, b) => {
			// Sort by row first (Y coordinate in grid)
			const rowDiff = a.row - b.row;
			if (rowDiff !== 0) return rowDiff;
			// Then by column (X coordinate in grid)
			return a.apiCol - b.apiCol;
		});

	// PERFORMANCE: Level of Detail - упрощенный рендеринг при отдалении
	const isLowDetail = currentView.scale < 0.3; // При сильном отдалении
	const isMediumDetail = currentView.scale < 0.8; // При среднем отдалении
	const isZooming = isActivelyZooming.current; // Активный зум - максимальное упрощение
		
		// PERFORMANCE: Render all visible tiles in layers (much faster than separate loops)
		
	// LAYER 0: Hexes + Grass (with PNG textures)
	profiler.start('layer0_hexes');
	// PERFORMANCE: Batch hexes by color for fewer draw calls (fallback for tiles without textures)
	const hexesByColor = new Map<string, Array<{x: number, y: number}>>();
	
	// DEBUG: Count rendering methods
	let textureDrawCount = 0;
	let skippedCount = 0;
	let fallbackCount = 0;
	
	visibleTiles.forEach(tile => {
			if (!tile.isCapital) {
				// Check if we should use texture
				const hasFaction = tile.apiTile && tile.apiTile.faction_id;
				const hasTexture = tile.apiTile && typeof tile.apiTile.texture === 'number';
				
				// Try to use PNG texture first (if available and loaded)
				if (hasTexture) {
					const textureKey = `${tile.zone}_${tile.apiTile.texture}`;
					const texture = tileTextures.current[textureKey];
					
			if (texture) {
				// Texture loaded - draw it
				if (hasFaction) {
					// FACTION TILE: Draw with color tint
					const faction = factions.find(f => f.id === tile.apiTile.faction_id);
					if (faction) {
						const factionColor = getFactionIcon(faction.id, faction.name);
						drawTileTextureWithTint(
							ctx, 
							tile.x, 
							tile.y, 
							tileWidth, 
							tileHeight, 
							texture,
							factionColor,
							0.4 // Tint strength (0.3-0.5 optimal)
						);
					} else {
						// Faction not found, draw without tint
						drawTileTexture(ctx, tile.x, tile.y, tileWidth, tileHeight, texture);
					}
				} else {
					// NON-FACTION TILE: Draw normal texture
					drawTileTexture(ctx, tile.x, tile.y, tileWidth, tileHeight, texture);
				}
				textureDrawCount++;
				return; // Skip color batching - texture drawn
			}
			// Texture not loaded yet - fall through to color batching
			skippedCount++;
		}
		
		// Tiles without texture or texture not loaded - use color batching (fallback)
		fallbackCount++;
		const colorKey = `${tile.colors.bg}-${tile.colors.border}`;
		if (!hexesByColor.has(colorKey)) {
			hexesByColor.set(colorKey, []);
		}
		hexesByColor.get(colorKey)!.push({x: tile.x, y: tile.y});
			} else {
				// For capital tiles, draw base hex individually (will be drawn with texture in LAYER 2)
				drawHex(ctx, tile.x, tile.y, tileWidth, tileHeight, tile.colors.bg, tile.colors.border);
		}
	});
	
	// DEBUG: Log rendering stats periodically
	if (Math.random() < 0.02) { // 2% chance
		console.log(`🎨 Rendering: Textures=${textureDrawCount}, Skipped=${skippedCount}, Fallback=${fallbackCount}, Zooming=${isZooming}`);
	}
	
	// PERFORMANCE: TRUE BATCHING - Draw all hexes of same color with minimal draw calls
	profiler.start('hex_batching');
		let totalHexes = 0;
		let totalBatches = 0;
		let ultraBatches = 0;
		let standardBatches = 0;
		let individualHexes = 0;
		
		hexesByColor.forEach((positions, colorKey) => {
			const [bgColor, borderColor] = colorKey.split('-');
			totalHexes += positions.length;
			totalBatches++;
			
			// Choose batching strategy based on number of hexes
			if (positions.length > 20) {
				// Ultra batching for large groups - single draw call
				drawHexesUltraBatched(ctx, positions, tileWidth, tileHeight, bgColor, borderColor);
				ultraBatches++;
			} else if (positions.length > 5) {
				// Standard batching for medium groups - minimal state changes
				drawHexesBatched(ctx, positions, tileWidth, tileHeight, bgColor, borderColor);
				standardBatches++;
			} else {
				// Individual drawing for small groups - avoid overhead
				positions.forEach(pos => {
					drawHex(ctx, pos.x, pos.y, tileWidth, tileHeight, bgColor, borderColor);
				});
				individualHexes += positions.length;
			}
		});
		
		profiler.end('hex_batching');
		
		// Log batching stats occasionally
		if (Math.random() < 0.01) { // 1% chance
			// console.log(`🎨 Hex Batching Stats: ${totalHexes} hexes in ${totalBatches} batches (Ultra: ${ultraBatches}, Standard: ${standardBatches}, Individual: ${individualHexes})`);
		}
		
		// DEBUG: Log faction tiles info (remove after debugging)
		if (Math.random() < 0.05) { // 5% chance
			const factionTiles = visibleTiles.filter(t => t.apiTile?.faction_id);
			console.log(`🏰 Faction tiles visible: ${factionTiles.length}/${visibleTiles.length}`);
			if (factionTiles.length > 0) {
				const sample = factionTiles[0];
				console.log(`   Sample tile: faction_id=${sample.apiTile?.faction_id}, texture=${sample.apiTile?.texture}, colors=${JSON.stringify(sample.colors)}`);
			}
			console.log(`🎨 Color batches: ${hexesByColor.size} unique colors`);
		}

		// LAYER 0 (continued): Draw grass after hexes but still on bottom layer
		// DISABLED: Grass rendering disabled
		// visibleTiles.forEach(tile => {
		// 	// Don't draw grass on capital tiles, faction tiles, or at low detail
		// 	const hasFaction = tile.apiTile && tile.apiTile.faction_id;
		// 	if (!tile.isCapital && !hasFaction && !isLowDetail && getGrassRandom(tile.apiCol, tile.row) < 0.1) {
		// 		drawGrass(ctx, tile.x, tile.y, tileWidth, tileHeight, tile.zone);
		// 	}
		// });
		profiler.end('layer0_hexes');

	// LAYER 1: Hex borders/outlines
	// DISABLED: This was mock code that drew borders for all damaged tiles
	// Now borders are only drawn for actual battle events (see LAYER 4)
	profiler.start('layer1_outlines');
	profiler.end('layer1_outlines');

	// SKIP DETAILS DURING ACTIVE ZOOM for maximum performance
	// Collect visible mines ALWAYS (needed for rendering)
	const visibleMines: PooledVisibleMine[] = [];
	
	// PERFORMANCE: Pre-filter visible mines using object pooling
	profiler.start('layer3_mines_collect');
	mines.forEach(mine => {
		// Use mine coordinates directly from API
		const { x, y } = getHexPosition(mine.x, mine.y);
		
		// PERFORMANCE: Viewport culling
		if (x + tileWidth >= viewportLeft && x - tileWidth <= viewportRight &&
			y + tileHeight >= viewportTop && y - tileHeight <= viewportBottom) {
			
			// PERFORMANCE: Use object pool to avoid creating new objects
			const pooledMine = memoryPools.visibleMinePool.get();
			pooledMine.set(mine, x, y);
			visibleMines.push(pooledMine);
		}
	});

	// PERFORMANCE: Sort mines by depth for proper Z-ordering (painter's algorithm)
	visibleMines.sort((a, b) => {
		const rowDiff = a.mine.y - b.mine.y;
		if (rowDiff !== 0) return rowDiff;
		return a.mine.x - b.mine.x;
	});
	profiler.end('layer3_mines_collect');
	
	// DEBUG: Log zooming state periodically
	if (Math.random() < 0.05) {
		console.log(`⚡ isZooming=${isZooming}, visibleMines=${visibleMines.length}`);
	}
	
	if (!isZooming) {
	
		// LAYER 4: Battle events and Upgrade events (HP bars, borders, timers)
		profiler.start('layer4_hpbars');
		// PERFORMANCE: Skip at LOW DETAIL
		if (!isLowDetail) {
			// Draw battle events for tiles
			visibleTiles.forEach(tile => {
				if (tile.apiTile) {
					// Пытаемся отрисовать событие BATTLE
					const battleDrawn = drawBattleEvent({
						ctx,
						tile,
						tileWidth,
						tileHeight,
						clientFactionId,
						getBattleEventForTile,
						getBattleInteractionType,
						getBattleTimeRemaining,
						isMediumDetail,
						isLowDetail,
					});
					
					// Если BATTLE не отрисовано, пытаемся отрисовать событие UPGRADE
					if (!battleDrawn) {
						drawUpgradeEvent({
							ctx,
							tile,
							tileWidth,
							tileHeight,
							clientFactionId,
							getBattleEventForTile,
							getBattleInteractionType,
							getBattleTimeRemaining,
							isMediumDetail,
							isLowDetail,
						});
					}
				}
			});
			
			// Draw battle events for mines
			visibleMines.forEach(pooledMine => {
				if (pooledMine.mine) {
					// For mines, we need to check for events using pseudo-tile ID: "mine-{mine_id}"
					const pseudoTileId = `mine-${pooledMine.mine.id}`;
					const battleEvent = getBattleEventForTile?.(pseudoTileId);
					
					if (battleEvent) {
					// Convert mine to tile-like structure for drawing
					const mineTileAdapter = {
						x: pooledMine.x,
						y: pooledMine.y,
						apiTile: {
							id: pseudoTileId,
							x: pooledMine.mine.x,
							y: pooledMine.mine.y,
							zone: pooledMine.mine.zone,
							level: 1, // Mines don't have level
							hp: pooledMine.mine.hp,
							defense: pooledMine.mine.defense,
							faction_id: pooledMine.mine.faction_id,
							texture: 0 // Use texture variant _1 for mine tiles
						}
					};
						
						drawBattleEvent({
							ctx,
							tile: mineTileAdapter as any,
							tileWidth,
							tileHeight,
							clientFactionId,
							getBattleEventForTile,
							getBattleInteractionType,
							getBattleTimeRemaining,
							isMediumDetail,
							isLowDetail,
						});
					}
				}
			});
	}
	profiler.end('layer4_hpbars');
	
	} // END: Skip details during active zoom (Events only)
	
	// LAYER 2: Capitals - ВСЕГДА рисуем (важные игровые объекты)
	profiler.start('layer2_capitals');
	const capitalTiles = visibleTiles.filter(t => t.isCapital);
	
	// DEBUG: Log if capitals are found
	if (capitalTiles.length > 0 && Math.random() < 0.05) { // 5% chance when capitals present
		console.log(`🏰 Drawing ${capitalTiles.length} capital(s), isZooming=${isZooming}`);
	}
	visibleTiles.forEach(tile => {
		if (tile.isCapital) {
			// Найти фракцию, которой принадлежит эта столица
			const faction = factions.find(f => f.capital_tile_id === tile.apiTile?.id);
			
			if (faction) {
				// Try to use new PNG texture
				const capitalTextureKey = `CAPITAL_${tile.zone}`;
				const capitalTexture = tileTextures.current[capitalTextureKey];
				
				if (capitalTexture) {
					// Draw with new PNG texture with faction color tint
					const factionColor = getFactionIcon(faction.id, faction.name);
					drawTileTextureWithTint(
						ctx, 
						tile.x, 
						tile.y, 
						tileWidth, 
						tileHeight, 
						capitalTexture,
						factionColor,
						0.4 // Tint strength (0.3-0.5 optimal)
					);
				} else if (capitalIconByZone) {
					// Fallback to old SVG icons
					// console.log(`🏰 Drawing capital at (${tile.x}, ${tile.y}), zone: ${tile.zone}, faction: ${faction.name}`);
					
					// Используем иконку на основе фракции, с fallback на зону
					let capitalIconUrl: string | undefined;
					
					if (faction.name === 'Test Faction') {
						// Для Test Faction используем зеленую иконку
						capitalIconUrl = capitalIconByZone['EAST'];
					} else if (faction.name === 'Admin Test Faction') {
						// Для Admin Test Faction используем голубую иконку
						capitalIconUrl = capitalIconByZone['NORTH'];
					} else {
						// Fallback: используем иконку по зоне для неизвестных фракций
						capitalIconUrl = capitalIconByZone[tile.zone as keyof typeof capitalIconByZone];
					}
					
					if (capitalIconUrl && capitalImages.current[capitalIconUrl]) {
						// console.log(`🏰 Drawing capital at (${tile.x}, ${tile.y}), zone: ${tile.zone}, iconUrl: ${capitalIconUrl}`);
						drawCapital(ctx, tile.x, tile.y, tileWidth, tileHeight, capitalImages.current[capitalIconUrl]);
					} else {
						// console.warn(`❌ Capital icon not loaded for faction ${faction.name}, iconUrl: ${capitalIconUrl}`);
					}
				}
			}
		}
	});
	profiler.end('layer2_capitals');
	
	// LAYER 3: Mines - ВСЕГДА рисуем (важные игровые объекты)
	profiler.start('layer3_mines_render');
	
	// DEBUG: Log mines rendering
	if (visibleMines.length > 0 && Math.random() < 0.05) {
		console.log(`⛏️ Drawing ${visibleMines.length} mines (isZooming=${isZooming})`);
	}
	
	visibleMines.forEach((pooledMine) => {
		const { mine, x, y } = pooledMine;
		
		if (isLowDetail) {
			// PERFORMANCE: Draw simple squares at low detail
			const squareSize = Math.min(tileWidth, tileHeight) * 0.3;
			const squareX = x - squareSize / 2;
			const squareY = y - squareSize / 2;
			
			ctx.save();
			// Color based on mine type
			if (mine.type === 'EPIC') {
				ctx.fillStyle = '#FF6B35'; // Orange for epic
			} else if (mine.type === 'IMPROVED') {
				ctx.fillStyle = '#4ECDC4'; // Teal for improved
			} else {
				ctx.fillStyle = '#95A5A6'; // Gray for default
			}
			ctx.fillRect(squareX, squareY, squareSize, squareSize);
			ctx.restore();
		} else {
			// Full mine rendering at medium/high detail
			const mineIconUrl = mineIconByType?.[mine.type as MineType];
			if (mineIconUrl && mineImages.current[mineIconUrl]) {
				drawMine(ctx, x, y, tileWidth, tileHeight, mineImages.current[mineIconUrl]);
			}
		}
	});
	profiler.end('layer3_mines_render');

	// LAYER 5: Faction icons (DISABLED - now tiles are colored by faction)
	profiler.start('layer5_faction_icons');
		// Faction colors are now applied to the hexes themselves, not as separate icons
		profiler.end('layer5_faction_icons');

		// PERFORMANCE: Return pooled objects to memory pool
		profiler.start('cleanup_pools');
		visibleTiles.forEach(tile => {
			memoryPools.visibleTilePool.release(tile);
		});
		
		// PERFORMANCE: Return pooled mines to memory pool
		visibleMines.forEach(pooledMine => {
			memoryPools.visibleMinePool.release(pooledMine);
		});
		profiler.end('cleanup_pools');

		ctx.restore();
		
		// PERFORMANCE: End total render measurement and log stats periodically
		//const totalTime = profiler.end('total_render');
		
		// Log performance stats every 60 frames (~1 second at 60fps)
		/*
		if (Math.random() < 0.016) { // ~1/60 chance
			// console.group('🔍 Performance Profile');
			// console.log(`🎯 Total Render: ${totalTime.toFixed(2)}ms`);
			// console.log(`📊 FPS: ${fpsMonitor.getCurrentFPS().toFixed(1)} (avg: ${fpsMonitor.getAverageFPS().toFixed(1)}, min: ${fpsMonitor.getMinFPS().toFixed(1)})`);
			memoryMonitor.logMemoryInfo();
			profiler.logStats();
			// console.groupEnd();
		}
		*/
	}, [apiTiles, cols, rows, tileWidth, tileHeight, view, width, height, canvasWidth, canvasHeight, pixelRatio, mines, mineIconByType, capitalIconByZone, getRowBoundaries, getHexPosition, memoryPools, profiler, fpsMonitor, memoryMonitor, events]);

	// Preload mine images
	useEffect(() => {
		const loadImages = async () => {
			const promises = Object.values(mineIconByType || {}).map(url => 
				loadSvgAsImage(url, 'mine').catch(err => console.warn('Failed to load mine image:', url, err))
			);
			await Promise.all(promises);
			render(); // Re-render after images are loaded
		};

		if (mineIconByType && Object.keys(mineIconByType).length > 0) {
			loadImages();
		}
	}, [mineIconByType, loadSvgAsImage, render]);


	// Preload capital images
	useEffect(() => {
		const loadImages = async () => {
			const promises = Object.values(capitalIconByZone || {}).map(url => 
				loadSvgAsImage(url, 'capital').catch(err => console.warn('Failed to load capital image:', url, err))
			);
			await Promise.all(promises);
			render(); // Re-render after images are loaded
		};

		if (capitalIconByZone && Object.keys(capitalIconByZone).length > 0) {
			loadImages();
		}
	}, [capitalIconByZone, loadSvgAsImage, render]);

	// Preload tile textures for visible tiles
	useEffect(() => {
		const loadTextures = async () => {
			// Collect unique tile textures needed
			const textureKeys = new Set<string>();
			
		apiTiles.forEach(tile => {
			// Check if this is a capital
			const isCapital = factions.some(f => f.capital_tile_id === tile.id);
			
			if (isCapital) {
				const capitalKey = `CAPITAL_${tile.zone}`;
				textureKeys.add(capitalKey);
			} else if (typeof tile.texture === 'number') {
					// Only load texture if tile doesn't have a faction (faction tiles use color)
					if (!tile.faction_id) {
						const tileKey = `${tile.zone}_${tile.texture}`;
						textureKeys.add(tileKey);
					}
				}
			});
			
			// Load all textures
			const promises = Array.from(textureKeys).map(async (key) => {
				if (tileTextures.current[key]) {
					return; // Already loaded
				}
				
			try {
				let texture: HTMLImageElement | ImageBitmap;
				if (key.startsWith('CAPITAL_')) {
					const zone = key.replace('CAPITAL_', '') as 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
					texture = await textureManager.loadCapitalTexture(zone);
					console.log(`✅ Capital texture loaded: ${key}`);
				} else {
					const [zone, textureNum] = key.split('_');
					texture = await textureManager.loadTileTexture(
						zone as 'NORTH' | 'EAST' | 'SOUTH' | 'WEST',
						parseInt(textureNum)
					);
				}
				tileTextures.current[key] = texture;
			} catch (err) {
				console.warn('❌ Failed to load tile texture:', key, err);
				tileTextures.current[key] = null; // Mark as failed
			}
			});
			
			await Promise.all(promises);
			render(); // Re-render after textures are loaded
		};

		if (apiTiles.length > 0) {
			loadTextures();
		}
	}, [apiTiles, factions, textureManager, render]);

	// Render on changes
	useEffect(() => {
		render();
	}, [render]);

	// Re-render when view changes
	useEffect(() => {
		render(view);
	}, [view, render]);

	// Auto-update timers for battle events
	useEffect(() => {
		// Проверяем, есть ли активные события сражений
		const hasActiveEvents = events && events.length > 0;
		
		if (!hasActiveEvents) {
			return; // Нет событий - нет нужды в обновлении
		}

		// console.log(`⏰ Starting timer updates for ${events.length} active events`);
		
		// Обновляем каждую секунду
		const interval = setInterval(() => {
			// Принудительно обновляем состояние для перерисовки
			setForceUpdate(prev => prev + 1);
		}, 1000);

		return () => {
			// console.log('⏹️ Stopping timer updates');
			clearInterval(interval);
		};
	}, [events]); // Перезапускаем, когда изменяются события

	// Принудительная перерисовка при обновлении таймеров
	useEffect(() => {
		if (forceUpdate > 0) {
			render(view);
		}
	}, [forceUpdate, render, view]);

	// Pan handlers
	const onPointerDown = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
		e.preventDefault();
		panState.current = {
			isPanning: false,
			startPos: { x: e.clientX, y: e.clientY },
			startView: { x: view.x, y: view.y }
		};
	}, [view]);

	// PERFORMANCE: RequestAnimationFrame for smooth updates
	const animationFrameRef = useRef<number | undefined>(undefined);
	const pendingViewUpdate = useRef<any>(null);
	
	const scheduleViewUpdate = useCallback((newView: any) => {
		pendingViewUpdate.current = constrainView(newView);
		
		if (!animationFrameRef.current) {
			animationFrameRef.current = requestAnimationFrame(() => {
				if (pendingViewUpdate.current) {
					setView(pendingViewUpdate.current);
					pendingViewUpdate.current = null;
				}
				animationFrameRef.current = undefined;
			});
		}
	}, [constrainView]);

	// Helper functions for touch handling
	const getTouchDistance = useCallback((touch1: { x: number; y: number }, touch2: { x: number; y: number }) => {
		const dx = touch2.x - touch1.x;
		const dy = touch2.y - touch1.y;
		return Math.sqrt(dx * dx + dy * dy);
	}, []);

	const getTouchCenter = useCallback((touch1: { x: number; y: number }, touch2: { x: number; y: number }) => {
		return {
			x: (touch1.x + touch2.x) / 2,
			y: (touch1.y + touch2.y) / 2
		};
	}, []);

	// Touch event handlers for mobile devices
	const onTouchStart = useCallback((e: TouchEvent) => {
		e.preventDefault();
		
		const canvas = canvasRef.current;
		if (!canvas) return;

		const rect = canvas.getBoundingClientRect();
		const touches = Array.from(e.touches).map(touch => ({
			id: touch.identifier,
			x: touch.clientX - rect.left,
			y: touch.clientY - rect.top
		}));

		if (touches.length === 1) {
			// Single touch - start panning
			panState.current = {
				isPanning: false,
				startPos: { x: touches[0].x, y: touches[0].y },
				startView: { x: view.x, y: view.y }
			};
			touchState.current = null;
		} else if (touches.length === 2) {
			// Two touches - start pinch-to-zoom
			const distance = getTouchDistance(touches[0], touches[1]);
			const center = getTouchCenter(touches[0], touches[1]);
			
			touchState.current = {
				touches,
				initialDistance: distance,
				initialScale: view.scale,
				initialCenter: center,
				initialView: { ...view }
			};
			panState.current = null;
		}
	}, [view, getTouchDistance, getTouchCenter]);

	const onTouchMove = useCallback((e: TouchEvent) => {
		e.preventDefault();
		
	const canvas = canvasRef.current;
	if (!canvas) return;
	
	// Block panning during zoom animation
	if (isZoomingRef.current) return;

		const rect = canvas.getBoundingClientRect();
		const touches = Array.from(e.touches).map(touch => ({
			id: touch.identifier,
			x: touch.clientX - rect.left,
			y: touch.clientY - rect.top
		}));

		if (touches.length === 1 && panState.current) {
			// Single touch panning
			const deltaX = touches[0].x - panState.current.startPos.x;
			const deltaY = touches[0].y - panState.current.startPos.y;
			
			// Mark as panning if moved enough
			if (!panState.current.isPanning && (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5)) {
				panState.current.isPanning = true;
			}
			
			if (panState.current.isPanning) {
				const newView = {
					...view,
					x: panState.current.startView.x - deltaX,
					y: panState.current.startView.y - deltaY
				};
				scheduleViewUpdate(newView);
			}
	} else if (touches.length === 2 && touchState.current) {
	// Two touch pinch-to-zoom
	// Block clicks during pinch zoom to prevent misclicks
	isZoomingRef.current = true;
	isActivelyZooming.current = true;
	
	const currentDistance = getTouchDistance(touches[0], touches[1]);
	const currentCenter = getTouchCenter(touches[0], touches[1]);
	
	// Calculate scale change
	const scaleChange = currentDistance / touchState.current.initialDistance;
	let newScale = touchState.current.initialScale * scaleChange;
	newScale = Math.max(minScale, Math.min(MAX_SCALE, newScale));
			
			// Calculate pan to keep zoom centered on pinch point
			const centerDeltaX = currentCenter.x - touchState.current.initialCenter.x;
			const centerDeltaY = currentCenter.y - touchState.current.initialCenter.y;
			
			// World coordinates of the pinch center
			const worldCenterX = (touchState.current.initialCenter.x + touchState.current.initialView.x) / touchState.current.initialView.scale;
			const worldCenterY = (touchState.current.initialCenter.y + touchState.current.initialView.y) / touchState.current.initialView.scale;
			
			// New view position to keep the world point under the pinch center
			const newX = worldCenterX * newScale - (touchState.current.initialCenter.x + centerDeltaX);
			const newY = worldCenterY * newScale - (touchState.current.initialCenter.y + centerDeltaY);
			
			const newView = {
				x: newX,
				y: newY,
				scale: newScale
			};
			
			scheduleViewUpdate(newView);
		}
	}, [view, scheduleViewUpdate, getTouchDistance, getTouchCenter]);

	const onTouchEnd = useCallback((e: TouchEvent) => {
		e.preventDefault();
		
		const touches = Array.from(e.touches);
		
	if (touches.length === 0) {
		// All touches ended
		
		// Reset zoom flags if we were zooming (check isZoomingRef instead of touchState)
		if (isZoomingRef.current) {
			if (zoomDebounceTimer.current !== null) {
				clearTimeout(zoomDebounceTimer.current);
			}
			zoomDebounceTimer.current = window.setTimeout(() => {
				isActivelyZooming.current = false;
				isZoomingRef.current = false;
				render(); // Финальный рендер с деталями после зума
			}, 150);
		}
		
		// Handle tap (click) - ONLY if not zooming
		if (panState.current && !panState.current.isPanning && !isZoomingRef.current) {
			const canvas = canvasRef.current;
			if (canvas && onTileClick) {
				const tapX = panState.current.startPos.x;
				const tapY = panState.current.startPos.y;
				
				// Convert screen coordinates to world coordinates
				const worldX = (tapX + view.x) / view.scale;
				const worldY = (tapY + view.y) / view.scale;
				
				// Find which hex was clicked
				const clickedHex = findHexAtPosition(worldX, worldY);
				if (clickedHex) {
					onTileClick(clickedHex.apiCol, clickedHex.row);
				}
			}
		}
		
		panState.current = null;
		touchState.current = null;
	} else if (touches.length === 1 && touchState.current) {
		// Went from 2 touches to 1 - restart single touch panning
		const canvas = canvasRef.current;
		if (canvas) {
			const rect = canvas.getBoundingClientRect();
			panState.current = {
				isPanning: false,
				startPos: { 
					x: touches[0].clientX - rect.left, 
					y: touches[0].clientY - rect.top 
				},
				startView: { x: view.x, y: view.y }
			};
		}
		touchState.current = null;
		}
	}, [view, onTileClick, findHexAtPosition, render]);

	// Setup touch event listeners
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		// Add touch event listeners with passive: false to allow preventDefault
		canvas.addEventListener('touchstart', onTouchStart, { passive: false });
		canvas.addEventListener('touchmove', onTouchMove, { passive: false });
		canvas.addEventListener('touchend', onTouchEnd, { passive: false });
		canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });

		return () => {
			canvas.removeEventListener('touchstart', onTouchStart);
			canvas.removeEventListener('touchmove', onTouchMove);
			canvas.removeEventListener('touchend', onTouchEnd);
			canvas.removeEventListener('touchcancel', onTouchEnd);
		};
	}, [onTouchStart, onTouchMove, onTouchEnd]);

	const onPointerMove = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
		const currentPanState = panState.current;
		if (!currentPanState) return;
		
		// Block panning during zoom animation
		if (isZoomingRef.current) return;

		const dx = e.clientX - currentPanState.startPos.x;
		const dy = e.clientY - currentPanState.startPos.y;

		if (!currentPanState.isPanning && Math.hypot(dx, dy) > 2) {
			currentPanState.isPanning = true;
		}

		if (currentPanState.isPanning && currentPanState.startView) {
			const sensitivity = 1;
			// PERFORMANCE: Use requestAnimationFrame for smooth updates
			scheduleViewUpdate({
				...view,
				x: currentPanState.startView.x - dx * sensitivity,
				y: currentPanState.startView.y - dy * sensitivity,
			});
		}
	}, [view]);

	const onPointerUp = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
		const currentPanState = panState.current;
		
		// If we were panning or zooming, don't trigger click
		if (currentPanState?.isPanning || isZoomingRef.current) {
			panState.current = null;
			return;
		}
		
		// Handle click on hex
		if (onTileClick && currentPanState) {
			const canvas = canvasRef.current;
			if (!canvas) return;
			
			const rect = canvas.getBoundingClientRect();
			const mouseX = e.clientX - rect.left;
			const mouseY = e.clientY - rect.top;
			
			// Convert screen coordinates to world coordinates
			const worldX = (mouseX + view.x) / view.scale;
			const worldY = (mouseY + view.y) / view.scale;
			
			// Find which hex was clicked
			const clickedHex = findHexAtPosition(worldX, worldY);
			if (clickedHex) {
				// console.log(`🖱️ Canvas click detected at world coordinates (${worldX.toFixed(1)}, ${worldY.toFixed(1)})`);
				// console.log(`🔍 Found hex at grid position (${clickedHex.apiCol}, ${clickedHex.row})`);
				onTileClick(clickedHex.apiCol, clickedHex.row);
			} else {
				// console.log(`🖱️ Canvas click at world coordinates (${worldX.toFixed(1)}, ${worldY.toFixed(1)}) - no hex found`);
			}
		}
		
		panState.current = null;
	}, [onTileClick, view]);

	// PERFORMANCE: Smooth zoom handler with interpolation
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

	const ZOOM_DEBOUNCE = 150; // 150ms после последнего зума для финального рендера

	const handleWheel = (e: WheelEvent) => {
		e.preventDefault();
		
		const rect = canvas.getBoundingClientRect();
		const mouseX = e.clientX - rect.left;
		const mouseY = e.clientY - rect.top;
		const zoomFactor = e.deltaY > 0 ? 0.95 : 1.05; // Уменьшенная чувствительность
		
		// Включаем упрощенный рендеринг во время активного зума
		isActivelyZooming.current = true;
		
		// Block panning during zoom
		isZoomingRef.current = true;
		
		// Debounce: отключаем упрощенный рендеринг после паузы
		if (zoomDebounceTimer.current !== null) {
			clearTimeout(zoomDebounceTimer.current);
		}
		zoomDebounceTimer.current = window.setTimeout(() => {
			isActivelyZooming.current = false;
			isZoomingRef.current = false;
			render(); // Финальный рендер с деталями
		}, ZOOM_DEBOUNCE);
		
		// INSTANT ZOOM: применяем сразу без задержек
		setView(prev => {
			const newScale = Math.max(minScale, Math.min(MAX_SCALE, prev.scale * zoomFactor));
			
			// Пересчитываем позицию с учетом курсора
			const worldX = (mouseX + prev.x) / prev.scale;
			const worldY = (mouseY + prev.y) / prev.scale;
			const newX = worldX * newScale - mouseX;
			const newY = worldY * newScale - mouseY;
			
			return constrainView({
				x: newX,
				y: newY,
				scale: newScale
			});
		});
	};

	canvas.addEventListener('wheel', handleWheel, { passive: false });
	return () => {
		canvas.removeEventListener('wheel', handleWheel);
		// НЕ очищаем zoomDebounceTimer здесь - пусть завершится естественно
	};
	}, [minScale, constrainView, render]);

	// Cleanup zoom debounce timer on unmount
	useEffect(() => {
		return () => {
			if (zoomDebounceTimer.current !== null) {
				clearTimeout(zoomDebounceTimer.current);
				zoomDebounceTimer.current = null;
			}
		};
	}, []); // Пустой массив зависимостей - выполнится только при размонтировании

	return (
		<>
			<canvas
				ref={canvasRef}
				width={canvasWidth}
				height={canvasHeight}
				className={className}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerUp}
			style={{
				touchAction: 'none',
				cursor: panState.current?.isPanning ? 'grabbing' : 'grab',
				width: '100%',
				height: '100%',
				// Mobile optimizations
				WebkitTouchCallout: 'none',
				WebkitUserSelect: 'none',
				userSelect: 'none',
			// Prevent scrolling on mobile
			overscrollBehavior: 'none',
			// Better touch response
			WebkitTapHighlightColor: 'transparent',
		}}
			/>
			
			{/* Performance Overlay */}
			<PerformanceOverlay
				show={showPerformanceOverlay}
				profiler={profiler}
				fpsMonitor={fpsMonitor}
				memoryMonitor={memoryMonitor}
				memoryPools={memoryPools}
			/>
		</>
	);
}
