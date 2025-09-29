// Тайловое кэширование для максимальной производительности

export interface TileCacheEntry {
  imageData: ImageData;
  timestamp: number;
  scale: number;
}

export class TileCache {
  private static instance: TileCache;
  private cache = new Map<string, TileCacheEntry>();
  private maxCacheSize = 100; // Максимум 100 тайлов в кэше
  private tileSize = 512; // Размер тайла в пикселях
  
  private constructor() {}
  
  public static getInstance(): TileCache {
    if (!TileCache.instance) {
      TileCache.instance = new TileCache();
    }
    return TileCache.instance;
  }
  
  // Генерация ключа для тайла
  private getTileKey(tileX: number, tileY: number, scale: number): string {
    // Округляем scale для группировки близких масштабов
    const roundedScale = Math.round(scale * 100) / 100;
    return `${tileX}_${tileY}_${roundedScale}`;
  }
  
  // Получение координат тайла из мировых координат
  public getTileCoords(worldX: number, worldY: number): { tileX: number; tileY: number } {
    return {
      tileX: Math.floor(worldX / this.tileSize),
      tileY: Math.floor(worldY / this.tileSize)
    };
  }
  
  // Получение границ тайла
  public getTileBounds(tileX: number, tileY: number): { 
    left: number; top: number; right: number; bottom: number 
  } {
    return {
      left: tileX * this.tileSize,
      top: tileY * this.tileSize,
      right: (tileX + 1) * this.tileSize,
      bottom: (tileY + 1) * this.tileSize
    };
  }
  
  // Получение тайла из кэша
  public getTile(tileX: number, tileY: number, scale: number): TileCacheEntry | null {
    const key = this.getTileKey(tileX, tileY, scale);
    const entry = this.cache.get(key);
    
    if (entry) {
      // Проверяем, не устарел ли тайл (кэш на 30 секунд)
      const now = Date.now();
      if (now - entry.timestamp < 30000) {
        return entry;
      } else {
        // Удаляем устаревший тайл
        this.cache.delete(key);
      }
    }
    
    return null;
  }
  
  // Сохранение тайла в кэш
  public setTile(tileX: number, tileY: number, scale: number, imageData: ImageData): void {
    const key = this.getTileKey(tileX, tileY, scale);
    
    // Если кэш переполнен, удаляем самые старые записи
    if (this.cache.size >= this.maxCacheSize) {
      this.evictOldestTiles();
    }
    
    this.cache.set(key, {
      imageData,
      timestamp: Date.now(),
      scale
    });
  }
  
  // Удаление самых старых тайлов
  private evictOldestTiles(): void {
    const entries = Array.from(this.cache.entries());
    
    // Сортируем по времени создания
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
    
    // Удаляем 20% самых старых записей
    const toRemove = Math.ceil(entries.length * 0.2);
    for (let i = 0; i < toRemove; i++) {
      this.cache.delete(entries[i][0]);
    }
  }
  
  // Получение всех тайлов, пересекающихся с областью просмотра
  public getVisibleTiles(viewportLeft: number, viewportTop: number, 
                        viewportRight: number, viewportBottom: number): 
                        Array<{ tileX: number; tileY: number }> {
    const topLeft = this.getTileCoords(viewportLeft, viewportTop);
    const bottomRight = this.getTileCoords(viewportRight, viewportBottom);
    
    const tiles: Array<{ tileX: number; tileY: number }> = [];
    
    for (let tileX = topLeft.tileX; tileX <= bottomRight.tileX; tileX++) {
      for (let tileY = topLeft.tileY; tileY <= bottomRight.tileY; tileY++) {
        tiles.push({ tileX, tileY });
      }
    }
    
    return tiles;
  }
  
  // Очистка кэша
  public clearCache(): void {
    this.cache.clear();
  }
  
  // Получение статистики кэша
  public getCacheStats(): { size: number; maxSize: number; hitRate?: number } {
    return {
      size: this.cache.size,
      maxSize: this.maxCacheSize
    };
  }
  
  // Проверка, нужно ли перерендерить тайл
  public shouldRenderTile(tileX: number, tileY: number, scale: number): boolean {
    const cachedTile = this.getTile(tileX, tileY, scale);
    return cachedTile === null;
  }
}
