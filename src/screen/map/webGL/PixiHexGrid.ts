import * as PIXI from 'pixi.js';
import type { RenderData } from '../IMapRenderer';
import type { ApiTile, ApiMine } from '../../../api/map';
import { TextureLoader } from './TextureLoader';
import { createHexBorderMask, createInnerHexFillMask, createTileBorderMasks, createFactionContourBorder, type HexSide } from './HexGraphics';
import { MOCK_MODE } from '../../../config';
import immuneIcon from '../../../assets/common/immune.webp';
import skullIcon from '../../../assets/common/skull.webp';
import trophyIcon from '../../../assets/common/trophy.webp';
import battleIcon from '../../../assets/common/battle.webp';
import upgradeIcon from '../../../assets/common/upgrade.webp';

/**
 * Управляет hex grid сеткой на PixiJS
 * Создает и обновляет sprites для тайлов, столиц, шахт
 */
export class PixiHexGrid {
	private static readonly DEBUG_SHOW_FOG_MASK = false;
	private stage: PIXI.Container;          // app.stage (корень, БЕЗ трансформации)
	private renderer: PIXI.Renderer;
	private worldContainer: PIXI.Container;  // Мировое пространство (pan/zoom)
	private tilesContainer: PIXI.Container;  // Содержит тайлы, столицы, шахты
	private factionBordersContainer: PIXI.Container; // Границы территорий фракций (выпуклые оболочки)
	private bordersDebugContainer: PIXI.Container; // DEBUG: текстовые метки borders
	private fogEdgeContainer: PIXI.Container; // Пограничный туман (world-space, поверх карты)
	private eventsContainer: PIXI.Container;
	private immunityContainer: PIXI.Container;
	private fogContainer: PIXI.Container;    // Экранный слой тумана (fullscreen background)
	private worldIsolationFilter: PIXI.AlphaFilter | null = null;
	private boundsContainer: PIXI.Container;
	private uiOverlay: PIXI.Container;
	
	// Карта texture paths для кэширования
	private textures: Map<string, PIXI.Texture> = new Map();
	private tileSprites: Map<string, any> = new Map();
	private textureLoader: TextureLoader;
	
	// Hex grid параметры
	private tileWidth: number = 50;
	private tileHeight: number = 50;
	private _rows: number = 50;
	
	// Viewport
	private viewX: number = 0;
	private viewY: number = 0;
	private viewScale: number = 1;
	private canvasWidth: number = 0;
	private canvasHeight: number = 0;
	
	// Данные для обновления таймеров
	private currentEvents: any[] = [];
	private currentTiles: ApiTile[] = [];
	private currentMines: ApiMine[] = [];
	private currentClientFactionId?: string | null;
	private currentFactions?: any[];
	private tileDamage: Record<string, number> = {}; // tile_id/mine_id -> current HP
	private timerUpdateInterval?: number;
	private renderCallback?: () => void; // Callback для принудительной перерисовки

	// Fog of war: Set of visible tile IDs
	private visibleTileIds?: Set<string>;
	private fogShaderEnabled: boolean = false;
	private fogOverlay: PIXI.TilingSprite | null = null;
	private fogOverlayTexture: PIXI.Texture | null = null;
	private readonly useDomFogBackground: boolean = true;
	private fogRippleContainer: PIXI.Container;
	private fogClickRipples: Array<{
		screenX: number;
		screenY: number;
		worldX: number;
		worldY: number;
		startTimeSeconds: number;
		durationSeconds: number;
		maxRadius: number;
		seed: number;
		driftAngle: number;
		graphics: PIXI.Graphics;
	}> = [];
	private fogEdgeBlurFilter: any | null = null;
	private fogEdgeLayerGraphics: PIXI.Graphics[] = [];
	private fogEdgeCells: Array<{
		hx: number;
		hy: number;
		px: number;
		py: number;
		nx: number;
		ny: number;
		jx: number;
		jy: number;
		phase: number;
		shape: 'hex' | 'circle' | 'square';
		shapeRotation: number;
		sizeBase: number;
		sizeAmp: number;
		sizePhase: number;
	}> = [];
	private isBackgroundPreloadRunning: boolean = false;
	private fogFrameIntervalMs: number = 1000 / 20;
	private lastFogTimeUpdateMs: number = 0;
	private fogEdgeAnimateIntervalMs: number = 1000 / 8;
	private lastFogEdgeAnimateMs: number = 0;
	private fogEdgeEllipseSegments: number = 14;
	private worldIsolationResolution: number = 1;
	/** Текстура маски тумана. Canvas 2D вместо Pixi Graphics — обходим утечку в Pixi v8 _graphicsBatchesHash/_gpuContextHash */
	private fogMaskTexture: PIXI.Texture | null = null;
	private fogMaskCanvas: HTMLCanvasElement | null = null;
	private fogMaskSprite: PIXI.Sprite | null = null;
	private fogMaskDebugSprite: PIXI.Sprite | null = null;
	private fogMaskBoundaryBlurFilter: PIXI.BlurFilter | null = null;
	private fogMaskBlurFilter: PIXI.BlurFilter | null = null;
	private fogMaskDirty: boolean = false;
	private fogMaskGeometryDirty: boolean = true;
	private fogMaskVisibleCellsWorld: Array<{ x: number; y: number }> = [];
	private fogMaskBoundaryChainsWorld: Array<Array<{
		x: number;
		y: number;
		/** Туманный сосед для вычисления края гекса (ребро между visible и fog) */
		fogNeighborX?: number;
		fogNeighborY?: number;
		outwardX: number;
		outwardY: number;
		toothRoll: number;
		toothScale: number;
		/** Noise смещение для мягкой границы тумана (-1..1) */
		noiseOffsetX: number;
		noiseOffsetY: number;
	}>> = [];

	// Позиции океанских тайлов (для включения в fog overlay)
	private oceanTilePositions: Array<{x: number, y: number}> = [];

	// Кэш данных для предотвращения лишних перерисовок
	private lastDataHash: string = '';
	// Throttle Canvas 2D fog mask — дорогая операция при каждом pan (сотни path/stroke)
	private lastFogMaskRebuildTime: number = 0;
	private static readonly FOG_MASK_REBUILD_INTERVAL_MS = 10;
	private static readonly FOG_MASK_RESOLUTION = 0.5;

	// === Настройки границы тумана (полоска между видимой зоной и туманом) ===
	/** Ширина полоски: толщина stroke (px). Больше = толще полоска. */
	private static readonly FOG_BOUNDARY_ERASE_WIDTH = 82;
	/** Протяжённость градиента наружу (px). Больше = полоска длиннее. */
	private static readonly FOG_BOUNDARY_OUTWARD_EXTENT = 32;
	/** Noise: смещение точек границы внутрь (px). Шум [0,1] тянет к центру, не заходит в туман. */
	private static readonly FOG_BOUNDARY_NOISE = 48;
	
	// Границы допустимой области видимости (для ограничения камеры)
	private viewportBounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
	
	// Защита от конкурентных рендеров
	private isRendering: boolean = false;
	private pendingRenderData: RenderData | null = null;
	private currentRenderPromise: Promise<void> | null = null;
	
	// Текстуры UI-иконок на карте (грузим через PIXI.Assets.load)
	private uiIconTextures: { immune?: PIXI.Texture; skull?: PIXI.Texture; trophy?: PIXI.Texture; battle?: PIXI.Texture; upgrade?: PIXI.Texture } = {};
	private uiIconsLoadingPromise?: Promise<void>;
	private currentImmunityOutcomeByKey?: Record<string, 'win' | 'lose'>;
	private previousImmunityOutcomeByKey?: Record<string, 'win' | 'lose'>; // Для отслеживания новых иконок
	private battleEventTimestamps = new Map<string, number>(); // Timestamp первого рендера иконки боя
	private upgradeEventTimestamps = new Map<string, number>(); // Timestamp первого рендера иконки апгрейда

	// UI icon tuning
	private static readonly UI_ICON_SIZE = 58;
	// "Чуть ниже" = ближе к центру тайла (меньше отрицательный сдвиг)
	private static readonly UI_ICON_OFFSET_Y_FACTOR = 0.08;
	
	constructor(stage: PIXI.Container, renderer: PIXI.Renderer, renderCallback?: () => void) {
		this.stage = stage;  // app.stage (корень сцены)
		this.renderer = renderer;
		this.textureLoader = TextureLoader.getInstance();
		this.renderCallback = renderCallback;
		
		// ========================================================================
		// ИЕРАРХИЯ КОНТЕЙНЕРОВ:
		//
		//   stage (app.stage) — корень, БЕЗ трансформации
		//   ├── fogContainer        — ЭКРАННЫЙ fullscreen слой тумана
		//   └── worldContainer      — МИРОВОЕ пространство (pan/zoom)
		//       ├── tilesContainer
		//       ├── eventsContainer
		//       ├── immunityContainer
		//       ├── boundsContainer
		//       └── uiOverlay
		//
		// Fog рендерится фоном (снизу), а карта поверх него.
		// ========================================================================
		this.fogContainer = new PIXI.Container();
		this.fogRippleContainer = new PIXI.Container();
		this.worldContainer = new PIXI.Container();
		// ВАЖНО: принудительно изолируем world в отдельный offscreen pass.
		// Иначе BLEND_MODES.ERASE на fogEdge может вычитать уже нарисованный fogContainer/stage
		// и "пробивать" до DOM-фона (статичный fogbg), а не до анимированного fog overlay.
		this.worldIsolationFilter = new PIXI.AlphaFilter({ alpha: 1 });
		// Ключ к качеству на мобильных: offscreen pass world должен рендериться в DPR.
		const dpr = typeof window !== 'undefined' ? Math.max(1, window.devicePixelRatio || 1) : 1;
		this.worldIsolationResolution = this.resolveWorldIsolationResolution(dpr);
		(this.worldIsolationFilter as any).resolution = this.worldIsolationResolution;
		if (this.isLikelyMobileDevice()) {
			// Для телефонов приоритет — температура и стабильный FPS.
			this.fogFrameIntervalMs = 1000 / 15;
			this.fogEdgeAnimateIntervalMs = 1000 / 6;
		}
		// Держим изоляцию постоянно, чтобы ERASE всегда "пробивал" к анимированному fog overlay.
		this.worldContainer.filters = [this.worldIsolationFilter];
		this.tilesContainer = new PIXI.Container();
		this.factionBordersContainer = new PIXI.Container();
		this.factionBordersContainer.x = -1; // Сдвиг границ фракций влево на 1px
		this.factionBordersContainer.y = 7; // Сдвиг границ фракций вниз на 7px
		this.bordersDebugContainer = new PIXI.Container();
		this.fogEdgeContainer = new PIXI.Container();
		this.eventsContainer = new PIXI.Container();
		this.immunityContainer = new PIXI.Container();
		this.boundsContainer = new PIXI.Container();
		this.uiOverlay = new PIXI.Container();

		// Мировые слои внутри worldContainer (порядок важен для z-order)
		this.worldContainer.addChild(this.tilesContainer);
		this.worldContainer.addChild(this.factionBordersContainer); // Границы фракций поверх тайлов
		// this.worldContainer.addChild(this.bordersDebugContainer); // DEBUG метки - ЗАКОММЕНТИРОВАНО
		this.worldContainer.addChild(this.eventsContainer);
		this.worldContainer.addChild(this.immunityContainer);
		this.worldContainer.addChild(this.boundsContainer);
		this.worldContainer.addChild(this.fogEdgeContainer);
		this.worldContainer.addChild(this.uiOverlay);

		// stage: fog (экран) снизу, world (мир) сверху
		this.fogContainer.addChild(this.fogRippleContainer);
		this.stage.addChild(this.fogContainer);
		this.stage.addChild(this.worldContainer);
	}
	
    /**
	 * ОПТИМИЗАЦИЯ: Быстрое обновление только view (без пересоздания спрайтов)
	 * Вызывается при каждом перемещении/зуме карты
	 */
	updateViewOnly(viewX: number, viewY: number, viewScale: number, width: number, height: number): void {
		this.viewX = viewX;
		this.viewY = viewY;
		this.viewScale = viewScale;
		this.canvasWidth = width;
		this.canvasHeight = height;
		
		// Pan/zoom применяем ТОЛЬКО к worldContainer (мировое пространство)
		this.worldContainer.position.set(-viewX, -viewY);
		this.worldContainer.scale.set(viewScale, viewScale);

		// Fog: обновляем uniform'ы шейдера при pan/zoom
		this.syncFogToViewport();
		this.syncWorldIsolationFilter();
		if (this.fogShaderEnabled) {
			const now = performance.now();
			if (now - this.lastFogMaskRebuildTime >= PixiHexGrid.FOG_MASK_REBUILD_INTERVAL_MS) {
				this.lastFogMaskRebuildTime = now;
				this.rebuildFogAlphaMask(this.currentTiles, this.currentMines, this.currentClientFactionId ?? null);
			}
		}
	}

	/**
	 * Обновить сетку с новыми данными (асинхронно)
	 */
	async update(data: RenderData): Promise<void> {
		// Если уже идёт рендер, сохраняем новые данные и ЖДЁМ завершения текущего
		if (this.isRendering) {
			this.pendingRenderData = data;
			// Возвращаем текущий промис чтобы caller подождал
			return this.currentRenderPromise!;
		}
		
		// Начинаем рендер
		this.isRendering = true;
		
		// Создаём промис для текущего рендера
		this.currentRenderPromise = (async () => {
			try {
				await this.performRender(data);
			} finally {
				this.isRendering = false;
				this.currentRenderPromise = null;
				
				// Если есть отложенный рендер, выполняем его
				if (this.pendingRenderData) {
					const pending = this.pendingRenderData;
					this.pendingRenderData = null;
					await this.update(pending);
				}
			}
		})();
		
		return this.currentRenderPromise;
	}
	
	private async performRender(data: RenderData): Promise<void> {
		// Защита от рендера после destroy
		if (!this.stage) {
			return;
		}
		
		// Обновляем параметры
		this.tileWidth = data.tileWidth;
		this.tileHeight = data.tileHeight;
		this._rows = data.rows;
		this.viewX = data.viewX;
		this.viewY = data.viewY;
		this.viewScale = data.viewScale;
		this.canvasWidth = data.width;
		this.canvasHeight = data.height;
		
		// Применяем viewport трансформацию к worldContainer (не stage!)
		this.worldContainer.position.set(-this.viewX, -this.viewY);
		this.worldContainer.scale.set(this.viewScale, this.viewScale);
		// ОПТИМИЗАЦИЯ: НЕ включаем viewHash в dataHash. Culling отключён (visibleItems = sortedItems),
		// слой тайлов не зависит от позиции камеры — view применяется через worldContainer.
		// Иначе каждые 200px pan вызывали полный updateTileLayer (destroy+create сотен спрайтов) → утечка памяти.
		
		// 1. Проверяем изменение данных по ссылкам (самый быстрый способ для React стейтов)
		const dataChanged = this.currentTiles !== data.tiles || 
						   this.currentMines !== data.mines || 
						   this.currentFactions !== data.factions;

		// 2. Дополнительный хеш для детекции изменений внутри массивов (на случай мутаций)
		const sampleIndices = [0, Math.floor(data.tiles.length / 2), data.tiles.length - 1];
		const samples = sampleIndices.map(i => data.tiles[i] ? `${data.tiles[i].id}:${data.tiles[i].faction_id}` : '').join('|');
		// Учитываем fog of war в хеше для детекции изменений видимости
		const visibleTilesCount = data.visibleTileIds?.size ?? 0;
		const fogShaderFlag = data.fogShaderEnabled ? 1 : 0;
		
		const dataHash = `${data.tiles.length}-${data.mines.length}-${data.factions.length}-${visibleTilesCount}-${fogShaderFlag}-${samples}`;
		
		// Обновляем fog-контекст ДО вызова updateTileLayer/updateFogOverlay,
		// чтобы оба слоя использовали актуальные данные кадра.
		this.visibleTileIds = data.visibleTileIds; // FOG OF WAR
		this.fogShaderEnabled = Boolean(data.fogShaderEnabled);
		this.currentClientFactionId = data.clientFactionId ?? null;
		this.syncWorldIsolationFilter();
		
		if (this.lastDataHash !== dataHash || dataChanged) {
			// console.log(`🔄 [PixiHexGrid] Re-rendering tiles. Reason: ${dataChanged ? 'Data Ref Changed' : 'Hash/View Changed'}`);
			this.lastDataHash = dataHash;
			await this.updateTileLayer(data.tiles, data.factions, data.mines);
			// Обновляем границы фракций после отрисовки тайлов
			this.updateFactionBordersLayer(data.tiles, data.mines, data.factions);
			// Обновляем верхний слой тумана после того, как пересчитали bounds и нарисовали тайлы
			await this.updateFogOverlay(data.tiles, data.mines, data.clientFactionId ?? null);
		}
		
		// Сохраняем данные для обновления таймеров
		this.currentEvents = data.events;
		this.currentTiles = data.tiles;
		this.currentMines = data.mines;
		this.currentClientFactionId = data.clientFactionId;
		this.currentFactions = data.factions;
		this.tileDamage = data.tileDamage;
		this.currentImmunityOutcomeByKey = data.immunityOutcomeByKey;
		
		// Загружаем UI иконки если есть события или иммунитет
		if (data.events.length > 0 || data.tiles.some(t => t.is_immune) || data.mines.some(m => m.is_immune)) {
			await this.ensureUiIconsLoaded();
		}
		
		// Обновляем слой событий (battles/upgrades)
		this.updateEventLayer(data.events, data.tiles, data.mines, data.clientFactionId, data.factions);
		
		// Обновляем слой иммунитета
		this.updateImmunityLayer(data.tiles, data.mines, data.clientFactionId, data.immunityOutcomeByKey, data.pendingReportKeys);
		
		// Запускаем таймер обновления событий (если еще не запущен)
		this.startEventTimer();
	}

