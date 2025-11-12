// Менеджер для загрузки и кэширования текстур тайлов
import { TILE_PATHS, CAPITAL_PATHS } from './tileImports';

export type TileTextureKey = string; // Format: "NORTH_0" or "CAPITAL_NORTH"

// Используем ImageBitmap для GPU-ускоренной отрисовки (в 2-3 раза быстрее HTMLImageElement)
export type TextureImage = HTMLImageElement | ImageBitmap;

export class TileTextureManager {
	private static instance: TileTextureManager;
	private textureCache = new Map<TileTextureKey, TextureImage>();
	private loadingPromises = new Map<TileTextureKey, Promise<TextureImage>>();
	private maxCacheSize = 500; // Увеличено т.к. WebP занимает меньше памяти
	private accessOrder = new Map<TileTextureKey, number>();
	private useImageBitmap = false; // ОТКЛЮЧЕНО: ImageBitmap может тормозить на мобильных
	
	private constructor() {}
	
	static getInstance(): TileTextureManager {
		if (!this.instance) {
			this.instance = new TileTextureManager();
		}
		return this.instance;
	}
	
	/**
	 * Получить ключ текстуры для обычного тайла
	 */
	private getTileKey(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', textureNum: number): TileTextureKey {
		return `${zone}_${textureNum}`;
	}
	
	/**
	 * Получить ключ текстуры для столицы
	 */
	private getCapitalKey(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'): TileTextureKey {
		return `CAPITAL_${zone}`;
	}
	
	/**
	 * Получить путь к файлу обычного тайла из статических импортов
	 */
	private getTilePath(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', textureNum: number): string {
		const key = this.getTileKey(zone, textureNum);
		return TILE_PATHS[key] || TILE_PATHS[`${zone}_0`]; // Fallback to _0 if not found
	}
	
	/**
	 * Получить путь к файлу столицы из статических импортов
	 */
	private getCapitalPath(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'): string {
		const key = this.getCapitalKey(zone);
		return CAPITAL_PATHS[key] || CAPITAL_PATHS['CAPITAL_NORTH']; // Fallback
	}
	
	/**
	 * Загрузить текстуру обычного тайла
	 */
	async loadTileTexture(
		zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST',
		textureNum: number
	): Promise<TextureImage> {
		const key = this.getTileKey(zone, textureNum);
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			this.accessOrder.set(key, Date.now());
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadImage(this.getTilePath(zone, textureNum));
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const img = await loadPromise;
			this.textureCache.set(key, img);
			this.accessOrder.set(key, Date.now());
			this.loadingPromises.delete(key);
			
			// Проверяем размер кэша
			this.evictIfNeeded();
			
			return img;
		} catch (error) {
			this.loadingPromises.delete(key);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру столицы
	 */
	async loadCapitalTexture(
		zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'
	): Promise<TextureImage> {
		const key = this.getCapitalKey(zone);
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			this.accessOrder.set(key, Date.now());
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadImage(this.getCapitalPath(zone));
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const img = await loadPromise;
			this.textureCache.set(key, img);
			this.accessOrder.set(key, Date.now());
			this.loadingPromises.delete(key);
			
			// Проверяем размер кэша
			this.evictIfNeeded();
			
			return img;
		} catch (error) {
			this.loadingPromises.delete(key);
			throw error;
		}
	}
	
	/**
	 * Загрузить изображение с GPU-оптимизацией через ImageBitmap
	 */
	private async loadImage(path: string): Promise<TextureImage> {
		const img = new Image();
		
		// DEBUG: Log loading
		if (Math.random() < 0.05) { // 5% chance
			console.log('🖼️ Loading texture:', path.substring(path.lastIndexOf('/') + 1));
		}
		
		// Предзагрузка изображения
		const loadPromise = new Promise<HTMLImageElement>((resolve, reject) => {
			img.onload = () => resolve(img);
			img.onerror = () => reject(new Error(`Failed to load texture: ${path}`));
			img.src = path;
		});
		
		await loadPromise;
		
		// Если браузер поддерживает ImageBitmap - используем его для GPU-ускорения
		// ImageBitmap отрисовывается в 2-3 раза быстрее HTMLImageElement
		if (this.useImageBitmap) {
			try {
				const bitmap = await createImageBitmap(img, {
					premultiplyAlpha: 'premultiply', // Предварительное умножение альфа-канала
					colorSpaceConversion: 'none',     // Без конвертации цветового пространства
					resizeQuality: 'high'             // Высокое качество масштабирования
				});
				return bitmap;
			} catch (error) {
				// Если createImageBitmap не сработал, возвращаем обычное изображение
				console.warn(`ImageBitmap creation failed for ${path}, using HTMLImageElement`, error);
			}
		}
		
		// Fallback: декодируем HTMLImageElement заранее
		if ('decode' in img) {
			try {
				await img.decode();
			} catch (error) {
				console.warn(`Image decode failed for ${path}, but image is loaded`, error);
			}
		}
		
		return img;
	}
	
	/**
	 * Предзагрузка текстур для списка тайлов
	 */
	async preloadTextures(
		tiles: Array<{ zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', texture: number, isCapital?: boolean }>
	): Promise<void> {
		const promises = tiles.map(tile => {
			if (tile.isCapital) {
				return this.loadCapitalTexture(tile.zone).catch(() => {
					// Игнорируем ошибки при предзагрузке
				});
			} else {
				return this.loadTileTexture(tile.zone, tile.texture).catch(() => {
					// Игнорируем ошибки при предзагрузке
				});
			}
		});
		
		await Promise.all(promises);
	}
	
	/**
	 * Удалить старые текстуры из кэша при превышении лимита (LRU)
	 */
	private evictIfNeeded(): void {
		if (this.textureCache.size <= this.maxCacheSize) {
			return;
		}
		
		// Находим самую старую текстуру
		let oldestKey: TileTextureKey | null = null;
		let oldestTime = Infinity;
		
		for (const [key, time] of this.accessOrder.entries()) {
			if (time < oldestTime) {
				oldestTime = time;
				oldestKey = key;
			}
		}
		
		if (oldestKey) {
			this.textureCache.delete(oldestKey);
			this.accessOrder.delete(oldestKey);
		}
	}
	
	/**
	 * Очистить весь кэш
	 */
	clearCache(): void {
		this.textureCache.clear();
		this.accessOrder.clear();
		this.loadingPromises.clear();
	}
	
	/**
	 * Получить статистику кэша
	 */
	getStats(): { size: number; maxSize: number; loading: number } {
		return {
			size: this.textureCache.size,
			maxSize: this.maxCacheSize,
			loading: this.loadingPromises.size
		};
	}
}

