import type { ApiMine, ApiTile, ApiEvent, FactionListItem } from '../../api/map';

/**
 * Данные для рендеринга карты
 */
export interface RenderData {
	tiles: ApiTile[];
	mines: ApiMine[];
	events: ApiEvent[];
	factions: FactionListItem[];
	clientFactionId?: string | null;
	/**
	 * Результат боя для КЛИЕНТА (нужен для UI-индикаторов во время иммунитета).
	 * key формат: `tile:${tileId}` | `mine:${mineId}`
	 */
	immunityOutcomeByKey?: Record<string, 'win' | 'lose'>;
	pendingReportKeys?: Set<string>; // Ключи клеток/шахт, для которых виджет еще не завершился
	tileDamage: Record<string, number>; // tile_id/mine_id -> current HP
	
	// Fog of war: Set of visible tile IDs (если не передан, показываем всё)
	visibleTileIds?: Set<string>;

	/**
	 * Debug/UX: включить "живой" шейдер тумана на fog-тайлах.
	 * Важно: делается ВНУТРИ существующего WebGL контекста (без второго Pixi.Application).
	 */
	fogShaderEnabled?: boolean;
	
	// Viewport state
	viewX: number;
	viewY: number;
	viewScale: number;
	
	// Canvas size
	width: number;
	height: number;
	
	// Configuration
	tileWidth: number;
	tileHeight: number;
	cols: number;
	rows: number;
}

/**
 * Интерфейс рендерера карты
 * Может быть реализован как WebGL (PixiJS) или Canvas 2D
 */
export interface IMapRenderer {
	/**
	 * Инициализировать рендерер с canvas элементом
	 * @returns true если инициализация успешна, false если рендерер недоступен
	 */
	initialize(canvas: HTMLCanvasElement): Promise<boolean>;
	
	/**
	 * Отрисовать карту с текущими данными (может быть асинхронным для загрузки текстур)
	 */
	render(data: RenderData): void | Promise<void>;
	
	/**
	 * Очистить ресурсы рендерера
	 */
	destroy(): void;
	
	/**
	 * Проверить валидность контекста рендеринга
	 */
	isContextValid(): boolean;
	
	/**
	 * Получить тип рендерера
	 */
	getType(): 'webgl' | 'canvas2d';
	
	/**
	 * Установить callback для события потери контекста
	 */
	setContextLostCallback(callback: () => void): void;
	
	/**
	 * Получить позицию тайла по координатам экрана
	 */
	getTileAtScreenPosition(screenX: number, screenY: number): { x: number; y: number } | null;

	/**
	 * Проверить, попадает ли клик в область тумана.
	 */
	isFogAtScreenPosition(screenX: number, screenY: number): boolean;

	/**
	 * Запустить визуальную анимацию клика по туману.
	 */
	triggerFogClickRipple(screenX: number, screenY: number): void;
	
	/**
	 * Изменить размер canvas
	 */
	resize(width: number, height: number): void;
}

/**
 * Результат инициализации рендерера
 */
export interface RendererInitResult {
	success: boolean;
	renderer: IMapRenderer | null;
	error?: string;
}