	/**
	 * Загрузить UI-иконки (immune, skull, trophy, battle, upgrade) если еще не загружены
	 */
	private async ensureUiIconsLoaded(): Promise<void> {
		if (this.uiIconTextures.immune && this.uiIconTextures.skull && this.uiIconTextures.trophy && this.uiIconTextures.battle && this.uiIconTextures.upgrade) {
			return;
		}
		if (!this.uiIconsLoadingPromise) {
			this.uiIconsLoadingPromise = Promise.all([
				PIXI.Assets.load(immuneIcon),
				PIXI.Assets.load(skullIcon),
				PIXI.Assets.load(trophyIcon),
				PIXI.Assets.load(battleIcon),
				PIXI.Assets.load(upgradeIcon),
			])
				.then(([immune, skull, trophy, battle, upgrade]) => {
					this.uiIconTextures = {
						immune: immune as PIXI.Texture,
						skull: skull as PIXI.Texture,
						trophy: trophy as PIXI.Texture,
						battle: battle as PIXI.Texture,
						upgrade: upgrade as PIXI.Texture,
					};
				})
				.catch((e) => {
					// Не ломаем карту, просто не показываем индикатор
					console.error('❌ [PixiHexGrid] Failed to load UI icon textures', e);
					this.uiIconsLoadingPromise = undefined;
				});
		}
		await this.uiIconsLoadingPromise;
	}
	
	/**
	 * Фильтровать видимые элементы для рендеринга (tiles, mines, ocean)
	 * Применяется ПОСЛЕ построения океана для корректной работы
	 * @param items - массив элементов для фильтрации
	 * @param customPadding - опциональный padding (по умолчанию 2.0)
	 */
	private filterVisibleItems(items: Array<{ type: 'tile' | 'mine' | 'ocean', data: any, x: number, y: number }>, customPadding?: number): typeof items {
		if (!this.canvasWidth || !this.canvasHeight) {
			return items;
		}
		
		// Вычисляем границы видимой области в world-координатах
		// viewX, viewY - это смещение камеры (левый верхний угол видимой области)
		// Добавляем padding для плавной прокрутки
		const padding = customPadding ?? 2.0; // По умолчанию 2.0
		const paddedWidth = this.canvasWidth * padding;
		const paddedHeight = this.canvasHeight * padding;
		const paddingOffsetX = (paddedWidth - this.canvasWidth) / 2;
		const paddingOffsetY = (paddedHeight - this.canvasHeight) / 2;
		
		// Границы видимой области в world-координатах (до применения scale)
		const visibleLeft = (this.viewX - paddingOffsetX) / this.viewScale;
		const visibleRight = (this.viewX + this.canvasWidth + paddingOffsetX) / this.viewScale;
		const visibleTop = (this.viewY - paddingOffsetY) / this.viewScale;
		const visibleBottom = (this.viewY + this.canvasHeight + paddingOffsetY) / this.viewScale;
		
		// Фильтруем элементы по видимости
		const visibleItems = items.filter(item => {
			const { x, y } = this.apiCoordsToScreen(item.x, item.y);
			
			// Проверяем что элемент внутри видимой области (с учетом размера)
			const itemSize = Math.max(this.tileWidth, this.tileHeight) * 1.5; // С запасом
			const isVisible = (
				x + itemSize >= visibleLeft &&
				x - itemSize <= visibleRight &&
				y + itemSize >= visibleTop &&
				y - itemSize <= visibleBottom
			);
			
			return isVisible;
		});
		return visibleItems;
	}
	
	/**
	 * Предзагрузить текстуры в фоновом режиме (не блокирует рендеринг)
	 * Предотвращает "моргание" при зуме out
	 */
	private async preloadTexturesInBackground(
		items: Array<{ type: 'tile' | 'mine' | 'ocean', data: any, x: number, y: number }>,
		capitalTileIds: Set<string>
	): Promise<void> {
		if (this.isBackgroundPreloadRunning) {
			return;
		}
		this.isBackgroundPreloadRunning = true;
		// Запускаем в фоне, не ждем завершения
		setTimeout(async () => {
			try {
				for (const item of items) {
					try {
						if (item.type === 'tile') {
							const tile = item.data;
							const isCapital = capitalTileIds.has(tile.id);
							
							if (isCapital) {
								// Предзагружаем текстуру столицы
								await this.textureLoader.loadCapitalTexture(tile.zone, tile.level || 1);
							} else {
								// Предзагружаем текстуру обычного тайла
								if (Boolean((tile as any)?.is_ocean)) {
									await this.textureLoader.loadOceanTexture();
									continue;
								}
								await this.textureLoader.loadTileTexture(tile.zone, tile.texture || 0, tile.level || 1);
							}
						} else if (item.type === 'mine') {
							const mine = item.data;
							await this.textureLoader.loadMineTexture(mine.type, mine.zone);
						} else if (item.type === 'ocean') {
							// fog.webp оставляем только для старого (пер-тайлового) стиля.
							if (!this.fogShaderEnabled) {
								await this.textureLoader.loadFogTexture();
							}
						}
					} catch (error) {
						// Игнорируем ошибки предзагрузки
					}
				}
			} finally {
				this.isBackgroundPreloadRunning = false;
			}
		}, 100); // Небольшая задержка чтобы не мешать основному рендерингу
	}
	
