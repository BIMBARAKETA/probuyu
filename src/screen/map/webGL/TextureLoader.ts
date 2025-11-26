import * as PIXI from 'pixi.js';
import { MOCK_MODE } from '../../../config';

/**
 * Менеджер загрузки WebP текстур для PixiJS
 * Кэширует текстуры и предоставляет удобный API
 */
export class TextureLoader {
	private static instance: TextureLoader;
	private textureCache: Map<string, PIXI.Texture> = new Map();
	private loadingPromises: Map<string, Promise<PIXI.Texture>> = new Map();
	
	// Предзагруженные пути к файлам через Vite glob import
	private readonly tileAssets = import.meta.glob('../../../assets/map/tiles_webp/*.webp', { eager: false, query: '?url', import: 'default' });
	private readonly mineAssets = import.meta.glob('../../../assets/map/mines_webp/*.webp', { eager: false, query: '?url', import: 'default' });
	
	private constructor() {
		console.log('🖼️ [TextureLoader] Initialized');
		console.log(`  Tile assets available: ${Object.keys(this.tileAssets).length}`);
		console.log(`  Mine assets available: ${Object.keys(this.mineAssets).length}`);
	}
	
	static getInstance(): TextureLoader {
		if (!this.instance) {
			this.instance = new TextureLoader();
		}
		return this.instance;
	}
	
	/**
	 * Загрузить текстуру тайла
	 */
	async loadTileTexture(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', textureNum: number): Promise<PIXI.Texture> {
		const key = `TILE_${zone}_${textureNum}`;
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Получаем путь к файлу
		const fileName = this.getTileFileName(zone, textureNum);
		const assetKey = `../../../assets/map/tiles_webp/${fileName}`;
		
		console.log(`🔄 [TextureLoader] Loading tile: ${key}`);
		console.log(`   File: ${fileName}`);
		console.log(`   Asset key: ${assetKey}`);
		
		const loader = this.tileAssets[assetKey];
		if (!loader) {
			console.error(`❌ [TextureLoader] Asset not found: ${assetKey}`);
			console.error(`   Available assets:`, Object.keys(this.tileAssets));
			throw new Error(`Tile asset not found: ${fileName}`);
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load tile: ${key}`, error);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру столицы
	 */
	async loadCapitalTexture(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'): Promise<PIXI.Texture> {
		const key = `CAPITAL_${zone}`;
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Получаем путь к файлу
		const fileName = this.getCapitalFileName(zone);
		const assetKey = `../../../assets/map/tiles_webp/${fileName}`;
		
		console.log(`🔄 [TextureLoader] Loading capital: ${key}, file: ${fileName}`);
		
		const loader = this.tileAssets[assetKey];
		if (!loader) {
			console.error(`❌ [TextureLoader] Capital asset not found: ${assetKey}`);
			throw new Error(`Capital asset not found: ${fileName}`);
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			console.log(`✅ [TextureLoader] Capital loaded: ${key} (${texture.width}x${texture.height})`);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load capital: ${key}`, error);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру шахты
	 */
	async loadMineTexture(type: 'DEFAULT' | 'IMPROVED' | 'EPIC'): Promise<PIXI.Texture> {
		const key = `MINE_${type}`;
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Получаем путь к файлу
		const fileName = this.getMineFileName(type);
		const assetKey = `../../../assets/map/mines_webp/${fileName}`;
		
		const loader = this.mineAssets[assetKey];
		if (!loader) {
			console.error(`❌ [TextureLoader] Mine asset not found: ${assetKey}`);
			throw new Error(`Mine asset not found: ${fileName}`);
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load mine: ${key}`, error);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру из Vite asset loader
	 */
	private async loadTextureFromAsset(loader: () => Promise<unknown>, key: string): Promise<PIXI.Texture> {
		try {
			// Загружаем URL через Vite glob loader
			const url = (await loader()) as string;
			
			// Загружаем текстуру через PixiJS
			const texture = await PIXI.Assets.load(url);
			
			// DEBUG: Лог для отладки
			if (Math.random() < 0.1) { // 10% chance
				console.log(`🖼️ [TextureLoader] Loaded: ${key} (${texture.width}x${texture.height})`);
			}
			
			return texture;
		} catch (error) {
			console.error(`❌ [TextureLoader] Failed to load from asset loader:`, error);
			throw error;
		}
	}
	
	/**
	 * Получить имя файла тайла
	 */
	private getTileFileName(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', textureNum: number): string {
		// В моковом режиме используем один тайл для всех
		if (MOCK_MODE) {
			return 'mock_tile.webp';
		}
		
		const zoneNames: Record<typeof zone, string> = {
			NORTH: 'СЕВЕР',
			EAST: 'ВОСТОК',
			SOUTH: 'ЮГ',
			WEST: 'ЗАПАД',
		};
		
		const zoneName = zoneNames[zone];
		const num = textureNum + 1; // API: 0,1,2 -> Files: 1,2,3
		
		return `ОБЫЧНАЯ КЛЕТКА ${zoneName}_${num}.webp`;
	}
	
	/**
	 * Получить имя файла столицы
	 */
	private getCapitalFileName(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'): string {
		// В моковом режиме используем тот же тайл что и для обычных клеток
		if (MOCK_MODE) {
			return 'mock_tile.webp';
		}
		
		const zoneNames: Record<typeof zone, string> = {
			NORTH: 'СЕВЕР1',
			EAST: 'ВОСТОК',
			SOUTH: 'ЮГ',
			WEST: 'ЗАПАД',
		};
		
		const zoneName = zoneNames[zone];
		return `СТОЛИЦА ${zoneName}.webp`;
	}
	
	/**
	 * Получить имя файла шахты
	 */
	private getMineFileName(type: 'DEFAULT' | 'IMPROVED' | 'EPIC'): string {
		const fileNames: Record<typeof type, string> = {
			DEFAULT: 'default_mine',
			IMPROVED: 'improved_mine',
			EPIC: 'epic_mine',
		};
		
		const fileName = fileNames[type];
		return `${fileName}.webp`;
	}
	
	/**
	 * Очистить кэш
	 */
	clearCache(): void {
		// Уничтожаем все текстуры
		this.textureCache.forEach(texture => {
			texture.destroy(true);
		});
		
		this.textureCache.clear();
		this.loadingPromises.clear();
		
		console.log('🧹 [TextureLoader] Cache cleared');
	}
	
	/**
	 * Получить статистику кэша
	 */
	getStats(): { cached: number; loading: number } {
		return {
			cached: this.textureCache.size,
			loading: this.loadingPromises.size,
		};
	}
}
