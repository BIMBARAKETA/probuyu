import * as PIXI from 'pixi.js';

/**
 * Менеджер загрузки WebP текстур для PixiJS
 * Кэширует текстуры и предоставляет удобный API
 */
export class TextureLoader {
	private static instance: TextureLoader;
	private textureCache: Map<string, PIXI.Texture> = new Map();
	private loadingPromises: Map<string, Promise<PIXI.Texture>> = new Map();
	
	// Предзагруженные пути к файлам через Vite glob import из новой директории illustrations_webp
	private readonly defaultTileAssets = import.meta.glob('../../../assets/map/illustrations_webp/default_tiles/*.webp', { eager: false, query: '?url', import: 'default' });
	private readonly improvedTileAssets = import.meta.glob('../../../assets/map/illustrations_webp/improoved_tiles/**/*.webp', { eager: false, query: '?url', import: 'default' });
	private readonly capitalAssets = import.meta.glob('../../../assets/map/illustrations_webp/capitals/**/*.webp', { eager: false, query: '?url', import: 'default' });
	private readonly mineAssets = import.meta.glob('../../../assets/map/illustrations_webp/mine_tiles/**/*.webp', { eager: false, query: '?url', import: 'default' });
	private readonly oceanAsset = import.meta.glob('../../../assets/map/illustrations_webp/ocean.webp', { eager: false, query: '?url', import: 'default' });
	private readonly fogAsset = import.meta.glob('../../../assets/map/illustrations_webp/fog.webp', { eager: false, query: '?url', import: 'default' });
	
	private constructor() {
		// console.log('🖼️ [TextureLoader] Initialized with new illustrations_webp structure');
		// console.log(`  Default tiles: ${Object.keys(this.defaultTileAssets).length}`);
		// console.log(`  Improved tiles: ${Object.keys(this.improvedTileAssets).length}`);
		// console.log(`  Capitals: ${Object.keys(this.capitalAssets).length}`);
		// console.log(`  Mines: ${Object.keys(this.mineAssets).length}`);
	}
	
	static getInstance(): TextureLoader {
		if (!this.instance) {
			this.instance = new TextureLoader();
		}
		return this.instance;
	}
	