	/**
	 * Обновить слой тайлов (асинхронно загружает текстуры)
	 * Столицы И ШАХТЫ рисуются вместе с тайлами для правильного изометрического z-ordering
	 */
	private async updateTileLayer(tiles: ApiTile[], factions: any[], mines: ApiMine[]): Promise<void> {
		try {
			// Очищаем старые спрайты.
			// ВАЖНО: не уничтожаем texture/baseTexture — ими управляет PIXI.Assets/TextureLoader,
			// иначе получаем повторную загрузку сотен текстур и долгий "синий экран" при первом входе/смене токена.
			const oldChildren = this.tilesContainer.removeChildren();
			oldChildren.forEach((child: any) => child?.destroy?.({ children: true }));
			this.tileSprites.clear();
		
		// Создаем Map для быстрой проверки столиц
		const capitalTileIds = new Set(
			factions.filter(f => f.capital_tile_id).map(f => f.capital_tile_id)
		);
		const factionById = new Map(factions.map(f => [f.id, f]));
		
		// Создаем Set существующих координат тайлов
		const tileCoords = new Set(tiles.map(t => `${t.x},${t.y}`));
		
		// Находим шахты БЕЗ соответствующих тайлов (нужно создать базовые тайлы)
		const minesWithoutTiles = mines.filter(m => !tileCoords.has(`${m.x},${m.y}`));
		
		// DEBUG: Логируем информацию о столицах
		// console.log(`🏰 [PixiHexGrid] Factions with capitals:`, factions.filter(f => f.capital_tile_id));
		// console.log(`🏰 [PixiHexGrid] Capital tile IDs:`, Array.from(capitalTileIds));
		// console.log(`⛏️ [PixiHexGrid] Mines count: ${mines.length}`);
		// console.log(`⛏️ [PixiHexGrid] Mines without tiles: ${minesWithoutTiles.length}`);
		
		// Создаем единый массив элементов для рендеринга
		// Элементы могут быть: { type: 'tile' | 'mine' | 'ocean', data: tile/mine/null, x: number, y: number }
		const renderItems: Array<{ type: 'tile' | 'mine' | 'ocean', data: any, x: number, y: number }> = [];
		
		// Добавляем тайлы
		tiles.forEach(tile => {
			renderItems.push({ type: 'tile', data: tile, x: tile.x, y: tile.y });
		});
		
		// Добавляем шахты БЕЗ тайлов (для них нужно создать базовый тайл)
		minesWithoutTiles.forEach(mine => {
			renderItems.push({ type: 'mine', data: mine, x: mine.x, y: mine.y });
		});
		
		// Добавляем океанскую ГРАНИЦУ (5 слоёв) вокруг видимых тайлов
		let oceanTilesCount = 0;
		const OCEAN_LAYERS = 5; // Количество слоёв океана вокруг видимой зоны
		
		// Создаем Set для быстрой проверки занятых позиций
		const occupiedPositions = new Set<string>();
		tiles.forEach(t => occupiedPositions.add(`${t.x},${t.y}`));
		mines.forEach(m => occupiedPositions.add(`${m.x},${m.y}`));
		
		// Функция для поиска всех соседей гексагональной ячейки
		// Используем 6 направлений: вертикаль + горизонталь + избранные диагонали
		const getHexNeighbors = (x: number, y: number): Array<{x: number, y: number}> => {
			// 6 соседей (без "дальних" диагоналей по углам)
			return [
				{ x: x, y: y - 1 },      // верх
				{ x: x - 1, y: y - 1 },  // верх-лево  
				{ x: x - 1, y: y },      // лево
				{ x: x + 1, y: y },      // право
				{ x: x, y: y + 1 },      // низ
				{ x: x + 1, y: y + 1 },  // низ-право
			];
		};
		
		// Итеративно добавляем слои океана
		this.oceanTilePositions = []; // Сброс перед пересчётом
		let currentBoundary = new Set<string>(occupiedPositions);
		const allProcessedPositions = new Set<string>(occupiedPositions); // Все уже обработанные позиции (тайлы + все слои океана)
		
		for (let layer = 1; layer <= OCEAN_LAYERS; layer++) {
			const nextBoundary = new Set<string>();
			
			// Для каждой ячейки текущей границы ищем соседей
			currentBoundary.forEach(posKey => {
				const [x, y] = posKey.split(',').map(Number);
				const neighbors = getHexNeighbors(x, y);
				
				neighbors.forEach(neighbor => {
					const neighborKey = `${neighbor.x},${neighbor.y}`;
					
					// Если сосед не был обработан ранее (не тайл, не шахта, не океан из предыдущих слоёв)
					if (!allProcessedPositions.has(neighborKey)) {
						// Добавляем океанский тайл только один раз
						renderItems.push({ type: 'ocean', data: null, x: neighbor.x, y: neighbor.y });
						this.oceanTilePositions.push({ x: neighbor.x, y: neighbor.y });
						oceanTilesCount++;
						allProcessedPositions.add(neighborKey);
						nextBoundary.add(neighborKey);
					}
				});
			});
			
			currentBoundary = nextBoundary;
		}
		
		// console.log(`🌊 [PixiHexGrid] Added ${oceanTilesCount} ocean border tiles (${OCEAN_LAYERS} layers) around visible area`);
		
		// Сортируем ВСЁ для правильного z-ordering (построчно)
		// Сначала по Y (строки), потом по X (внутри строки)
		// Каждая следующая строка рисуется поверх предыдущей
		const sortedItems = renderItems.sort((a, b) => {
			if (a.y !== b.y) return a.y - b.y; // Сортировка по строкам
			return a.x - b.x; // Внутри строки - слева направо
		});
		
		// ===== VIEWPORT CULLING =====
		// ВАЖНО:
		// culling здесь ломает UX, потому что pan/zoom делает updateViewOnly
		// (без полного render/updateTileLayer), и "новые" тайлы не попадают в сцену
		// до следующего тяжёлого ререндера.
		// До внедрения стриминга/достройки тайлов по движению камеры
		// держим полный набор элементов в контейнере.
		const visibleItems = sortedItems;
		
		// ===== ПРЕДЗАГРУЗКА ТЕКСТУР =====
		// Загружаем текстуры для ВСЕХ элементов (полное устранение моргания)
		// console.log(`📦 [PixiHexGrid] Preloading textures for ALL ${sortedItems.length} items`);
		
		// Предзагружаем текстуры в фоновом режиме (не блокируем рендеринг)
		this.preloadTexturesInBackground(sortedItems, capitalTileIds);
		
		const finalItems = visibleItems;
		
		// console.log(`🎨 [PixiHexGrid] Rendering ${tiles.length} tiles + ${mines.length} mines + ${oceanTilesCount} ocean tiles in z-order (row by row)`);
		
		// Загружаем текстуры параллельно, но сохраняем порядок
		const loadPromises = finalItems.map(async (item, index) => {
			try {
				const screenPos = this.apiCoordsToScreen(item.x, item.y);
				const screenX = screenPos.x;
				const screenY = screenPos.y;
				
				if (item.type === 'tile') {
					// Обрабатываем обычный тайл
					const tile = item.data;
					// is_ocean может прийти с бэка не строго boolean (например 1/"true"), поэтому приводим к boolean.
					const isOceanTile = Boolean((tile as any)?.is_ocean);
					const isCapital = capitalTileIds.has(tile.id);
					
					// ===== FOG OF WAR: Проверка видимости =====
					// Клетки своей фракции всегда видимы.
					const isMyFactionTile = tile.faction_id && tile.faction_id === this.currentClientFactionId;
					// В fogShader режиме НЕ держим океан всегда видимым:
					// иначе в пробитии будет статичный ocean вместо анимированного fogOverlay.
					const isVisible = this.fogShaderEnabled
						? (Boolean(isMyFactionTile) || !this.visibleTileIds || this.visibleTileIds.has(tile.id))
						: (Boolean(isOceanTile) || Boolean(isMyFactionTile) || !this.visibleTileIds || this.visibleTileIds.has(tile.id));
					// if (!isVisible && index < 5) {
					// 	console.log(`🌫️ [DEBUG] Tile ${tile.id} is hidden by fog of war`);
					// }
					
					// DEBUG: Логируем загрузку столицы
					if (isCapital) {
						// console.log(`🏰 [PixiHexGrid] Loading CAPITAL texture for tile ${tile.id} at (${tile.x}, ${tile.y}), zone: ${tile.zone}, level: ${tile.level}`);
					}
					
				// Выбираем текстуру: туман войны, столица или обычный тайл
				let texture: PIXI.Texture;
				if (isOceanTile) {
					// В fog-режиме скрытый океан не рендерим, чтобы под erase был только анимированный фон.
					if (this.fogShaderEnabled && !isVisible) {
						return null;
					}
					// Океанские тайлы всегда отображаем как ocean.
					// Важно: НЕ fog.webp, чтобы не появлялся тёмный гекс-паттерн.
					texture = await this.textureLoader.loadOceanTexture();
				} else if (!isVisible) {
					if (this.fogShaderEnabled) {
						// При fog overlay: пропускаем скрытые тайлы — туман снизу покроет их
						return null;
					}
					// Старое поведение: fog.webp как текстура тайла
					texture = await this.textureLoader.loadFogTexture();
				} else if (isCapital) {
						// Для столицы используем capital texture с учетом level
						texture = await this.textureLoader.loadCapitalTexture(tile.zone, tile.level);
					} else {
						// Для обычных тайлов: level 1 = default_tiles, level > 1 = improoved_tiles
						texture = await this.textureLoader.loadTileTexture(tile.zone, tile.texture, tile.level);
					}
					
				// DEBUG: Проверяем текстуру столицы
				if (isCapital) {
					// console.log(`✅ [PixiHexGrid] Capital texture loaded successfully:`, {
					// 	tileId: tile.id,
					// 	zone: tile.zone,
					// 	level: tile.level,
					// 	textureSize: `${texture.width}x${texture.height}`,
					// 	position: { x: screenX, y: screenY }
					// });
				}
				
				// Создаем спрайт тайла
				const sprite = new PIXI.Sprite(texture);
				sprite.anchor.set(0.5, 0.5);
				sprite.position.set(screenX, screenY);

				// (Скрытые тайлы при fogShaderEnabled уже пропущены выше — return null)

				
				// DEBUG: Логируем тайлы в районе экранных координат (9200-9500, 6150-6270)
				if (screenX >= 9200 && screenX <= 9500 && screenY >= 6150 && screenY <= 6270) {
					// console.log(`🔍 [RENDER] Tile (${tile.x},${tile.y}) → Screen (${screenX.toFixed(0)}, ${screenY.toFixed(0)})`);
				}
					
				// Масштабируем до размера тайла
				// В моковом режиме используем меньший масштаб для создания отступов между тайлами
				const scaleMultiplier = MOCK_MODE ? 1.85 : 1.5;
				const scale = Math.max(this.tileWidth / texture.width, this.tileHeight / texture.height) * scaleMultiplier;
				sprite.scale.set(scale, scale);
					
					// Применить colorization для тайлов с faction_id (ТОЛЬКО для видимых тайлов!)
					const extraObjects: PIXI.Container[] = [];
					
				// ===== СТАРОЕ ОТОБРАЖЕНИЕ ФРАКЦИЙ (ЗАКОММЕНТИРОВАНО) =====
				// if (!isOceanTile && isVisible && tile.faction_id) {
				// 	const faction = factionById.get(tile.faction_id);
				// 	if (faction) {
				// 			const color = this.getFactionColor(faction);
				// 			
				// 			// 1. Создаем слой с тинтом (будет снизу и окрасит всё, включая края и верхушки)
				// 			const tintedSprite = new PIXI.Sprite(texture);
				// 			tintedSprite.anchor.set(0.5, 0.5);
				// 			tintedSprite.scale.set(scale, scale);
				// 			tintedSprite.position.set(screenX, screenY);
				// 			tintedSprite.tint = color;
				// 			
				// 			// 2. Основной спрайт (оригинал) будет сверху
				// 			sprite.position.set(screenX, screenY);
				// 			
				// 			// 3. Создаем маску, которая ПОКАЖЕТ оригинал только в центре
				// 			const mask = createInnerHexFillMask(this.tileWidth, this.tileHeight, 4);
				// 			mask.position.set(screenX, screenY);
				// 			sprite.mask = mask;
				// 			
				// 			// Сохраняем основной спрайт в кэш
				// 			this.tileSprites.set(tile.id, sprite);
				// 			
				// 			extraObjects.push(sprite, mask);
				// 			
				// 			// ВАЖНО: сначала добавляем тинтованный фон, потом оригинал с маской
				// 			return { 
				// 				sprite: tintedSprite, // Низ
				// 				item, 
				// 				index, 
				// 				isCapital, 
				// 				extraObjects: extraObjects // Верх + рамка атаки
				// 			};
				// 		}
				// 	}
					
					// Сохраняем основной спрайт в кэш
					this.tileSprites.set(tile.id, sprite);
					
					return { 
						sprite, 
						item, 
						index, 
						isCapital,
						extraObjects: extraObjects.length > 0 ? extraObjects : undefined
					};
					
					// ВАЖНО: Шахты теперь НЕ рисуются поверх тайлов!
					// Шахты теперь являются отдельными тайлами и рендерятся отдельно
					// Этот код больше не используется
					
					return { sprite, item, index, isCapital, mineSprite: null };
					
				} else if (item.type === 'mine') {
					// Обрабатываем шахту (теперь шахты - это отдельные тайлы, не накладываются поверх)
					const mine = item.data;
					
					// ===== FOG OF WAR: Проверка видимости =====
					// Шахты своей фракции всегда видимы (исправление бага с туманом войны)
					const isMyFactionMine = mine.faction_id && mine.faction_id === this.currentClientFactionId;
					const isVisible = isMyFactionMine || !this.visibleTileIds || this.visibleTileIds.has(mine.id);
					
				let mineTexture: PIXI.Texture;
				if (!isVisible) {
					if (this.fogShaderEnabled) {
						// При fog overlay: пропускаем скрытые шахты — туман снизу покроет их
						return null;
					}
					// ===== ТУМАН ВОЙНЫ: Текстура fog.webp (облака) для шахты =====
					mineTexture = await this.textureLoader.loadFogTexture();
				} else {
						// Загружаем текстуру шахты (с учетом зоны!)
						mineTexture = await this.textureLoader.loadMineTexture(mine.type, mine.zone);
					}
					
					const mineSprite = new PIXI.Sprite(mineTexture);
					mineSprite.anchor.set(0.5, 0.5);
					mineSprite.position.set(screenX, screenY);
					
				// Масштабируем до размера тайла
				const scaleMultiplier = MOCK_MODE ? 1.85 : 1.5;
				const scale = Math.max(this.tileWidth / mineTexture.width, this.tileHeight / mineTexture.height) * scaleMultiplier;
				mineSprite.scale.set(scale, scale);
				
				// ===== СТАРОЕ ОТОБРАЖЕНИЕ ФРАКЦИЙ ДЛЯ ШАХТ (ЗАКОММЕНТИРОВАНО) =====
				// Применить colorization к шахте, если она принадлежит фракции
				// const mineExtraObjects: PIXI.Container[] = [];
				// 
				// if (mine.faction_id) {
				// 	const faction = factionById.get(mine.faction_id);
				// 	if (faction) {
				// 		const color = this.getFactionColor(faction);
				// 		
				// 		// 1. Тинтованная шахта (низ)
				// 		const tintedMine = new PIXI.Sprite(mineTexture);
				// 		tintedMine.anchor.set(0.5, 0.5);
				// 		tintedMine.scale.set(scale, scale);
				// 		tintedMine.position.set(screenX, screenY);
				// 		tintedMine.tint = color;
				// 		
				// 		// 2. Оригинальная шахта (верх)
				// 		mineSprite.position.set(screenX, screenY);
				// 		
				// 		// 3. Маска центра
				// 		const mask = createInnerHexFillMask(this.tileWidth, this.tileHeight, 4);
				// 		mask.position.set(screenX, screenY);
				// 		mineSprite.mask = mask;
				// 		
				// 		mineExtraObjects.push(mineSprite, mask);
				// 		
				// 		return { 
				// 			sprite: tintedMine, 
				// 			item, 
				// 			index, 
				// 			isCapital: false, 
				// 			extraObjects: mineExtraObjects 
				// 		};
				// 	}
				// }
					
				return { 
					sprite: mineSprite, 
					item, 
					index, 
					isCapital: false,
					extraObjects: undefined // Было: mineExtraObjects.length > 0 ? mineExtraObjects : undefined
				};
		} else {
		// item.type === 'ocean' — это НЕ океан с сервера, а наш "моковый" слой вокруг карты.
		// Это слой для старого fog.webp-режима, а не реальный океан.
		// В режиме анимированного overlay НЕ рисуем его, иначе fog-зона превращается в "синий океан".
		if (this.fogShaderEnabled) {
			return null;
		}
		const fogTexture = await this.textureLoader.loadFogTexture();
			const fogSprite = new PIXI.Sprite(fogTexture);
			fogSprite.anchor.set(0.5, 0.5);
			
			// Небольшое смещение вниз для лучшего совмещения с тайлами/обводками
			const yOffset = 6.5;
			fogSprite.position.set(screenX, screenY + yOffset);
			
			// Масштабируем до размера тайла (чуть больше, чтобы не было зазоров)
			const scaleMultiplier = MOCK_MODE ? 1.95 : 1.6;
			const scale = Math.max(this.tileWidth / fogTexture.width, this.tileHeight / fogTexture.height) * scaleMultiplier;
			fogSprite.scale.set(scale, scale);
			// В режиме overlay-шейдера этот слой остаётся статичным: анимация идёт одним спрайтом сверху.
			
			return { sprite: fogSprite, item, index, isCapital: false, mineSprite: null };
			}
			} catch (error) {
				console.warn(`Failed to load texture:`, error, item);
				// Fallback: создаем цветной прямоугольник
				const fallback = this.createFallbackTile(
					{ zone: item.data.zone || 'NORTH' } as any,
					item.x,
					item.y
				);
				return { sprite: fallback, item, index, isCapital: false, mineSprite: null };
			}
		});
		
		// Ждем загрузки всех текстур
		const loadedSprites = await Promise.all(loadPromises);
		
	// Добавляем спрайты в контейнер в правильном порядке (по индексу)
	// Это гарантирует что каждая следующая строка рисуется поверх предыдущей
	loadedSprites
		.filter(Boolean) // Убираем null (скрытые/океанские при fog overlay)
		.forEach(({ sprite, item, isCapital, extraObjects }: any) => {
				if (sprite) {
					this.tilesContainer.addChild(sprite);
					
					// Если есть дополнительные объекты (цветная рамка фракции), 
					// добавляем их сразу после основного спрайта для сохранения z-order
					if (extraObjects) {
						extraObjects.forEach((obj: PIXI.Container) => {
							this.tilesContainer.addChild(obj);
						});
					}
					
					// Для тайлов сохраняем в map
					if (item.type === 'tile') {
						this.tileSprites.set(item.data.id, sprite);
					}
				}
				
				void isCapital;
				void item;
			});
		
	// Рисуем границы допустимой области видимости (для расчёта bounds, но не отображаем)
	this.drawViewportBounds(renderItems);
	
	// Принудительно вызываем перерисовку после добавления всех спрайтов
	if (this.renderCallback) {
		this.renderCallback();
	}
		
		// DEBUG: Логируем тайлы в районе (85-92, 80-86) для отладки кликов
	const debugTiles = tiles.filter(t => 
		t.x >= 85 && t.x <= 92 && t.y >= 80 && t.y <= 86
	);
	if (debugTiles.length > 0) {
		// console.log(`🔍 [DEBUG] Tiles in area (85-92, 80-86):`, 
		// 	debugTiles.map(t => `(${t.x},${t.y})`).join(', '));
	} else {
		// console.log(`⚠️ [DEBUG] NO tiles found in area (85-92, 80-86)`);
	}
		} catch (error) {
			console.error('❌ [DEBUG] Error in updateTileLayer:', error);
			throw error;
		}
	}

	/**
	 * Обновить слой границ фракций (единая линия по контуру)
	 * ПОДХОД: строим один контур на фракцию из внешних сегментов
	 */
	private updateFactionBordersLayer(tiles: ApiTile[], mines: ApiMine[], factions: any[]): void {
		// Очищаем старые границы
		const oldBorders = this.factionBordersContainer.removeChildren();
		oldBorders.forEach(child => child.destroy());
		
		// Создаем карту фракций для быстрого доступа
		const factionById = new Map<string, any>();
		factions.forEach(f => factionById.set(f.id, f));
		
		// Группируем тайлы и шахты по фракциям
		const itemsByFaction = new Map<string, Array<{ x: number; y: number; borders?: Array<HexSide> }>>();
		
		// Добавляем тайлы
		tiles.forEach(tile => {
			if (tile.faction_id && tile.borders && tile.borders.length > 0) {
				if (!itemsByFaction.has(tile.faction_id)) {
					itemsByFaction.set(tile.faction_id, []);
				}
				itemsByFaction.get(tile.faction_id)!.push({
					x: tile.x,
					y: tile.y,
					borders: tile.borders
				});
			}
		});
		
		// Добавляем шахты
		mines.forEach(mine => {
			if (mine.faction_id && mine.borders && mine.borders.length > 0) {
				if (!itemsByFaction.has(mine.faction_id)) {
					itemsByFaction.set(mine.faction_id, []);
				}
				itemsByFaction.get(mine.faction_id)!.push({
					x: mine.x,
					y: mine.y,
					borders: mine.borders
				});
			}
		});
		
		console.log(`🔍 [BORDERS] Factions with borders: ${itemsByFaction.size}`);
		
		// Создаем единый контур для каждой фракции
		// ВАЖНО: Сначала рисуем чужие фракции, потом свою (чтобы своя была поверх)
		let contoursCreated = 0;
		const myFactionId = this.currentClientFactionId;
		
		// 1. Сначала рисуем все фракции КРОМЕ своей
		itemsByFaction.forEach((items, factionId) => {
			if (factionId === myFactionId) return; // Пропускаем свою фракцию
			
			const faction = factionById.get(factionId);
			if (!faction) return;
			
			const factionColor = this.getFactionColor(faction);
			
			console.log(`🎨 [BORDERS] Creating contour for faction ${faction.name || factionId}: ${items.length} items`);
			
			// Создаем функцию получения центра тайла
			const getTileCenter = (hexX: number, hexY: number) => {
				return this.apiCoordsToScreen(hexX, hexY);
			};
			
			// Создаем единую линию контура
			const contourGraphics = createFactionContourBorder(
				items,
				getTileCenter,
				this.tileWidth,
				this.tileHeight,
				factionColor,
				5,    // Толщина линии
				0.9   // Прозрачность
			);
			
			if (contourGraphics) {
				this.factionBordersContainer.addChild(contourGraphics);
				contoursCreated++;
			}
		});
		
		// 2. Теперь рисуем СВОЮ фракцию (она будет поверх остальных)
		if (myFactionId && itemsByFaction.has(myFactionId)) {
			const items = itemsByFaction.get(myFactionId)!;
			const faction = factionById.get(myFactionId);
			if (faction) {
				const factionColor = this.getFactionColor(faction);
				
				console.log(`🎨 [BORDERS] Creating contour for MY faction ${faction.name || myFactionId}: ${items.length} items (ON TOP)`);
				
				const getTileCenter = (hexX: number, hexY: number) => {
					return this.apiCoordsToScreen(hexX, hexY);
				};
				
				const contourGraphics = createFactionContourBorder(
					items,
					getTileCenter,
					this.tileWidth,
					this.tileHeight,
					factionColor,
					5,    // Толщина линии
					0.9   // Прозрачность
				);
				
				if (contourGraphics) {
					this.factionBordersContainer.addChild(contourGraphics);
					contoursCreated++;
				}
			}
		}
		
		console.log(`🎨 [PixiHexGrid] Created ${contoursCreated} faction contours for ${itemsByFaction.size} factions`);
		
		// DEBUG: Добавляем текстовые метки для отладки borders
		// this.updateBordersDebugLabels(tiles, mines); // ЗАКОММЕНТИРОВАНО - отладка границ
		
		// Принудительно вызываем перерисовку
		if (this.renderCallback) {
			this.renderCallback();
		}
	}

	/**
	 * DEBUG: Отрисовать текстовые метки с массивом borders для каждого тайла/шахты
	 * + стрелки показывающие направление сторон гексагона
	 */
	private updateBordersDebugLabels(tiles: ApiTile[], mines: ApiMine[]): void {
		// Очищаем старые метки
		const oldLabels = this.bordersDebugContainer.removeChildren();
		oldLabels.forEach(child => child.destroy());
		
		let labelsCreated = 0;
		
		// Добавляем метки для тайлов
		tiles.forEach(tile => {
			if (!tile.borders || tile.borders.length === 0) return;
			
			const screenPos = this.apiCoordsToScreen(tile.x, tile.y);
			
			// Создаем текст с массивом borders
			const bordersText = tile.borders.join(',');
			
			const text = new PIXI.Text({
				text: bordersText,
				style: {
					fontFamily: 'Arial',
					fontSize: 12,
					fill: 0xFFFFFF,
					stroke: { color: 0x000000, width: 3 },
					align: 'center',
					fontWeight: 'bold'
				}
			});
			
			text.anchor.set(0.5, 0.5);
			text.position.set(screenPos.x, screenPos.y);
			
			this.bordersDebugContainer.addChild(text);
			
			// Добавляем стрелки для каждой стороны чтобы проверить направления
			tile.borders.forEach(side => {
				const arrow = this.createSideArrow(side);
				arrow.position.set(screenPos.x, screenPos.y);
				this.bordersDebugContainer.addChild(arrow);
			});
			
			labelsCreated++;
		});
		
		// Добавляем метки для шахт
		mines.forEach(mine => {
			if (!mine.borders || mine.borders.length === 0) return;
			
			const screenPos = this.apiCoordsToScreen(mine.x, mine.y);
			
			// Создаем текст с массивом borders
			const bordersText = mine.borders.join(',');
			
			const text = new PIXI.Text({
				text: bordersText,
				style: {
					fontFamily: 'Arial',
					fontSize: 12,
					fill: 0xFFFF00, // Желтый для шахт
					stroke: { color: 0x000000, width: 3 },
					align: 'center',
					fontWeight: 'bold'
				}
			});
			
			text.anchor.set(0.5, 0.5);
			text.position.set(screenPos.x, screenPos.y);
			
			this.bordersDebugContainer.addChild(text);
			labelsCreated++;
		});
		
		console.log(`🔍 [DEBUG] Created ${labelsCreated} border debug labels`);
	}
	
