// Memory Pooling для переиспользования объектов и уменьшения GC нагрузки

// Интерфейс для объектов, которые можно переиспользовать
interface Poolable {
  reset(): void;
}

// Базовый класс для пула объектов
export class ObjectPool<T extends Poolable> {
  private pool: T[] = [];
  private createFn: () => T;
  private maxSize: number;
  
  constructor(createFn: () => T, initialSize: number = 10, maxSize: number = 100) {
    this.createFn = createFn;
    this.maxSize = maxSize;
    
    // Предварительно создаем объекты
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createFn());
    }
  }
  
  // Получить объект из пула
  public get(): T {
    if (this.pool.length > 0) {
      return this.pool.pop()!;
    }
    
    // Если пул пуст, создаем новый объект
    return this.createFn();
  }
  
  // Вернуть объект в пул
  public release(obj: T): void {
    if (this.pool.length < this.maxSize) {
      obj.reset();
      this.pool.push(obj);
    }
    // Если пул переполнен, просто отбрасываем объект (GC его подберет)
  }
  
  // Получить размер пула
  public getSize(): number {
    return this.pool.length;
  }
  
  // Очистить пул
  public clear(): void {
    this.pool.length = 0;
  }
}

// Объект для хранения координат точки
export class PooledPoint implements Poolable {
  public x: number = 0;
  public y: number = 0;
  
  public set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }
  
  public reset(): void {
    this.x = 0;
    this.y = 0;
  }
}

// Объект для хранения прямоугольника
export class PooledRect implements Poolable {
  public x: number = 0;
  public y: number = 0;
  public width: number = 0;
  public height: number = 0;
  
  public set(x: number, y: number, width: number, height: number): this {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    return this;
  }
  
  public reset(): void {
    this.x = 0;
    this.y = 0;
    this.width = 0;
    this.height = 0;
  }
  
  public contains(pointX: number, pointY: number): boolean {
    return pointX >= this.x && pointX <= this.x + this.width &&
           pointY >= this.y && pointY <= this.y + this.height;
  }
}

// Объект для хранения информации о видимом тайле
export class PooledVisibleTile implements Poolable {
  public x: number = 0;
  public y: number = 0;
  public apiCol: number = 0;
  public row: number = 0;
  public apiTile: any = undefined;
  public zone: string = '';
  public colors: any = null;
  public isCapital: boolean = false;
  
  public set(x: number, y: number, apiCol: number, row: number, 
            apiTile: any, zone: string, colors: any, isCapital: boolean): this {
    this.x = x;
    this.y = y;
    this.apiCol = apiCol;
    this.row = row;
    this.apiTile = apiTile;
    this.zone = zone;
    this.colors = colors;
    this.isCapital = isCapital;
    return this;
  }
  
  public reset(): void {
    this.x = 0;
    this.y = 0;
    this.apiCol = 0;
    this.row = 0;
    this.apiTile = undefined;
    this.zone = '';
    this.colors = null;
    this.isCapital = false;
  }
}

// Объект для хранения информации о видимой шахте
export class PooledVisibleMine implements Poolable {
  public mine: any = undefined;
  public x: number = 0;
  public y: number = 0;
  
  public set(mine: any, x: number, y: number): this {
    this.mine = mine;
    this.x = x;
    this.y = y;
    return this;
  }
  
  public reset(): void {
    this.mine = undefined;
    this.x = 0;
    this.y = 0;
  }
}

// Объект для массива чисел (для координат и т.д.)
export class PooledNumberArray implements Poolable {
  public data: number[] = [];
  
  public push(value: number): void {
    this.data.push(value);
  }
  
  public get(index: number): number {
    return this.data[index];
  }
  
  public length(): number {
    return this.data.length;
  }
  
  public reset(): void {
    this.data.length = 0; // Очищаем массив без создания нового
  }
}

// Глобальные пулы для переиспользования
export class MemoryPools {
  private static instance: MemoryPools;
  
  // Пулы для различных типов объектов
  public readonly pointPool = new ObjectPool<PooledPoint>(() => new PooledPoint(), 50, 200);
  public readonly rectPool = new ObjectPool<PooledRect>(() => new PooledRect(), 20, 100);
  public readonly visibleTilePool = new ObjectPool<PooledVisibleTile>(() => new PooledVisibleTile(), 100, 500);
  public readonly visibleMinePool = new ObjectPool<PooledVisibleMine>(() => new PooledVisibleMine(), 20, 100);
  public readonly numberArrayPool = new ObjectPool<PooledNumberArray>(() => new PooledNumberArray(), 10, 50);
  
  private constructor() {}
  
  public static getInstance(): MemoryPools {
    if (!MemoryPools.instance) {
      MemoryPools.instance = new MemoryPools();
    }
    return MemoryPools.instance;
  }
  
  // Получить статистику всех пулов
  public getStats(): Record<string, { size: number; maxSize: number }> {
    return {
      points: { size: this.pointPool.getSize(), maxSize: 200 },
      rects: { size: this.rectPool.getSize(), maxSize: 100 },
      visibleTiles: { size: this.visibleTilePool.getSize(), maxSize: 500 },
      visibleMines: { size: this.visibleMinePool.getSize(), maxSize: 100 },
      numberArrays: { size: this.numberArrayPool.getSize(), maxSize: 50 }
    };
  }
  
  // Очистить все пулы
  public clearAll(): void {
    this.pointPool.clear();
    this.rectPool.clear();
    this.visibleTilePool.clear();
    this.visibleMinePool.clear();
    this.numberArrayPool.clear();
  }
}