	/**
	 * Загрузить текстуру тайла
	 * @param zone - зона тайла (NORTH, EAST, SOUTH, WEST)
	 * @param textureNum - номер текстуры (0, 1, 2) для level 1
	 * @param level - уровень тайла (1 = default_tiles, >1 = improoved_tiles)
	 */
	async loadTileTexture(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', textureNum: number, level: number = 1): Promise<PIXI.Texture> {
		const key = `TILE_${zone}_${level}_${textureNum}`;
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Получаем путь к файлу в зависимости от уровня
		let assetKey: string;
		let loader: (() => Promise<unknown>) | undefined;
		
		if (level === 1) {
			// Level 1: используем default_tiles
			const fileName = this.getDefaultTileFileName(zone, textureNum);
			assetKey = `../../../assets/map/illustrations_webp/default_tiles/${fileName}`;
			loader = this.defaultTileAssets[assetKey];
		} else {
			// Level > 1: используем improoved_tiles
			const fileName = this.getImprovedTileFileName(zone, level);
			assetKey = `../../../assets/map/illustrations_webp/improoved_tiles/${fileName}`;
			loader = this.improvedTileAssets[assetKey];
		}
		
		// console.log(`🔄 [TextureLoader] Loading tile: ${key}`);
		// console.log(`   Level: ${level}, Zone: ${zone}, Texture: ${textureNum}`);
		// console.log(`   Asset key: ${assetKey}`);
		
		if (!loader) {
			console.error(`❌ [TextureLoader] Asset not found: ${assetKey}`);
			if (level === 1) {
				console.error(`   Available default tiles:`, Object.keys(this.defaultTileAssets));
			} else {
				console.error(`   Available improved tiles:`, Object.keys(this.improvedTileAssets));
			}
			throw new Error(`Tile asset not found: ${assetKey}`);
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
	 * @param zone - зона столицы
	 * @param level - уровень столицы (1-5)
	 */
	async loadCapitalTexture(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', level: number = 1): Promise<PIXI.Texture> {
		const key = `CAPITAL_${zone}_${level}`;
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Получаем путь к файлу
		const fileName = this.getCapitalFileName(zone, level);
		const assetKey = `../../../assets/map/illustrations_webp/capitals/${fileName}`;
		
		// console.log(`🔄 [TextureLoader] Loading capital: ${key}`);
		// console.log(`   Zone: ${zone}, Level: ${level}`);
		// console.log(`   Asset key: ${assetKey}`);
		
		const loader = this.capitalAssets[assetKey];
		if (!loader) {
			console.error(`❌ [TextureLoader] Capital asset not found: ${assetKey}`);
			console.error(`   Available capitals:`, Object.keys(this.capitalAssets));
			throw new Error(`Capital asset not found: ${assetKey}`);
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			// console.log(`✅ [TextureLoader] Capital loaded: ${key} (${texture.width}x${texture.height})`);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load capital: ${key}`, error);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру шахты
	 * @param type - тип шахты (DEFAULT, IMPROVED, EPIC)
	 * @param zone - зона шахты (NORTH, EAST, SOUTH, WEST)
	 */
	async loadMineTexture(type: 'DEFAULT' | 'IMPROVED' | 'EPIC', zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'): Promise<PIXI.Texture> {
		const key = `MINE_${type}_${zone}`;
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		// Получаем путь к файлу
		const fileName = this.getMineFileName(type, zone);
		const assetKey = `../../../assets/map/illustrations_webp/mine_tiles/${fileName}`;
		
		// console.log(`🔄 [TextureLoader] Loading mine: ${key}`);
		// console.log(`   Type: ${type}, Zone: ${zone}`);
		// console.log(`   Asset key: ${assetKey}`);
		
		const loader = this.mineAssets[assetKey];
		if (!loader) {
			console.error(`❌ [TextureLoader] Mine asset not found: ${assetKey}`);
			console.error(`   Available mines:`, Object.keys(this.mineAssets));
			throw new Error(`Mine asset not found: ${assetKey}`);
		}
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			// console.log(`✅ [TextureLoader] Mine loaded: ${key} (${texture.width}x${texture.height})`);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load mine: ${key}`, error);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру океана
	 */
	async loadOceanTexture(): Promise<PIXI.Texture> {
		const key = 'OCEAN';
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		const assetKey = '../../../assets/map/illustrations_webp/ocean.webp';
		const loader = this.oceanAsset[assetKey];
		
		if (!loader) {
			console.error(`❌ [TextureLoader] Ocean asset not found: ${assetKey}`);
			throw new Error(`Ocean asset not found: ${assetKey}`);
		}
		
		// console.log(`🔄 [TextureLoader] Loading ocean texture`);
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			// console.log(`✅ [TextureLoader] Ocean loaded: ${key} (${texture.width}x${texture.height})`);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load ocean: ${key}`, error);
			throw error;
		}
	}
	
	/**
	 * Загрузить текстуру тумана войны (fog of war)
	 */
	async loadFogTexture(): Promise<PIXI.Texture> {
		const key = 'FOG';
		
		// Проверяем кэш
		if (this.textureCache.has(key)) {
			return this.textureCache.get(key)!;
		}
		
		// Проверяем, не загружается ли уже
		if (this.loadingPromises.has(key)) {
			return this.loadingPromises.get(key)!;
		}
		
		const assetKey = '../../../assets/map/illustrations_webp/fog.webp';
		const loader = this.fogAsset[assetKey];
		
		if (!loader) {
			console.error(`❌ [TextureLoader] Fog asset not found: ${assetKey}`);
			throw new Error(`Fog asset not found: ${assetKey}`);
		}
		
		// console.log(`🔄 [TextureLoader] Loading fog texture`);
		
		// Начинаем загрузку
		const loadPromise = this.loadTextureFromAsset(loader, key);
		this.loadingPromises.set(key, loadPromise);
		
		try {
			const texture = await loadPromise;
			this.textureCache.set(key, texture);
			this.loadingPromises.delete(key);
			// console.log(`✅ [TextureLoader] Fog loaded: ${key} (${texture.width}x${texture.height})`);
			return texture;
		} catch (error) {
			this.loadingPromises.delete(key);
			console.error(`❌ [TextureLoader] Failed to load fog: ${key}`, error);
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
				// console.log(`🖼️ [TextureLoader] Loaded: ${key} (${texture.width}x${texture.height})`);
			}
			
			return texture;
		} catch (error) {
			console.error(`❌ [TextureLoader] Failed to load from asset loader:`, error);
			throw error;
		}
	}
	
	/**
	 * Получить имя файла обычного тайла (level 1)
	 * Формат: {zone}_{texture}.webp
	 * Пример: east_1.webp, north_2.webp
	 */
	private getDefaultTileFileName(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', textureNum: number): string {
		const zoneNames: Record<typeof zone, string> = {
			NORTH: 'north',
			EAST: 'east',
			SOUTH: 'south',
			WEST: 'west',
		};
		
		const zoneName = zoneNames[zone];
		const num = textureNum + 1; // API: 0,1,2 -> Files: _1,_2,_3
		
		return `${zoneName}_${num}.webp`;
	}
	
	/**
	 * Получить имя файла улучшенного тайла (level > 1)
	 * Формат: {zone}/lvl_{level}.webp
	 * Пример: east/lvl_2.webp, north/lvl_3.webp
	 */
	private getImprovedTileFileName(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', level: number): string {
		const zoneNames: Record<typeof zone, string> = {
			NORTH: 'north',
			EAST: 'east',
			SOUTH: 'south',
			WEST: 'west',
		};
		
		const zoneName = zoneNames[zone];
		return `${zoneName}/lvl_${level}.webp`;
	}
	
	/**
	 * Получить имя файла столицы
	 * Формат: {zone}/lvl_{level}.webp
	 * Пример: east/lvl_1.webp, north/lvl_2.webp
	 */
	private getCapitalFileName(zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST', level: number): string {
		const zoneNames: Record<typeof zone, string> = {
			NORTH: 'north',
			EAST: 'east',
			SOUTH: 'south',
			WEST: 'west',
		};
		
		const zoneName = zoneNames[zone];
		return `${zoneName}/lvl_${level}.webp`;
	}
	
	/**
	 * Получить имя файла шахты
	 * Формат: {zone}/{type}_mine.webp
	 * Пример: east/default_mine.webp, north/epic_mine.webp
	 */
	private getMineFileName(type: 'DEFAULT' | 'IMPROVED' | 'EPIC', zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'): string {
		const zoneNames: Record<typeof zone, string> = {
			NORTH: 'north',
			EAST: 'east',
			SOUTH: 'south',
			WEST: 'west',
		};
		
		const typeNames: Record<typeof type, string> = {
			DEFAULT: 'default',
			IMPROVED: 'improoved', // Название директории с опечаткой "improoved"
			EPIC: 'epic',
		};
		
		const zoneName = zoneNames[zone];
		const typeName = typeNames[type];
		
		return `${zoneName}/${typeName}_mine.webp`;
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
		
		// console.log('🧹 [TextureLoader] Cache cleared');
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