	/**
	 * DEBUG: Создать стрелку показывающую направление стороны
	 */
	private createSideArrow(side: HexSide): PIXI.Graphics {
		const graphics = new PIXI.Graphics();
		
		// Смещение стрелки от центра (чтобы показать направление)
		const offsetDistance = 25;
		let offsetX = 0;
		let offsetY = 0;
		let rotation = 0;
		
		// Определяем направление для каждой стороны
		switch (side) {
			case 'N':
				offsetY = -offsetDistance;
				rotation = -Math.PI / 2; // Вверх
				break;
			case 'NW':
				offsetX = -offsetDistance * 0.7;
				offsetY = -offsetDistance * 0.7;
				rotation = -Math.PI * 3 / 4; // Верх-лево
				break;
			case 'W':
				offsetX = -offsetDistance;
				rotation = Math.PI; // Влево
				break;
			case 'S':
				offsetY = offsetDistance;
				rotation = Math.PI / 2; // Вниз
				break;
			case 'SE':
				offsetX = offsetDistance * 0.7;
				offsetY = offsetDistance * 0.7;
				rotation = Math.PI / 4; // Низ-право
				break;
			case 'E':
				offsetX = offsetDistance;
				rotation = 0; // Вправо
				break;
		}
		
		// Рисуем маленькую стрелку
		graphics.moveTo(offsetX - 5, offsetY);
		graphics.lineTo(offsetX + 5, offsetY);
		graphics.lineTo(offsetX + 3, offsetY - 3);
		graphics.moveTo(offsetX + 5, offsetY);
		graphics.lineTo(offsetX + 3, offsetY + 3);
		
		graphics.stroke({
			width: 2,
			color: 0xFF0000, // Красная стрелка
			cap: 'round',
			join: 'round'
		});
		
		return graphics;
	}

	/**
	 * Обновление времени для GPU-шейдеров (вызывается из WebGLRenderer.ticker).
	 */
	updateShaderTime(timeSeconds: number): boolean {
		if (!this.fogShaderEnabled) {
			return false;
		}
		let updated = false;
		if (this.fogContainer.visible && this.fogClickRipples.length > 0) {
			this.renderFogClickRipplesAtTime(timeSeconds);
			updated = true;
		}

		return updated;
	}

	private async updateFogOverlay(_tiles: ApiTile[], _mines: ApiMine[], _clientFactionId: string | null): Promise<void> {
		// Скрываем слой полностью, если выключено
		if (!this.fogShaderEnabled) {
			this.fogContainer.visible = false;
			this.fogContainer.filters = [];
			this.fogEdgeContainer.visible = false;
			this.fogEdgeContainer.filters = [];
			this.fogEdgeContainer.blendMode = 'normal';
			this.worldContainer.mask = null;
			this.fogMaskDirty = false;
			this.fogMaskGeometryDirty = true;
			this.fogMaskVisibleCellsWorld = [];
			this.fogMaskBoundaryChainsWorld = [];
			const oldEdge = this.fogEdgeContainer.removeChildren();
			oldEdge.forEach(child => child.destroy());
			this.fogEdgeLayerGraphics = [];
			this.fogEdgeCells = [];
			this.fogClickRipples = [];
			const oldRipples = this.fogRippleContainer.removeChildren();
			oldRipples.forEach((child) => child.destroy());
			if (this.fogOverlay) {
				this.fogOverlay.visible = false;
				this.fogOverlay.filters = [];
			}
			if (this.fogMaskSprite) {
				this.fogMaskSprite.visible = false;
			}
			if (this.fogMaskDebugSprite) {
				this.fogMaskDebugSprite.visible = false;
			}
			return;
		}

		// DOM background mode: тумановой фон рисуется только CSS-подложкой,
		// а WebGL держит только маску видимой области карты.
		this.fogContainer.visible = !this.useDomFogBackground;
		this.fogEdgeContainer.visible = false;

		if (this.useDomFogBackground) {
			if (this.fogOverlay) {
				this.fogOverlay.visible = false;
				this.fogOverlay.filters = [];
			}
			const oldRipples = this.fogRippleContainer.removeChildren();
			oldRipples.forEach((child) => child.destroy());
			this.fogClickRipples = [];
		}

		this.syncFogToViewport();
		this.fogMaskDirty = true;
		this.fogMaskGeometryDirty = true;
		this.rebuildFogAlphaMask(_tiles, _mines, _clientFactionId);
	}

	private ensureFogMaskResources(): void {
		const fullW = Math.max(1, Math.ceil(this.canvasWidth));
		const fullH = Math.max(1, Math.ceil(this.canvasHeight));
		const width = Math.max(1, Math.ceil(fullW * PixiHexGrid.FOG_MASK_RESOLUTION));
		const height = Math.max(1, Math.ceil(fullH * PixiHexGrid.FOG_MASK_RESOLUTION));
		const needsNewCanvas =
			!this.fogMaskCanvas ||
			this.fogMaskCanvas.width !== width ||
			this.fogMaskCanvas.height !== height;

		if (needsNewCanvas) {
			this.fogMaskTexture?.destroy(true);
			this.fogMaskTexture = null;
			this.fogMaskCanvas = document.createElement('canvas');
			this.fogMaskCanvas.width = width;
			this.fogMaskCanvas.height = height;
			this.fogMaskTexture = PIXI.Texture.from(this.fogMaskCanvas);
			if (this.fogMaskSprite) {
				this.fogMaskSprite.texture = this.fogMaskTexture;
				this.fogMaskSprite.width = fullW;
				this.fogMaskSprite.height = fullH;
			}
			if (this.fogMaskDebugSprite) {
				this.fogMaskDebugSprite.texture = this.fogMaskTexture;
				this.fogMaskDebugSprite.width = fullW;
				this.fogMaskDebugSprite.height = fullH;
			}
		}

		if (!this.fogMaskBoundaryBlurFilter) {
			this.fogMaskBoundaryBlurFilter = new PIXI.BlurFilter({
				strength: 2.5,
				quality: 2,
			});
		}
		if (!this.fogMaskBlurFilter) {
			this.fogMaskBlurFilter = new PIXI.BlurFilter({
				strength: this.isLikelyMobileDevice() ? 8 : 12,
				quality: this.isLikelyMobileDevice() ? 2 : 3,
			});
		}
		if (!this.fogMaskSprite && this.fogMaskTexture) {
			this.fogMaskSprite = new PIXI.Sprite(this.fogMaskTexture);
			this.fogMaskSprite.position.set(0, 0);
			this.fogMaskSprite.width = fullW;
			this.fogMaskSprite.height = fullH;
			this.fogMaskSprite.visible = true;
			this.fogMaskSprite.alpha = 1;
			this.fogMaskSprite.tint = 0xffffff;
		}
		if (!this.fogMaskDebugSprite && this.fogMaskTexture) {
			this.fogMaskDebugSprite = new PIXI.Sprite(this.fogMaskTexture);
			this.fogMaskDebugSprite.position.set(0, 0);
			this.fogMaskDebugSprite.visible = PixiHexGrid.DEBUG_SHOW_FOG_MASK;
			this.fogMaskDebugSprite.tint = 0xff0000;
			this.fogMaskDebugSprite.alpha = 0.45;
			this.fogMaskDebugSprite.blendMode = 'normal';
		}
		if (this.fogMaskSprite && !this.fogMaskSprite.parent) {
			this.stage.addChildAt(this.fogMaskSprite, 0);
		} else if (this.fogMaskSprite && this.fogMaskSprite.parent === this.stage) {
			this.stage.setChildIndex(this.fogMaskSprite, 0);
		}
		if (this.fogMaskDebugSprite && !this.fogMaskDebugSprite.parent) {
			this.stage.addChild(this.fogMaskDebugSprite);
		}
	}

	private rebuildFogAlphaMask(tiles: ApiTile[], mines: ApiMine[], clientFactionId: string | null): void {
		if (!this.fogShaderEnabled) {
			this.worldContainer.mask = null;
			this.fogMaskDirty = false;
			return;
		}
		this.ensureFogMaskResources();
		if (!this.fogMaskTexture || !this.fogMaskSprite || !this.fogMaskCanvas) {
			return;
		}

		if (this.fogMaskGeometryDirty) {
			this.recomputeFogMaskGeometry(tiles, mines, clientFactionId);
		}

		if (this.fogMaskVisibleCellsWorld.length === 0) {
			this.worldContainer.mask = null;
			if (this.fogMaskDebugSprite) {
				this.fogMaskDebugSprite.visible = false;
			}
			this.fogMaskDirty = false;
			return;
		}

		// Рисуем маску через Canvas 2D — обходим утечку Pixi v8 в Graphics pipeline
		const ctx = this.fogMaskCanvas.getContext('2d', { alpha: true, willReadFrequently: false });
		if (!ctx) return;

		ctx.clearRect(0, 0, this.fogMaskCanvas.width, this.fogMaskCanvas.height);

		const zoomScale = Math.max(0.0001, this.viewScale);
		const innerScale = zoomScale * 1.1;
		const scale = PixiHexGrid.FOG_MASK_RESOLUTION;

		// База маски: видимые гексы белым
		ctx.fillStyle = 'rgba(255,255,255,1)';
		ctx.beginPath();
		for (const cell of this.fogMaskVisibleCellsWorld) {
			const world = this.apiCoordsToScreen(cell.x, cell.y);
			const screenX = (world.x * this.viewScale - this.viewX) * scale;
			const screenY = (world.y * this.viewScale - this.viewY) * scale;
			this.appendHexPathToCanvas(ctx, screenX, screenY, -1.2, innerScale * scale);
		}
		ctx.fill();

		// Граница: erase через destination-out
		const boundaryChains = this.fogMaskBoundaryChainsWorld;
		const eraseWidthPx = PixiHexGrid.FOG_BOUNDARY_ERASE_WIDTH * zoomScale * scale;
		const gradientSteps = 12;
		const outwardMaxOffsetPx = PixiHexGrid.FOG_BOUNDARY_OUTWARD_EXTENT * zoomScale * scale;
		const centerNoisePxFull = PixiHexGrid.FOG_BOUNDARY_NOISE * zoomScale;

		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		ctx.globalCompositeOperation = 'destination-out';

		for (let step = 0; step < gradientSteps; step += 1) {
			const t = gradientSteps <= 1 ? 1 : step / (gradientSteps - 1);
			const offsetPx = outwardMaxOffsetPx * t;
			const eraseAlpha = 0.06 + 0.18 * t;
			ctx.strokeStyle = `rgba(255,255,255,${eraseAlpha})`;
			ctx.lineWidth = eraseWidthPx;

			for (const chain of boundaryChains) {
				if (chain.length < 2) continue;
				ctx.beginPath();
				chain.forEach((cell, idx) => {
					// Точка на краю гекса (ребро visible↔fog), а не в центре — создаёт границу по краю
					const cellWorld = this.apiCoordsToScreen(cell.x, cell.y);
					let baseWorldX = cellWorld.x;
					let baseWorldY = cellWorld.y;
					if (cell.fogNeighborX != null && cell.fogNeighborY != null) {
						const fogWorld = this.apiCoordsToScreen(cell.fogNeighborX, cell.fogNeighborY);
						baseWorldX = (cellWorld.x + fogWorld.x) / 2;
						baseWorldY = (cellWorld.y + fogWorld.y) / 2;
					}
					const baseX = (baseWorldX * this.viewScale - this.viewX + cell.noiseOffsetX * centerNoisePxFull) * scale;
					const baseY = (baseWorldY * this.viewScale - this.viewY + cell.noiseOffsetY * centerNoisePxFull) * scale;
					const sx = baseX + cell.outwardX * offsetPx;
					const sy = baseY + cell.outwardY * offsetPx;
					if (idx === 0) ctx.moveTo(sx, sy);
					else ctx.lineTo(sx, sy);
				});
				const first = chain[0];
				const last = chain[chain.length - 1];
				if (this.areHexCellsNeighbors(first, last)) {
					const firstCellWorld = this.apiCoordsToScreen(first.x, first.y);
					let baseWorldX0 = firstCellWorld.x;
					let baseWorldY0 = firstCellWorld.y;
					if (first.fogNeighborX != null && first.fogNeighborY != null) {
						const fogWorld = this.apiCoordsToScreen(first.fogNeighborX, first.fogNeighborY);
						baseWorldX0 = (firstCellWorld.x + fogWorld.x) / 2;
						baseWorldY0 = (firstCellWorld.y + fogWorld.y) / 2;
					}
					const baseX0 = (baseWorldX0 * this.viewScale - this.viewX + first.noiseOffsetX * centerNoisePxFull) * scale;
					const baseY0 = (baseWorldY0 * this.viewScale - this.viewY + first.noiseOffsetY * centerNoisePxFull) * scale;
					ctx.lineTo(baseX0 + first.outwardX * offsetPx, baseY0 + first.outwardY * offsetPx);
				}
				ctx.stroke();
			}
		}
		ctx.globalCompositeOperation = 'source-over';

		// Уведомляем Pixi об обновлении canvas
		(this.fogMaskTexture as any).source?.update?.();

		if (this.fogMaskDebugSprite) {
			this.fogMaskDebugSprite.visible = PixiHexGrid.DEBUG_SHOW_FOG_MASK;
		}
		this.fogMaskSprite.visible = true;
		this.worldContainer.mask = this.fogMaskSprite;
		this.fogMaskDirty = false;
	}

	/** Та же геометрия что appendHexPath, но для Canvas 2D */
	private appendHexPathToCanvas(
		ctx: CanvasRenderingContext2D,
		centerXWorld: number,
		centerYWorld: number,
		inset: number,
		geometryScale: number = 1
	): void {
		const svgWidth = 62;
		const svgHeight = 42;
		const centerX = 31;
		const centerY = 21;
		const manualOffsetX = 0;
		const manualOffsetY = 4;
		const hexPoints = [
			{ x: 40.076, y: 1.40635 },
			{ x: 10.1693, y: 6.71555 },
			{ x: 2.12401, y: 26.7077 },
			{ x: 22.1833, y: 40.1804 },
			{ x: 52.09, y: 34.8712 },
			{ x: 60.1354, y: 14.879 },
		];
		hexPoints.forEach((p, i) => {
			const xLocal = (p.x - centerX + manualOffsetX) * (this.tileWidth / svgWidth) * 1.5 * geometryScale;
			const yLocal = (p.y - centerY + manualOffsetY) * (this.tileHeight / svgHeight) * 1.5 * geometryScale;
			const dirX = (p.x - centerX) / 31.0;
			const dirY = (p.y - centerY) / 21.0;
			const finalX = centerXWorld + xLocal - dirX * inset * geometryScale;
			const finalY = centerYWorld + yLocal - dirY * inset * geometryScale;
			if (i === 0) ctx.moveTo(finalX, finalY);
			else ctx.lineTo(finalX, finalY);
		});
		ctx.closePath();
	}

	private recomputeFogMaskGeometry(tiles: ApiTile[], mines: ApiMine[], clientFactionId: string | null): void {
		const visibleKeys = new Set<string>();
		for (const tile of tiles) {
			if (this.isTileVisibleForFog(tile, clientFactionId)) {
				visibleKeys.add(`${tile.x},${tile.y}`);
			}
		}
		for (const mine of mines) {
			if (this.isMineVisibleForFog(mine, clientFactionId)) {
				visibleKeys.add(`${mine.x},${mine.y}`);
			}
		}

		if (visibleKeys.size === 0) {
			this.fogMaskVisibleCellsWorld = [];
			this.fogMaskBoundaryChainsWorld = [];
			this.fogMaskGeometryDirty = false;
			return;
		}

		const visibleCells: Array<{ x: number; y: number; boundary: boolean }> = [];
		const boundaryOutwardByKey = new Map<string, { x: number; y: number }>();
		for (const key of visibleKeys) {
			const [xRaw, yRaw] = key.split(',');
			const x = Number(xRaw);
			const y = Number(yRaw);
			let missingNeighbors = 0;
			let outwardX = 0;
			let outwardY = 0;
			for (const n of this.getHexNeighbors(x, y)) {
				if (!visibleKeys.has(`${n.x},${n.y}`)) {
					missingNeighbors += 1;
					const currentWorld = this.apiCoordsToScreen(x, y);
					const missingWorld = this.apiCoordsToScreen(n.x, n.y);
					const dx = missingWorld.x - currentWorld.x;
					const dy = missingWorld.y - currentWorld.y;
					const len = Math.hypot(dx, dy) || 1;
					outwardX += dx / len;
					outwardY += dy / len;
				}
			}
			const boundary = missingNeighbors >= 1;
			visibleCells.push({ x, y, boundary });
			if (boundary) {
				const outLen = Math.hypot(outwardX, outwardY) || 1;
				boundaryOutwardByKey.set(key, { x: outwardX / outLen, y: outwardY / outLen });
			}
		}

		this.fogMaskVisibleCellsWorld = visibleCells.map((c) => ({ x: c.x, y: c.y }));
		const boundaryCells = visibleCells.filter((c) => c.boundary).map((c) => ({ x: c.x, y: c.y }));
		const boundaryChains = this.buildBoundaryChains(boundaryCells);
		this.fogMaskBoundaryChainsWorld = boundaryChains.map((chain) =>
			chain.map((cell) => {
				const outward = boundaryOutwardByKey.get(`${cell.x},${cell.y}`) || { x: 0, y: 0 };
				// Найти туманного соседа, наиболее совпадающего с outward — ребро между visible и fog
				const fogNeighbors = this.getHexNeighbors(cell.x, cell.y).filter(
					(n) => !visibleKeys.has(`${n.x},${n.y}`)
				);
				let bestFog: { x: number; y: number } | undefined;
				if (fogNeighbors.length > 0 && (outward.x !== 0 || outward.y !== 0)) {
					const cellWorld = this.apiCoordsToScreen(cell.x, cell.y);
					let bestDot = -Infinity;
					for (const n of fogNeighbors) {
						const nWorld = this.apiCoordsToScreen(n.x, n.y);
						const dx = nWorld.x - cellWorld.x;
						const dy = nWorld.y - cellWorld.y;
						const len = Math.hypot(dx, dy) || 1;
						const dot = (dx / len) * outward.x + (dy / len) * outward.y;
						if (dot > bestDot) {
							bestDot = dot;
							bestFog = n;
						}
					}
				}
				const toothRoll = this.edgeNoiseHash(cell.x * 31, cell.y * 29, 307);
				const toothScale = 0.55 + this.edgeNoiseHash(cell.x * 37, cell.y * 41, 331) * 0.7;
				// Шум [0,1] только внутрь (к центру): не заходит в туман при -1
				const noiseMag = this.edgeNoiseHash(cell.x * 43, cell.y * 47, 401);
				const noiseOffsetX = -outward.x * noiseMag;
				const noiseOffsetY = -outward.y * noiseMag;
				return {
					x: cell.x,
					y: cell.y,
					fogNeighborX: bestFog?.x,
					fogNeighborY: bestFog?.y,
					outwardX: outward.x,
					outwardY: outward.y,
					toothRoll,
					toothScale,
					noiseOffsetX,
					noiseOffsetY,
				};
			})
		);
		this.fogMaskGeometryDirty = false;
	}

	private isTileVisibleForFog(tile: ApiTile, clientFactionId: string | null): boolean {
		const isOceanTile = Boolean((tile as any)?.is_ocean);
		const isMyFactionTile = Boolean(tile.faction_id && tile.faction_id === clientFactionId);
		if (this.fogShaderEnabled) {
			return isMyFactionTile || !this.visibleTileIds || this.visibleTileIds.has(tile.id);
		}
		return isOceanTile || isMyFactionTile || !this.visibleTileIds || this.visibleTileIds.has(tile.id);
	}

	private isMineVisibleForFog(mine: ApiMine, clientFactionId: string | null): boolean {
		const isMyFactionMine = Boolean(mine.faction_id && mine.faction_id === clientFactionId);
		return isMyFactionMine || !this.visibleTileIds || this.visibleTileIds.has(mine.id);
	}

	isFogAtScreenPosition(screenX: number, screenY: number): boolean {
		if (!this.fogShaderEnabled) {
			return false;
		}
		const tileCoords = this.getTileAtScreenPosition(screenX, screenY);
		if (!tileCoords) {
			return true;
		}
		const { x, y } = tileCoords;
		const tile = this.currentTiles.find((t) => t.x === x && t.y === y);
		if (tile) {
			return !this.isTileVisibleForFog(tile, this.currentClientFactionId ?? null);
		}
		const mine = this.currentMines.find((m) => m.x === x && m.y === y) as ApiMine | undefined;
		if (mine) {
			return !this.isMineVisibleForFog(mine, this.currentClientFactionId ?? null);
		}
		// Клетка отсутствует в текущем срезе данных: считаем ее областью тумана.
		return true;
	}

	triggerFogClickRipple(screenX: number, screenY: number): void {
		if (!this.isFogAtScreenPosition(screenX, screenY)) {
			return;
		}
		const worldX = (screenX + this.viewX) / this.viewScale;
		const worldY = (screenY + this.viewY) / this.viewScale;
		const rippleGraphics = new PIXI.Graphics();
		this.fogRippleContainer.addChild(rippleGraphics);
		const lifeSeconds = 1.45;
		const mobileBoost = this.isLikelyMobileDevice() ? 1.45 : 1.0;
		const maxRadius = Math.max(
			92 * mobileBoost,
			Math.min(this.canvasWidth, this.canvasHeight) * 0.22 * mobileBoost
		);
		this.fogClickRipples.push({
			screenX,
			screenY,
			worldX,
			worldY,
			startTimeSeconds: performance.now() / 1000,
			durationSeconds: lifeSeconds,
			maxRadius,
			seed: Math.random() * Math.PI * 2,
			driftAngle: Math.random() * Math.PI * 2,
			graphics: rippleGraphics,
		});
		// Ограничиваем хвост анимаций, чтобы не копить объекты при частых кликах.
		if (this.fogClickRipples.length > 18) {
			const stale = this.fogClickRipples.splice(0, this.fogClickRipples.length - 18);
			stale.forEach((r) => r.graphics.destroy());
		}
	}

	private renderFogClickRipplesAtTime(timeSeconds: number): void {
		const alive: typeof this.fogClickRipples = [];
		for (const ripple of this.fogClickRipples) {
			const age = timeSeconds - ripple.startTimeSeconds;
			const progress = age / ripple.durationSeconds;
			if (progress >= 1) {
				ripple.graphics.destroy();
				continue;
			}
			const t = Math.min(1, Math.max(0, progress));
			const growth = 1 - Math.pow(1 - t, 1.35);
			const fade = Math.pow(1 - t, 1.6);
			const baseRadius = ripple.maxRadius * (0.2 + growth * 0.8);
			const mobileSizeBoost = this.isLikelyMobileDevice() ? 1.2 : 1.0;
			const boostedBaseRadius = baseRadius * mobileSizeBoost;
			const isoFlatten = 0.58;
			// Небольшой поворот совпадает с направлением "строк" изометрической карты.
			const isoRotation = -0.16;
			// Центр риппла привязан к world-координатам, чтобы при pan/zoom анимация двигалась вместе с картой.
			const anchorScreenX = ripple.worldX * this.viewScale - this.viewX;
			const anchorScreenY = ripple.worldY * this.viewScale - this.viewY;
			// Небольшой дрейф центра создаёт ощущение "шелеста" тумана, а не идеального круга.
			const driftDistance = ripple.maxRadius * 0.06 * Math.sin(t * Math.PI);
			const centerX = anchorScreenX + Math.cos(ripple.driftAngle) * driftDistance;
			const centerY = anchorScreenY + Math.sin(ripple.driftAngle) * driftDistance;
			ripple.graphics.clear();

			// Мягкое "ядро" облака.
			const coreAlpha = 0.11 * fade;
			const coreRadiusX = boostedBaseRadius * 0.48;
			const coreRadiusY = coreRadiusX * isoFlatten;
			ripple.graphics.beginPath();
			this.appendEllipsePath(
				ripple.graphics,
				centerX,
				centerY,
				coreRadiusX,
				coreRadiusY,
				isoRotation
			);
			ripple.graphics.fill({ color: 0xffffff, alpha: coreAlpha });

			// Три размытых изометрических кольца с небольшой турбулентностью.
			for (let i = 0; i < 3; i++) {
				const phase = ripple.seed + i * 1.9;
				const flutter =
					Math.sin(timeSeconds * (2.0 + i * 0.45) + phase) * 0.06 +
					Math.sin(timeSeconds * (3.3 + i * 0.3) + phase * 1.7) * 0.03;
				const ringRadiusX = boostedBaseRadius * (0.58 + i * 0.25 + flutter);
				const ringRadiusY = ringRadiusX * (isoFlatten + Math.sin(phase + timeSeconds * 0.7) * 0.015);
				const ringWidth = Math.max(2, boostedBaseRadius * (0.09 - i * 0.017));
				const ringAlpha = Math.max(0, (0.22 - i * 0.05) * fade);
				ripple.graphics.beginPath();
				this.appendEllipsePath(
					ripple.graphics,
					centerX,
					centerY,
					ringRadiusX,
					ringRadiusY,
					isoRotation + Math.sin(phase + timeSeconds * 0.6) * 0.03
				);
				ripple.graphics.stroke({
					width: ringWidth,
					color: 0xffffff,
					alpha: ringAlpha,
				});
			}
			alive.push(ripple);
		}
		this.fogClickRipples = alive;
	}

	private async updateFogEdgeLayer(tiles: ApiTile[], mines: ApiMine[], clientFactionId: string | null): Promise<void> {
		const RAMP_STEPS = 8;
		if (this.fogEdgeLayerGraphics.length !== RAMP_STEPS) {
			const old = this.fogEdgeContainer.removeChildren();
			old.forEach(child => child.destroy());
			this.fogEdgeLayerGraphics = [];
			for (let i = 0; i < RAMP_STEPS; i++) {
				const g = new PIXI.Graphics();
				g.blendMode = 'erase';
				this.fogEdgeLayerGraphics.push(g);
				this.fogEdgeContainer.addChild(g);
			}
		}

		const isVisibleForFog = (tile: ApiTile): boolean => this.isTileVisibleForFog(tile, clientFactionId);
		const isVisibleMineForFog = (mine: ApiMine): boolean => this.isMineVisibleForFog(mine, clientFactionId);

		const visibleTiles = tiles.filter(isVisibleForFog);
		const visibleMines = mines.filter(isVisibleMineForFog);
		if (visibleTiles.length === 0 && visibleMines.length === 0) {
			this.fogEdgeCells = [];
			for (const g of this.fogEdgeLayerGraphics) g.clear();
			return;
		}

		const visibleKeys = new Set<string>();
		const visibleCells: Array<{ x: number; y: number }> = [];
		for (const t of visibleTiles) {
			visibleKeys.add(`${t.x},${t.y}`);
			visibleCells.push({ x: t.x, y: t.y });
		}
		for (const m of visibleMines) {
			const key = `${m.x},${m.y}`;
			if (!visibleKeys.has(key)) {
				visibleKeys.add(key);
				visibleCells.push({ x: m.x, y: m.y });
			}
		}

		const boundaryHidden = new Map<string, { x: number; y: number }>();
		// Для каждой видимой клетки (тайл или шахта) собираем скрытых соседей.
		for (const cell of visibleCells) {
			for (const n of this.getHexNeighbors(cell.x, cell.y)) {
				const nKey = `${n.x},${n.y}`;
				if (!visibleKeys.has(nKey)) {
					boundaryHidden.set(nKey, { x: n.x, y: n.y });
				}
			}
		}

		if (boundaryHidden.size === 0) {
			this.fogEdgeCells = [];
			for (const g of this.fogEdgeLayerGraphics) g.clear();
			return;
		}

		// ВАЖНО: для реального erase нельзя держать container под filter-pass,
		// иначе стирание происходит во временном RT и не пробивает world-сцену.
		this.fogEdgeContainer.filters = [];
		this.fogEdgeContainer.blendMode = 'normal';
		this.fogEdgeContainer.alpha = 1.0;

		const tw = this.tileWidth;
		const th = this.tileHeight;
		const nextCells: typeof this.fogEdgeCells = [];

		const sortedBoundaryCells = Array.from(boundaryHidden.values()).sort((a, b) => {
			if (a.y !== b.y) return a.y - b.y;
			return a.x - b.x;
		});
		const assignedShapeByKey = new Map<string, 'hex' | 'circle' | 'square'>();

		// Строим геометрию границы один раз, а alpha анимируем во времени в renderFogEdgeLayerAtTime.
		for (const hiddenCell of sortedBoundaryCells) {
			const hx = hiddenCell.x;
			const hy = hiddenCell.y;
			const hiddenCenter = this.apiCoordsToScreen(hx, hy);
			const visibleNeighborCenters: Array<{ x: number; y: number }> = [];

			for (const n of this.getHexNeighbors(hx, hy)) {
				const nKey = `${n.x},${n.y}`;
				if (!visibleKeys.has(nKey)) continue;
				visibleNeighborCenters.push(this.apiCoordsToScreen(n.x, n.y));
			}

			if (visibleNeighborCenters.length === 0) continue;
			let sumX = 0;
			let sumY = 0;
			for (const c of visibleNeighborCenters) {
				sumX += c.x;
				sumY += c.y;
			}
			const avgVisible = {
				x: sumX / visibleNeighborCenters.length,
				y: sumY / visibleNeighborCenters.length,
			};

			// Сдвиг к видимой зоне примерно на пол-клетки.
			const p = {
				// Центр перехода ровно на границе visible/hidden.
				x: hiddenCenter.x * 0.5 + avgVisible.x * 0.5,
				y: hiddenCenter.y * 0.5 + avgVisible.y * 0.5,
			};

			// Лёгкий джиттер центра + смещение к видимой зоне, чтобы убрать "суперровную" стенку.
			const jxBase = (this.edgeNoiseHash(hx, hy, 1) - 0.5) * tw * 0.12;
			const jyBase = (this.edgeNoiseHash(hx, hy, 2) - 0.5) * th * 0.12;
			// Ломаем повторяемость на длинных диагонально-линейных участках.
			const jxLineBreak = (this.edgeNoiseHash(hx + hy * 3, hy - hx * 2, 11) - 0.5) * tw * 0.06;
			const jyLineBreak = (this.edgeNoiseHash(hx - hy * 2, hy + hx * 3, 17) - 0.5) * th * 0.06;
			const jx = jxBase + jxLineBreak;
			const jy = jyBase + jyLineBreak;
			const dirX = avgVisible.x - hiddenCenter.x;
			const dirY = avgVisible.y - hiddenCenter.y;
			const dirLen = Math.hypot(dirX, dirY) || 1;
			const nx = dirX / dirLen;
			const ny = dirY / dirLen;
			const phase = this.edgeNoiseHash(hx, hy, 41) * Math.PI * 2;
			const shapeRoll = this.edgeNoiseHash(hx, hy, 53);
			// Смещаем распределение в сторону circle: край получается мягче и менее "ломаным".
			let shape: 'hex' | 'circle' | 'square' = shapeRoll < 0.34
				? 'hex'
				: shapeRoll < 0.82
					? 'circle'
					: 'square';
			// Запрещаем соседние квадраты: если рядом уже есть square, текущий переводим в более мягкую форму.
			if (shape === 'square') {
				const hasAdjacentSquare = this.getHexNeighbors(hx, hy).some((n) => assignedShapeByKey.get(`${n.x},${n.y}`) === 'square');
				if (hasAdjacentSquare) {
					shape = this.edgeNoiseHash(hx, hy, 83) < 0.72 ? 'circle' : 'hex';
				}
			}
			assignedShapeByKey.set(`${hx},${hy}`, shape);
			const shapeRotation = this.edgeNoiseHash(hx, hy, 67) * Math.PI * 2;
			// Пер-клеточная база размера + амплитуда + фаза: позволяет менять размер фигур во время игры.
			const sizeBase = 0.92 + this.edgeNoiseHash(hx, hy, 71) * 0.18; // 0.92..1.10
			const sizeAmp = 0.03 + this.edgeNoiseHash(hx, hy, 73) * 0.05;  // 0.03..0.08
			const sizePhase = this.edgeNoiseHash(hx, hy, 79) * Math.PI * 2;
			nextCells.push({
				hx,
				hy,
				px: p.x,
				py: p.y,
				nx,
				ny,
				jx,
				jy,
				phase,
				shape,
				shapeRotation,
				sizeBase,
				sizeAmp,
				sizePhase,
			});
		}

		this.fogEdgeCells = nextCells;
		this.renderFogEdgeLayerAtTime(performance.now() / 1000);
	}

	private renderFogEdgeLayerAtTime(timeSeconds: number): void {
		if (this.fogEdgeLayerGraphics.length === 0) return;
		for (const g of this.fogEdgeLayerGraphics) g.clear();
		if (this.fogEdgeCells.length === 0) return;

		const maxRampSteps = this.fogEdgeLayerGraphics.length;
		const edgeCellCount = this.fogEdgeCells.length;
		const rampSteps = edgeCellCount > 260 ? 4 : edgeCellCount > 150 ? 6 : maxRampSteps;
		const cellStride = edgeCellCount > 360 ? 4 : edgeCellCount > 240 ? 3 : edgeCellCount > 140 ? 2 : 1;
		// const enableSizePulse = edgeCellCount < 190;
		const enableSizePulse = false;
		this.fogEdgeEllipseSegments = edgeCellCount > 240 ? 6 : edgeCellCount > 150 ? 8 : 12;

		const EDGE_ALPHA = 0.015;
		const CENTER_ALPHA = 1.0;
		const OUTER_SCALE = 1.95;
		const INNER_SCALE = 1.32;
		const OUTER_PUSH = -0.01;
		const INNER_PUSH = 0.05;
		const tw = this.tileWidth;
		const th = this.tileHeight;

		for (let cellIndex = 0; cellIndex < this.fogEdgeCells.length; cellIndex += cellStride) {
			const cell = this.fogEdgeCells[cellIndex];
			// const tide = this.computeEdgeTide(cell.hx, cell.hy, cell.phase, timeSeconds);
			const tide = 0
			// Квадраты держим статичными по размеру (без анимации scale).
			const isSquare = cell.shape === 'square';
			const sizePulse = enableSizePulse && !isSquare ? Math.sin(timeSeconds * 0.72 + cell.sizePhase) : 0;
			const sizeMul = enableSizePulse && !isSquare
				? Math.max(0.82, Math.min(1.22, cell.sizeBase + sizePulse * cell.sizeAmp))
				: cell.sizeBase;
			for (let i = 0; i < rampSteps; i++) {
				const t = i / (rampSteps - 1); // 0=край, 1=центр
				const eased = Math.pow(t, 1.25);
				const baseAlpha = EDGE_ALPHA + (CENTER_ALPHA - EDGE_ALPHA) * eased;
				// Внешний край "дышит" чуть сильнее центра, чтобы ощущался мягкий прилив/отлив.
				const tideStrength = (edgeCellCount > 240 ? 0.14 : 0.22) * (1 - t * 0.55);
				const alpha = Math.max(0.004, Math.min(1, baseAlpha * (1 + tide * tideStrength)));
				const scale = OUTER_SCALE + (INNER_SCALE - OUTER_SCALE) * t;
				const push = OUTER_PUSH + (INNER_PUSH - OUTER_PUSH) * t;
				const g = this.fogEdgeLayerGraphics[i];
				g.beginPath();
				this.appendFogEdgeShape(
					g,
					cell.shape,
					cell.shapeRotation,
					cell.px + cell.jx + cell.nx * tw * push,
					cell.py + cell.jy + cell.ny * th * push,
					scale * sizeMul
				);
				g.fill({ color: 0xffffff, alpha });
			}
		}
	}

	private appendFogEdgeShape(
		g: PIXI.Graphics,
		shape: 'hex' | 'circle' | 'square',
		rotation: number,
		centerXWorld: number,
		centerYWorld: number,
		geometryScale: number
	): void {
		if (shape === 'circle') {
			const radiusX = this.tileWidth * 0.78 * geometryScale;
			const radiusY = this.tileHeight * 0.78 * geometryScale;
			this.appendEllipsePath(g, centerXWorld, centerYWorld, radiusX, radiusY, rotation);
			return;
		}
		if (shape === 'square') {
			const halfW = this.tileWidth * 0.68 * geometryScale;
			const halfH = this.tileHeight * 0.68 * geometryScale;
			this.appendRotatedRectPath(g, centerXWorld, centerYWorld, halfW, halfH, rotation);
			return;
		}
		this.appendHexPath(g, centerXWorld, centerYWorld, 0, geometryScale);
	}

	private appendEllipsePath(
		g: PIXI.Graphics,
		cx: number,
		cy: number,
		rx: number,
		ry: number,
		rotation: number
	): void {
		const segments = this.fogEdgeEllipseSegments;
		const cr = Math.cos(rotation);
		const sr = Math.sin(rotation);
		for (let i = 0; i < segments; i++) {
			const a = (i / segments) * Math.PI * 2;
			const x0 = Math.cos(a) * rx;
			const y0 = Math.sin(a) * ry;
			const x = cx + x0 * cr - y0 * sr;
			const y = cy + x0 * sr + y0 * cr;
			if (i === 0) g.moveTo(x, y);
			else g.lineTo(x, y);
		}
		g.closePath();
	}

	private appendRotatedRectPath(
		g: PIXI.Graphics,
		cx: number,
		cy: number,
		halfW: number,
		halfH: number,
		rotation: number
	): void {
		const cr = Math.cos(rotation);
		const sr = Math.sin(rotation);
		const corners = [
			{ x: -halfW, y: -halfH },
			{ x: halfW, y: -halfH },
			{ x: halfW, y: halfH },
			{ x: -halfW, y: halfH },
		];
		corners.forEach((p, idx) => {
			const x = cx + p.x * cr - p.y * sr;
			const y = cy + p.x * sr + p.y * cr;
			if (idx === 0) g.moveTo(x, y);
			else g.lineTo(x, y);
		});
		g.closePath();
	}

	private edgeNoiseHash(x: number, y: number, seed: number): number {
		let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1274126177);
		h = Math.imul(h ^ (h >>> 13), 1274126177);
		h = h ^ (h >>> 16);
		return (h >>> 0) / 4294967295;
	}

	private buildBoundaryChains(cells: Array<{ x: number; y: number }>): Array<Array<{ x: number; y: number }>> {
		if (cells.length === 0) return [];
		const keyOf = (x: number, y: number) => `${x},${y}`;
		const byKey = new Map<string, { x: number; y: number }>();
		const cellSet = new Set<string>();
		cells.forEach((c) => {
			const key = keyOf(c.x, c.y);
			byKey.set(key, c);
			cellSet.add(key);
		});

		const neighbors = new Map<string, string[]>();
		for (const c of cells) {
			const key = keyOf(c.x, c.y);
			const n = this.getHexNeighbors(c.x, c.y)
				.map((p) => keyOf(p.x, p.y))
				.filter((k) => cellSet.has(k));
			neighbors.set(key, n);
		}

		const globalVisited = new Set<string>();
		const chains: Array<Array<{ x: number; y: number }>> = [];

		for (const c of cells) {
			const startKey = keyOf(c.x, c.y);
			if (globalVisited.has(startKey)) continue;

			// Собираем компонент связности.
			const component: string[] = [];
			const stack = [startKey];
			globalVisited.add(startKey);
			while (stack.length > 0) {
				const key = stack.pop()!;
				component.push(key);
				for (const n of neighbors.get(key) || []) {
					if (globalVisited.has(n)) continue;
					globalVisited.add(n);
					stack.push(n);
				}
			}

			if (component.length === 1) {
				const only = byKey.get(component[0]);
				if (only) chains.push([only]);
				continue;
			}

			// Строим упорядоченную цепочку центров по соседям.
			let cursor: string | null = component.find((k) => (neighbors.get(k) || []).length <= 1) || component[0];
			const localVisited = new Set<string>();
			const ordered: Array<{ x: number; y: number }> = [];
			let prev: string | null = null;
			while (cursor && !localVisited.has(cursor)) {
				localVisited.add(cursor);
				const cell = byKey.get(cursor);
				if (cell) ordered.push(cell);
				const nextCandidates: string[] = (neighbors.get(cursor) || []).filter(
					(n) => n !== prev && !localVisited.has(n)
				);
				const next: string | null = nextCandidates.length > 0 ? nextCandidates[0] : null;
				prev = cursor;
				cursor = next;
			}

			// Если остались узлы (сложный граф), добавляем их в конец по стабильной сортировке.
			if (ordered.length < component.length) {
				const rem = component
					.filter((k) => !localVisited.has(k))
					.map((k) => byKey.get(k))
					.filter(Boolean) as Array<{ x: number; y: number }>;
				rem.sort((a, b) => (a.y !== b.y ? a.y - b.y : a.x - b.x));
				ordered.push(...rem);
			}

			chains.push(ordered);
		}

		return chains;
	}

	private computeEdgeTide(hx: number, hy: number, phase: number, timeSeconds: number): number {
		// Комбинированная волна + персональная фаза клетки: меньше шансов на линейный повтор.
		const a = Math.sin(hx * 0.31 + hy * 0.27 + timeSeconds * 0.92 + phase);
		const b = Math.sin(hx * -0.18 + hy * 0.41 - timeSeconds * 0.57 + phase * 1.73);
		return a * 0.65 + b * 0.35;
	}

	/**
	 * Синхронизация тумана с viewport (вызывается при каждом pan/zoom).
	 * Fog в экранных координатах — всегда покрывает весь viewport.
	 * Текстура скроллится через tilePosition, чтобы туман «двигался» с картой.
	 */
	private syncFogToViewport(): void {
		if (!this.fogShaderEnabled) return;

		// Синхронизируем world-space uniform'ы для процедурного шума,
		// чтобы анимация тумана была привязана к карте.
		if (this.fogOverlay) {
			const PADDING = 24;
			this.fogOverlay.position.set(-PADDING, -PADDING);
			this.fogOverlay.width = this.canvasWidth + PADDING * 2;
			this.fogOverlay.height = this.canvasHeight + PADDING * 2;
			(this.fogOverlay as any).tilePosition.set(-this.viewX + PADDING, -this.viewY + PADDING);
			(this.fogOverlay as any).tileScale.set(this.viewScale, this.viewScale);
		}

	}

	private syncWorldIsolationFilter(): void {
		if (!this.worldContainer || !this.worldIsolationFilter) return;
		// Гарантируем включение фильтра (если его сняли ранее).
		const hasIsolation = Array.isArray(this.worldContainer.filters)
			&& this.worldContainer.filters.includes(this.worldIsolationFilter);
		if (!hasIsolation) {
			this.worldContainer.filters = [this.worldIsolationFilter];
		}
		// Поддерживаем актуальный DPR (например после смены ориентации/zoom браузера на мобилке).
		const dpr = typeof window !== 'undefined' ? Math.max(1, window.devicePixelRatio || 1) : 1;
		const nextResolution = this.resolveWorldIsolationResolution(dpr);
		if (Math.abs(nextResolution - this.worldIsolationResolution) > 0.001) {
			this.worldIsolationResolution = nextResolution;
			(this.worldIsolationFilter as any).resolution = this.worldIsolationResolution;
		}
	}

	private appendHexPath(
		g: PIXI.Graphics,
		centerXWorld: number,
		centerYWorld: number,
		inset: number,
		geometryScale: number = 1
	): void {
		// Копия геометрии из createInnerHexFillMask, но просто добавляем контур в path.
		const svgWidth = 62;
		const svgHeight = 42;
		const centerX = 31;
		const centerY = 21;
		const manualOffsetX = 0;
		const manualOffsetY = 4;

		const hexPoints = [
			{ x: 40.076, y: 1.40635 },
			{ x: 10.1693, y: 6.71555 },
			{ x: 2.12401, y: 26.7077 },
			{ x: 22.1833, y: 40.1804 },
			{ x: 52.09, y: 34.8712 },
			{ x: 60.1354, y: 14.879 },
		];

		// ВНИМАНИЕ: beginPath() делается снаружи (на весь батч), чтобы не плодить отдельных shape'ов.
		hexPoints.forEach((p, i) => {
			const xLocal = (p.x - centerX + manualOffsetX) * (this.tileWidth / svgWidth) * 1.5 * geometryScale;
			const yLocal = (p.y - centerY + manualOffsetY) * (this.tileHeight / svgHeight) * 1.5 * geometryScale;

			const dirX = (p.x - centerX) / 31.0;
			const dirY = (p.y - centerY) / 21.0;

			const finalX = centerXWorld + xLocal - dirX * inset * geometryScale;
			const finalY = centerYWorld + yLocal - dirY * inset * geometryScale;

			if (i === 0) g.moveTo(finalX, finalY);
			else g.lineTo(finalX, finalY);
		});
		g.closePath();
	}

	/**
	 * Получить 6 соседей гексагональной ячейки
	 */
	private getHexNeighbors(x: number, y: number): Array<{x: number, y: number}> {
		return [
			{ x: x, y: y - 1 },      // верх
			{ x: x - 1, y: y - 1 },  // верх-лево
			{ x: x - 1, y: y },      // лево
			{ x: x + 1, y: y },      // право
			{ x: x, y: y + 1 },      // низ
			{ x: x + 1, y: y + 1 },  // низ-право
		];
	}

	private areHexCellsNeighbors(a: { x: number; y: number }, b: { x: number; y: number }): boolean {
		return this.getHexNeighbors(a.x, a.y).some((n) => n.x === b.x && n.y === b.y);
	}

	private isLikelyMobileDevice(): boolean {
		if (typeof navigator === 'undefined') return false;
		const ua = navigator.userAgent || '';
		const touchPoints = typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;
		const mobileUA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
		return mobileUA || (touchPoints > 1 && typeof window !== 'undefined' && window.innerWidth <= 1024);
	}

	private resolveWorldIsolationResolution(dpr: number): number {
		// Для четкости карты offscreen pass должен быть в нативном DPR.
		return dpr;
	}
	
	/**
	 * Отрисовка красной границы допустимой области видимости
	 * (видимые тайлы + 2 слоя океана)
	 */
	private drawViewportBounds(renderItems: Array<{ type: 'tile' | 'mine' | 'ocean', data: any, x: number, y: number }>): void {
		// Очищаем предыдущие границы
		this.boundsContainer.removeChildren();
		
		if (renderItems.length === 0) return;
		
		// Выбираем только тайлы и шахты (без океана)
		const visibleItems = renderItems.filter(item => item.type === 'tile' || item.type === 'mine');
		if (visibleItems.length === 0) return;
		
		// Создаём Set для быстрой проверки
		const boundaryPositions = new Set<string>();
		visibleItems.forEach(item => boundaryPositions.add(`${item.x},${item.y}`));
		
		// Функция для поиска соседей (та же, что и для океана)
		const getHexNeighbors = (x: number, y: number): Array<{x: number, y: number}> => {
			return [
				{ x: x, y: y - 1 },
				{ x: x - 1, y: y - 1 },
				{ x: x - 1, y: y },
				{ x: x + 1, y: y },
				{ x: x, y: y + 1 },
				{ x: x + 1, y: y + 1 },
			];
		};
		
		// Добавляем 2 слоя океана итеративно
		let currentBoundary = new Set<string>(boundaryPositions);
		const BOUNDARY_LAYERS = 2;
		
		for (let layer = 1; layer <= BOUNDARY_LAYERS; layer++) {
			const nextBoundary = new Set<string>();
			
			currentBoundary.forEach(posKey => {
				const [x, y] = posKey.split(',').map(Number);
				const neighbors = getHexNeighbors(x, y);
				
				neighbors.forEach(neighbor => {
					const neighborKey = `${neighbor.x},${neighbor.y}`;
					if (!boundaryPositions.has(neighborKey)) {
						boundaryPositions.add(neighborKey);
						nextBoundary.add(neighborKey);
					}
				});
			});
			
			currentBoundary = nextBoundary;
		}
		
		// Находим минимальные и максимальные world координаты
		let minX = Infinity, maxX = -Infinity;
		let minY = Infinity, maxY = -Infinity;
		
		boundaryPositions.forEach(posKey => {
			const [apiX, apiY] = posKey.split(',').map(Number);
			const { x, y } = this.apiCoordsToScreen(apiX, apiY);
			
			// Добавляем запас для размера тайла
			const padding = Math.max(this.tileWidth, this.tileHeight) / 2;
			
			minX = Math.min(minX, x - padding);
			maxX = Math.max(maxX, x + padding);
			minY = Math.min(minY, y - padding);
			maxY = Math.max(maxY, y + padding);
		});
		
		const boundsWidth = maxX - minX;
		const boundsHeight = maxY - minY;
		
	// Сохраняем границы для использования в ограничении камеры
	this.viewportBounds = { minX, maxX, minY, maxY };
	// console.log(`🔴 [DEBUG] Saved viewport bounds:`, this.viewportBounds);
	
	// DEBUG: Рисуем красный прямоугольник (закомментировано в production)
	// const bounds = new PIXI.Graphics();
	// bounds.rect(minX, minY, boundsWidth, boundsHeight);
	// bounds.stroke({ width: 4, color: 0xff0000 });
	// this.boundsContainer.addChild(bounds);
	
	// console.log(`🔴 [DEBUG] Viewport bounds (2 layers): x=${minX.toFixed(0)}, y=${minY.toFixed(0)}, width=${boundsWidth.toFixed(0)}, height=${boundsHeight.toFixed(0)}`);
	}
	
	/**
	 * Получить границы допустимой области видимости
	 */
	getViewportBounds() {
		// console.log(`🔴 [DEBUG] getViewportBounds called:`, this.viewportBounds);
		return this.viewportBounds;
	}
	
	/**
	 * Создать fallback тайл (цветной прямоугольник)
	 * Используется когда текстура не загрузилась
	 */
	private createFallbackTile(tile: ApiTile, apiX: number, apiY: number): PIXI.Graphics {
		const { x, y } = this.apiCoordsToScreen(apiX, apiY);
		const graphics = new PIXI.Graphics();
		graphics.rect(-this.tileWidth / 2, -this.tileHeight / 2, this.tileWidth, this.tileHeight);
		graphics.fill(this.getZoneColor(tile.zone));
		graphics.position.set(x, y);
		
		return graphics;
	}
	
	/**
	 * Обновить слой событий (battles/upgrades)
	 */
	private updateEventLayer(
		events: any[],
		tiles: ApiTile[],
		mines: any[],
		clientFactionId?: string | null,
		factions?: any[]
	): void {
		this.eventsContainer.removeChildren();
		
		if (!events || events.length === 0) {
			return;
		}
		
		// Создаем Map для быстрого поиска тайлов по ID
		const tileMap = new Map(tiles.map(t => [t.id, t]));
		
		// Создаем Map для шахт (используем mine.id как ключ)
		const mineMap = new Map(mines.map(m => [m.id, m]));
		
		// Обрабатываем каждое событие
		events.forEach(event => {
			let tile: ApiTile | undefined;
			
			// Проверяем, является ли это событием на шахте (tile_id начинается с "mine-")
			const isMineEvent = event.tile_id && event.tile_id.startsWith('mine-');
			
			// Для событий на шахтах (MINE_UPGRADE или BATTLE с tile_id = "mine-123")
			if (isMineEvent) {
				// Извлекаем mine_id из tile_id (убираем префикс "mine-")
				const mineId = event.tile_id.replace('mine-', '');
				const mine = mineMap.get(mineId);
				
				if (mine) {
					// Создаем псевдо-тайл для шахты с координатами из события
					tile = {
						id: event.tile_id, // Используем полный ID с префиксом
						x: event.x,
						y: event.y,
						level: 1,
						hp: 1000,
						faction_id: mine.faction_id
					} as ApiTile;
				} else {
					console.warn(`⚠️ [PixiHexGrid] Mine not found for ID "${mineId}", creating tile from event coords`);
					// Создаем псевдо-тайл даже если шахта не найдена (используем координаты из события)
					tile = {
						id: event.tile_id,
						x: event.x,
						y: event.y,
						level: 1,
						hp: 1000,
						faction_id: null
					} as ApiTile;
				}
			} else {
				// Для обычных событий на тайлах ищем тайл по ID
				tile = tileMap.get(event.tile_id);
				
				// 🔧 FALLBACK: Если не найден по ID, ищем по координатам из события
				if (!tile && event.x !== undefined && event.y !== undefined) {
					// Сначала ищем тайл по координатам
					tile = tiles.find(t => t.x === event.x && t.y === event.y);
					if (tile) {
						console.warn(`⚠️ [PixiHexGrid] Tile not found by ID "${event.tile_id}", found by coords (${event.x}, ${event.y}):`, tile.id);
					} else {
						// Если тайл не найден, возможно это событие на шахте (событие пришло с обычным tile_id вместо mine-)
						const mine = mines.find(m => m.x === event.x && m.y === event.y);
						if (mine) {
							// console.warn(`⚠️ [PixiHexGrid] Event for mine at (${event.x}, ${event.y}) came with tile_id "${event.tile_id}", creating pseudo-tile`);
							tile = {
								id: `mine-${mine.id}`, // Используем правильный формат для шахты
								x: mine.x,
								y: mine.y,
								zone: mine.zone,
								level: 1,
								hp: mine.hp,
								defense: mine.defense,
								faction_id: mine.faction_id,
								texture: 0,
								is_attackable: mine.is_attackable,
							} as ApiTile;
						}
					}
				}
			}
		
		if (!tile) {
			console.error(`❌ [PixiHexGrid] Tile not found for event:`, event);
			return;
		}
			
			// Получаем экранные координаты тайла
			const { x, y } = this.apiCoordsToScreen(tile.x, tile.y);
			
			// Создаем контейнер для события
			const eventContainer = new PIXI.Container();
			eventContainer.position.set(x, y);
			
		if (event.type === 'BATTLE') {
			this.renderBattleEvent(
				eventContainer,
				event,
				tile,
				tiles,
				mines,
				clientFactionId,
				factions
			);
		} else if (event.type === 'TILE_UPGRADE' || event.type === 'MINE_UPGRADE') {
			this.renderUpgradeEvent(
				eventContainer,
				event,
				tile,
				clientFactionId
			);
		}
			
			this.eventsContainer.addChild(eventContainer);
		});
		
		// Очищаем timestamps для событий, которых больше нет
		const currentBattleEventIds = new Set<string>();
		const currentUpgradeEventIds = new Set<string>();
		events.forEach(event => {
			if (event.type === 'BATTLE') {
				currentBattleEventIds.add(event.tile_id);
			} else if (event.type === 'TILE_UPGRADE' || event.type === 'MINE_UPGRADE') {
				currentUpgradeEventIds.add(event.tile_id);
			}
		});
		
		// Удаляем timestamps для завершенных событий
		for (const eventId of this.battleEventTimestamps.keys()) {
			if (!currentBattleEventIds.has(eventId)) {
				this.battleEventTimestamps.delete(eventId);
			}
		}
		for (const eventId of this.upgradeEventTimestamps.keys()) {
			if (!currentUpgradeEventIds.has(eventId)) {
				this.upgradeEventTimestamps.delete(eventId);
			}
		}
		
		// console.log(`✅ [PixiHexGrid] Rendered ${events.length} events`);
	}
	
	/**
	 * Обновить слой иммунитета (плашка с иконкой: победа/поражение/третья сторона)
	 */
	private updateImmunityLayer(
		tiles: ApiTile[],
		mines: ApiMine[],
		clientFactionId?: string | null,
		immunityOutcomeByKey?: Record<string, 'win' | 'lose'>,
		pendingReportKeys?: Set<string>
	): void {
		// Очищаем только слой иммунитета (НЕ eventsContainer, иначе будет мигать при активных боях/таймерах)
		const old = this.immunityContainer.removeChildren();
		old.forEach((c: any) => c.destroy?.({ children: true }));
		
		// Функция для проверки, является ли иконка новой
		const isNewIcon = (key: string): boolean => {
			const hadBefore = this.previousImmunityOutcomeByKey?.[key];
			const hasNow = immunityOutcomeByKey?.[key];
			// Новая иконка = не было раньше, но есть сейчас
			return !hadBefore && !!hasNow;
		};

		const getBadgeTexture = (
			key: string,
			defendingFactionId: string | null,
			winningFactionId: string | null,
			defeatedFactionId: string | null
		): PIXI.Texture => {
			// Новый UX: trophy.webp / skull.webp / immune.webp.
			if (clientFactionId && winningFactionId && clientFactionId === winningFactionId) {
				return this.uiIconTextures.trophy ?? PIXI.Texture.EMPTY;
			}
			if (clientFactionId && defeatedFactionId && clientFactionId === defeatedFactionId) {
				return this.uiIconTextures.skull ?? PIXI.Texture.EMPTY;
			}

			// 1) Явный локальный исход (нужен, чтобы проигравший атакер видел череп)
			const cached = immunityOutcomeByKey?.[key];
			if (cached === 'win') return this.uiIconTextures.trophy ?? PIXI.Texture.EMPTY;
			if (cached === 'lose') return this.uiIconTextures.skull ?? PIXI.Texture.EMPTY;

			// 2) Фолбек по summary-полям, которые сервер может отдавать во время иммунитета
			if (clientFactionId && defendingFactionId === clientFactionId && winningFactionId && winningFactionId !== clientFactionId) {
				return this.uiIconTextures.skull ?? PIXI.Texture.EMPTY;
			}

			return this.uiIconTextures.immune ?? PIXI.Texture.EMPTY;
		};

		const createImmunityBadge = (texture: PIXI.Texture, isNewIcon: boolean = false): PIXI.Container => {
			const container = new PIXI.Container();

			const icon = new PIXI.Sprite(texture);
			icon.anchor.set(0.5, 0.5);
			
			// Если это новая иконка - запускаем анимацию появления
			if (isNewIcon) {
				// Начинаем с размера 0
				icon.width = 0;
				icon.height = 0;
				
				// Анимация size: 0 → 58 за 300ms
				const startTime = Date.now();
				const duration = 300;
				const targetSize = PixiHexGrid.UI_ICON_SIZE;
				
				const animate = () => {
					const elapsed = Date.now() - startTime;
					const progress = Math.min(elapsed / duration, 1);
					
					// Easing: ease-out cubic
					const eased = 1 - Math.pow(1 - progress, 3);
					const currentSize = targetSize * eased;
					
					icon.width = currentSize;
					icon.height = currentSize;
					
					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};
				
				requestAnimationFrame(animate);
			} else {
				// Обычная иконка - сразу устанавливаем размер
				icon.width = PixiHexGrid.UI_ICON_SIZE;
				icon.height = PixiHexGrid.UI_ICON_SIZE;
			}
			
			container.addChild(icon);

			return container;
		};
		
		// Рендерим иммунитет для клеток
		const immuneTiles = tiles.filter(t => t.is_immune);
		console.log(`🛡️ [RENDER IMMUNITY] Rendering immunity for ${immuneTiles.length} tiles, pending: ${pendingReportKeys?.size ?? 0}`);
		tiles.forEach(tile => {
			if (tile.is_immune) {
				const key = `tile:${tile.id}`;
				
				// НЕ рендерим иконку, если для нее запланирован CaptureReport
				if (pendingReportKeys?.has(key)) {
					console.log(`🛡️ [RENDER IMMUNITY] SKIPPING tile ${tile.id} - pending CaptureReport animation`);
					return;
				}
				
				const { x, y } = this.apiCoordsToScreen(tile.x, tile.y);
				const immunityContainer = new PIXI.Container();
				(immunityContainer as any).isImmunityIndicator = true;
				immunityContainer.position.set(x, y);

				const defendingFactionId = (tile.defending_faction_id ?? null) as string | null;
				const winningFactionId = ((tile.winning_faction_id ?? null) ?? (tile.faction_id ?? null)) as string | null;
			const defeatedFactionId = (tile.defeated_faction_id ?? null) as string | null;
			const badgeTexture = getBadgeTexture(key, defendingFactionId, winningFactionId, defeatedFactionId);
			const badge = createImmunityBadge(badgeTexture, isNewIcon(key)); // Передаем флаг новой иконки
			badge.position.set(0, -this.tileHeight * PixiHexGrid.UI_ICON_OFFSET_Y_FACTOR);
			console.log(`🛡️ [RENDER IMMUNITY] Drawing immunity icon for tile ${tile.id}, faction: ${tile.faction_id}, winning: ${winningFactionId}, defeated: ${defeatedFactionId}, isNew: ${isNewIcon(key)}`);
			immunityContainer.addChild(badge);
				
				this.immunityContainer.addChild(immunityContainer);
			}
		});
		
		// Рендерим иммунитет для шахт
		mines.forEach(mine => {
			if (mine.is_immune) {
				const key = `mine:${mine.id}`;
				
				// НЕ рендерим иконку, если для нее запланирован CaptureReport
				if (pendingReportKeys?.has(key)) {
					console.log(`🛡️ [RENDER IMMUNITY] SKIPPING mine ${mine.id} - pending CaptureReport animation`);
					return;
				}
				
				const { x, y } = this.apiCoordsToScreen(mine.x, mine.y);
				const immunityContainer = new PIXI.Container();
				(immunityContainer as any).isImmunityIndicator = true;
				immunityContainer.position.set(x, y);

				const defendingFactionId = (mine.defending_faction_id ?? null) as string | null;
				const winningFactionId = ((mine.winning_faction_id ?? null) ?? (mine.faction_id ?? null)) as string | null;
				const defeatedFactionId = (mine.defeated_faction_id ?? null) as string | null;
				const badgeTexture = getBadgeTexture(key, defendingFactionId, winningFactionId, defeatedFactionId);
				const badge = createImmunityBadge(badgeTexture, isNewIcon(key)); // Передаем флаг новой иконки
				badge.position.set(0, -this.tileHeight * PixiHexGrid.UI_ICON_OFFSET_Y_FACTOR);
				immunityContainer.addChild(badge);
				
				this.immunityContainer.addChild(immunityContainer);
			}
		});
		
		// Сохраняем текущее состояние для следующего рендера
		this.previousImmunityOutcomeByKey = { ...immunityOutcomeByKey };
	}
	
	/**
	 * Отрисовать событие сражения (BATTLE)
	 */
	private renderBattleEvent(
		container: PIXI.Container,
		event: any,
		tile: ApiTile,
		tiles: ApiTile[],
		mines: ApiMine[],
		clientFactionId?: string | null,
		factions?: any[]
	): void {
		void event;
		void tile;
		void tiles;
		void mines;
		void clientFactionId;
		void factions;
		
		// Проверяем, является ли это новой иконкой
		// Иконка считается новой, если она рендерится первый раз (не было timestamp)
		const eventId = event.tile_id;
		const now = Date.now();
		const firstRenderTime = this.battleEventTimestamps.get(eventId);
		const isNewIcon = !firstRenderTime;
		
		// Запоминаем время первого рендера
		if (isNewIcon) {
			this.battleEventTimestamps.set(eventId, now);
		}
		
		// Анимация только для "свежих" событий (появились в последние 500мс)
		// Это позволяет показать анимацию при закрытии модалки
		const timeSinceFirstRender = firstRenderTime ? now - firstRenderTime : 0;
		const shouldAnimate = isNewIcon || timeSinceFirstRender < 500;
		
		// Новый UX: только иконка боя (без обводок/баров/таймера)
		const texture = this.uiIconTextures.battle ?? PIXI.Texture.EMPTY;
		const icon = new PIXI.Sprite(texture);
		icon.anchor.set(0.5, 0.5);
		icon.position.set(0, -this.tileHeight * PixiHexGrid.UI_ICON_OFFSET_Y_FACTOR);
		
		// Если нужна анимация - запускаем
		if (shouldAnimate) {
			// Начинаем с размера 0
			icon.width = 0;
			icon.height = 0;
			
			// Анимация size: 0 → 58 за 300ms (как у иконок иммунитета)
			const startTime = Date.now();
			const duration = 300;
			const targetSize = PixiHexGrid.UI_ICON_SIZE;
			
			const animate = () => {
				const elapsed = Date.now() - startTime;
				const progress = Math.min(elapsed / duration, 1);
				
				// Easing: ease-out cubic
				const eased = 1 - Math.pow(1 - progress, 3);
				const currentSize = targetSize * eased;
				
				icon.width = currentSize;
				icon.height = currentSize;
				
				if (progress < 1) {
					requestAnimationFrame(animate);
				}
			};
			
			requestAnimationFrame(animate);
			console.log(`⚔️ [BATTLE ICON] Starting animation for battle at tile ${eventId} (isNew: ${isNewIcon}, timeSince: ${timeSinceFirstRender}ms)`);
		} else {
			// Обычная иконка - сразу устанавливаем размер
			icon.width = PixiHexGrid.UI_ICON_SIZE;
			icon.height = PixiHexGrid.UI_ICON_SIZE;
		}
		
		container.addChild(icon);
	}
	
	/**
	 * Отрисовать событие апгрейда (UPGRADE)
	 */
	private renderUpgradeEvent(
		container: PIXI.Container,
		event: any,
		_tile: ApiTile,
		clientFactionId?: string | null
	): void {
		void _tile;
		void clientFactionId;
		
		// Проверяем, является ли это новой иконкой
		const eventId = event.tile_id;
		const now = Date.now();
		const firstRenderTime = this.upgradeEventTimestamps.get(eventId);
		const isNewIcon = !firstRenderTime;
		
		// Запоминаем время первого рендера
		if (isNewIcon) {
			this.upgradeEventTimestamps.set(eventId, now);
		}
		
		// Анимация только для "свежих" событий (появились в последние 500мс)
		const timeSinceFirstRender = firstRenderTime ? now - firstRenderTime : 0;
		const shouldAnimate = isNewIcon || timeSinceFirstRender < 500;
		
		// Рисуем апгрейды ДЛЯ ВСЕХ фракций (бэкенд шлёт эти события всем).
		// Если нужно визуально отличать "наш" апгрейд, можно использовать clientFactionId ниже.
		// Новый UX: только иконка апгрейда
		const texture = this.uiIconTextures.upgrade ?? PIXI.Texture.EMPTY;
		const icon = new PIXI.Sprite(texture);
		icon.anchor.set(0.5, 0.5);
		icon.position.set(0, -this.tileHeight * PixiHexGrid.UI_ICON_OFFSET_Y_FACTOR);
		// Отдельный спрайт-маска: нельзя использовать сам icon как mask, иначе он перестает рендериться.
		const iconMaskSprite = new PIXI.Sprite(texture);
		iconMaskSprite.anchor.set(0.5, 0.5);
		iconMaskSprite.position.set(icon.position.x, icon.position.y);

		// Черная полупрозрачная маска прогресса (заполняется снизу вверх по мере сбора золота).
		// Всегда используем gold_collected/gold_cost независимо от фазы (CONTRIBUTION или IN_PROCESS).
		const progressRaw = Number((event as any)?.gold_collected ?? (event as any)?.progress ?? 0);
		const goalRaw = Number((event as any)?.gold_cost ?? (event as any)?.goal ?? 0);
		const progressRatio = goalRaw > 0
			? Math.max(0, Math.min(1, progressRaw / goalRaw))
			: 0;
		const rawMaskRatio = 1 - progressRatio;
		// До 100% держим минимум 30% маски, на 100% убираем полностью.
		const maskRatio = progressRatio >= 1 ? 0 : Math.max(0.3, rawMaskRatio);
		const progressMask = new PIXI.Graphics();
		progressMask.position.set(icon.position.x, icon.position.y);
		// Обрезаем затемнение по форме иконки.
		progressMask.mask = iconMaskSprite;
		const updateProgressMask = (iconSize: number) => {
			const clampedSize = Math.max(0, iconSize);
			// Линейное изменение высоты маски + сохранение "укороченной" геометрии на 10px.
			const maxMaskHeight = Math.max(0, clampedSize - 10);
			const fillHeight = maxMaskHeight * maskRatio;
			progressMask.clear();
			if (fillHeight <= 0) return;
			progressMask.rect(
				-clampedSize / 2,
				-clampedSize / 2 + 5,
				clampedSize,
				fillHeight
			);
			progressMask.fill({ color: 0x000000, alpha: 0.8 });
		};
		
		// Если нужна анимация - запускаем
		if (shouldAnimate) {
			// Начинаем с размера 0
			icon.width = 0;
			icon.height = 0;
			iconMaskSprite.width = 0;
			iconMaskSprite.height = 0;
			updateProgressMask(0);
			
			// Анимация size: 0 → 58 за 300ms (как у иконок иммунитета и боя)
			const startTime = Date.now();
			const duration = 300;
			const targetSize = PixiHexGrid.UI_ICON_SIZE;
			
			const animate = () => {
				const elapsed = Date.now() - startTime;
				const progress = Math.min(elapsed / duration, 1);
				
				// Easing: ease-out cubic
				const eased = 1 - Math.pow(1 - progress, 3);
				const currentSize = targetSize * eased;
				
				icon.width = currentSize;
				icon.height = currentSize;
				iconMaskSprite.width = currentSize;
				iconMaskSprite.height = currentSize;
				updateProgressMask(currentSize);
				
				if (progress < 1) {
					requestAnimationFrame(animate);
				}
			};
			
			requestAnimationFrame(animate);
			console.log(`🔧 [UPGRADE ICON] Starting animation for upgrade at tile ${eventId} (isNew: ${isNewIcon}, timeSince: ${timeSinceFirstRender}ms)`);
		} else {
			// Обычная иконка - сразу устанавливаем размер
			icon.width = PixiHexGrid.UI_ICON_SIZE;
			icon.height = PixiHexGrid.UI_ICON_SIZE;
			iconMaskSprite.width = PixiHexGrid.UI_ICON_SIZE;
			iconMaskSprite.height = PixiHexGrid.UI_ICON_SIZE;
			updateProgressMask(PixiHexGrid.UI_ICON_SIZE);
		}
		
		container.addChild(iconMaskSprite);
		container.addChild(icon);
		container.addChild(progressMask);
	}
	
	/**
	 * Вычислить оставшееся время события (в секундах)
	 * Использует time_remaining из события (вычислено при загрузке как end_time - server_time)
	 */
	private getBattleTimeRemaining(event: any): number {
		// Используем time_remaining из события, который декрементируется каждую секунду
		// time_remaining уже вычислен при загрузке как (end_time - server_time)
		return Math.max(0, event.time_remaining || 0);
	}
	
	/**
	 * Конвертировать API координаты в экранные (hex grid трансформация)
	 */
	private apiCoordsToScreen(apiX: number, apiY: number): { x: number; y: number } {
		// Hex grid константы (из Canvas2DRenderer)
		const DIAG_DX = 79.06;
		const DIAG_DY = 12.19;
		const LINE_DX = 22.61;
		const LINE_DY = 67.0;
		const ROW_SHIFT_X = -this.tileWidth * 1.35;
		const ROW_SHIFT_Y = -this.tileHeight / 1.5;
		const ORIGIN_X = (this._rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (this._rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Формула hex grid трансформации
		// Убрали Math.round() для устранения накопления ошибки округления
		// PixiJS отлично работает с субпиксельными координатами
		const x = ORIGIN_X + apiX * DIAG_DX + apiY * LINE_DX + apiY * ROW_SHIFT_X;
		const y = ORIGIN_Y + apiX * DIAG_DY + apiY * LINE_DY + apiY * ROW_SHIFT_Y;
		
		return { x, y };
	}
	
	/**
	 * Конвертировать API координаты + индекс вершины в world координаты
	 * Используется для отрисовки границ фракций
	 */
	private hexVertexToWorld(apiX: number, apiY: number, vertexIndex: number): { x: number; y: number } {
		// Получаем центр гексагона
		const center = this.apiCoordsToScreen(apiX, apiY);
		
		// Hex точки из CompiledPaths (в локальных координатах относительно центра)
		const hexPoints = [
			{ x: 40.076, y: 1.40635 },   // 0 - North
			{ x: 10.1693, y: 6.71555 },  // 1 - NorthWest  
			{ x: 2.12401, y: 26.7077 },  // 2 - SouthWest
			{ x: 22.1833, y: 40.1804 },  // 3 - South
			{ x: 52.09, y: 34.8712 },    // 4 - SouthEast
			{ x: 60.1354, y: 14.879 }    // 5 - NorthEast
		];
		
		const svgWidth = 62;
		const svgHeight = 42;
		const centerX = svgWidth / 2;
		const centerY = svgHeight / 2;
		
		// Масштаб (такой же, как для текстур тайлов)
		const scaleX = (this.tileWidth / svgWidth) * 1.5;
		const scaleY = (this.tileHeight / svgHeight) * 1.5;
		
		// Получаем локальные координаты вершины
		const vertex = hexPoints[vertexIndex];
		const localX = (vertex.x - centerX) * scaleX;
		const localY = (vertex.y - centerY) * scaleY;
		
		// Преобразуем в world координаты
		return {
			x: center.x + localX,
			y: center.y + localY
		};
	}
	
	/**
	 * Получить тайл по экранным координатам
	 */
	getTileAtScreenPosition(screenX: number, screenY: number): { x: number; y: number } | null {
		// Конвертируем screen → world координаты
		const worldX = (screenX + this.viewX) / this.viewScale;
		const worldY = (screenY + this.viewY) / this.viewScale;
		
		// Hex grid константы (ДОЛЖНЫ ТОЧНО СОВПАДАТЬ с apiCoordsToScreen!)
		const hexWidth = this.tileWidth;
		const hexHeight = this.tileHeight;
		const DIAG_DX = 79.06;  // ← ИСПРАВЛЕНО! Было 78.96
		const DIAG_DY = 12.19;  // ← ИСПРАВЛЕНО! Было 7.69
		const LINE_DX = 22.61;  // ← ИСПРАВЛЕНО! Было 23.61
		const LINE_DY = 67.0;   // ← ИСПРАВЛЕНО! Было 65.0
		const ROW_SHIFT_X = -hexWidth * 1.35;
		const ROW_SHIFT_Y = -hexHeight / 1.5;
		const ORIGIN_X = (this._rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (this._rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Обратная трансформация (учитываем ROW_SHIFT)
		// x_screen = ORIGIN_X + apiX * DIAG_DX + apiY * (LINE_DX + ROW_SHIFT_X)
		// y_screen = ORIGIN_Y + apiX * DIAG_DY + apiY * (LINE_DY + ROW_SHIFT_Y)
		
		// Эффективные коэффициенты для apiY
		const LINE_DX_EFF = LINE_DX + ROW_SHIFT_X;
		const LINE_DY_EFF = LINE_DY + ROW_SHIFT_Y;
		
		// Решаем систему уравнений для apiX и apiY:
		const dx = worldX - ORIGIN_X;
		const dy = worldY - ORIGIN_Y;
		
		// Используем метод обратной матрицы для изометрической проекции
		const det = DIAG_DX * LINE_DY_EFF - LINE_DX_EFF * DIAG_DY;
		
		if (Math.abs(det) < 0.001) {
			console.warn('⚠️ [PixiHexGrid] Determinant too small for inverse transform');
			return null;
		}
		
		const apiX = (LINE_DY_EFF * dx - LINE_DX_EFF * dy) / det;
		const apiY = (-DIAG_DY * dx + DIAG_DX * dy) / det;
		
		// Округляем до ближайшего целого тайла
		const tileX = Math.round(apiX);
		const tileY = Math.round(apiY);
		
		// console.log(`🔍 [PixiHexGrid] Screen (${screenX}, ${screenY}) → World (${worldX.toFixed(1)}, ${worldY.toFixed(1)}) → Float (${apiX.toFixed(2)}, ${apiY.toFixed(2)}) → Tile (${tileX}, ${tileY})`);
		
		return { x: tileX, y: tileY };
	}
	
	/**
	 * Перезагрузить текстуры (после context restore)
	 */
	reloadTextures(): void {
		// console.log('🔄 [PixiHexGrid] Reloading textures...');
		// TODO: Реализовать перезагрузку текстур
		this.textures.clear();
	}
	
	/**
	 * Запустить таймер обновления событий
	 * ОПТИМИЗАЦИЯ: Таймер теперь только вызывает renderCallback без пересоздания спрайтов
	 * (time_remaining декрементируется в MapScreen)
	 */
	private startEventTimer(): void {
		// Если таймер уже запущен, ничего не делаем
		if (this.timerUpdateInterval !== undefined) {
			return;
		}
		
		// ОПТИМИЗАЦИЯ: Обновляем только слой событий (без пересоздания тайлов)
		this.timerUpdateInterval = window.setInterval(() => {
			if (this.currentEvents.length > 0) {
				// Обновляем только слой событий (легковесная операция)
				this.updateEventLayer(
					this.currentEvents,
					this.currentTiles,
					this.currentMines,
					this.currentClientFactionId,
					this.currentFactions
				);
				
				// Принудительно перерисовываем stage
				if (this.renderCallback) {
					this.renderCallback();
				}
			}
		}, 1000); // Обновляем каждую секунду
		
		// console.log('⏰ [PixiHexGrid] Event timer started');
	}
	
	/**
	 * Остановить таймер обновления событий
	 */
	private stopEventTimer(): void {
		if (this.timerUpdateInterval !== undefined) {
			clearInterval(this.timerUpdateInterval);
			this.timerUpdateInterval = undefined;
			// console.log('⏰ [PixiHexGrid] Event timer stopped');
		}
	}
	
	/**
	 * Получить цвет зоны
	 */
	private getZoneColor(zone: string): number {
		const colors: Record<string, number> = {
			NORTH: 0x5AA09E,
			EAST: 0x84CB41,
			SOUTH: 0xEB7B32,
			WEST: 0xF1C943,
		};
		return colors[zone] || 0xffffff;
	}
	
	/**
	 * Получить цвет фракции
	 */
	private getFactionColor(faction: any): number {
		// TODO: Реализовать HSL генератор как в getFactionIcon
		// Пока простой хэш
		const hash = faction.id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
		const hue = hash % 360;
		return this.hslToRgb(hue / 360, 0.6, 0.5);
	}
	
	/**
	 * Конвертировать HSL в RGB hex
	 */
	private hslToRgb(h: number, s: number, l: number): number {
		let r, g, b;
		
		if (s === 0) {
			r = g = b = l;
		} else {
			const hue2rgb = (p: number, q: number, t: number) => {
				if (t < 0) t += 1;
				if (t > 1) t -= 1;
				if (t < 1/6) return p + (q - p) * 6 * t;
				if (t < 1/2) return q;
				if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
				return p;
			};
			
			const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
			const p = 2 * l - q;
			r = hue2rgb(p, q, h + 1/3);
			g = hue2rgb(p, q, h);
			b = hue2rgb(p, q, h - 1/3);
		}
		
		return (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(b * 255);
	}
	
	/**
	 * Cleanup method for proper disposal
	 */
	destroy() {
		console.log('🧹 [PixiHexGrid] Destroying...');
		
		// Останавливаем таймер событий
		if (this.timerUpdateInterval) {
			clearInterval(this.timerUpdateInterval);
			this.timerUpdateInterval = undefined;
		}
		
		// Очищаем все контейнеры
		if (this.fogContainer) {
			this.fogContainer.destroy({ children: true });
		}
		if (this.worldContainer) {
			this.worldContainer.mask = null;
			this.worldContainer.destroy({ children: true });
		}
		if (this.worldIsolationFilter) {
			this.worldIsolationFilter.destroy();
			this.worldIsolationFilter = null;
		}
		if (this.tilesContainer) {
			this.tilesContainer.destroy({ children: true });
		}
		if (this.eventsContainer) {
			this.eventsContainer.destroy({ children: true });
		}
		if (this.boundsContainer) {
			this.boundsContainer.destroy({ children: true });
		}
		if (this.fogMaskSprite) {
			this.fogMaskSprite.destroy();
			this.fogMaskSprite = null;
		}
		if (this.fogMaskDebugSprite) {
			this.fogMaskDebugSprite.destroy();
			this.fogMaskDebugSprite = null;
		}
		if (this.fogMaskTexture) {
			this.fogMaskTexture.destroy(true);
			this.fogMaskTexture = null;
		}
		this.fogMaskCanvas = null;
		if (this.fogMaskBoundaryBlurFilter) {
			this.fogMaskBoundaryBlurFilter.destroy();
			this.fogMaskBoundaryBlurFilter = null;
		}
		if (this.fogMaskBlurFilter) {
			this.fogMaskBlurFilter.destroy();
			this.fogMaskBlurFilter = null;
		}
		
		// Очищаем спрайты и текстуры
		this.tileSprites.clear();
		this.textures.clear();
		
		console.log('✅ [PixiHexGrid] Destroyed');
	}
}

