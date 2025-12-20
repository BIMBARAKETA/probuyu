// Утилиты для профилирования производительности

export class PerformanceProfiler {
  private static instance: PerformanceProfiler;
  private timers: Map<string, number> = new Map();
  private stats: Map<string, { total: number; count: number; avg: number }> = new Map();
  
  public static getInstance(): PerformanceProfiler {
    if (!PerformanceProfiler.instance) {
      PerformanceProfiler.instance = new PerformanceProfiler();
    }
    return PerformanceProfiler.instance;
  }
  
  // Начать измерение
  public start(label: string): void {
    this.timers.set(label, performance.now());
  }
  
  // Закончить измерение и записать результат
  public end(label: string): number {
    const startTime = this.timers.get(label);
    if (!startTime) {
      console.warn(`No timer found for label: ${label}`);
      return 0;
    }
    
    const duration = performance.now() - startTime;
    this.timers.delete(label);
    
    // Обновляем статистику
    const stat = this.stats.get(label) || { total: 0, count: 0, avg: 0 };
    stat.total += duration;
    stat.count += 1;
    stat.avg = stat.total / stat.count;
    this.stats.set(label, stat);
    
    return duration;
  }
  
  // Получить статистику
  public getStats(): Record<string, { total: number; count: number; avg: number }> {
    const result: Record<string, { total: number; count: number; avg: number }> = {};
    this.stats.forEach((value, key) => {
      result[key] = { ...value };
    });
    return result;
  }
  
  // Логировать статистику в консоль
  public logStats(): void {
    console.group('🔍 Performance Stats');
    this.stats.forEach((stat, label) => {
      const color = stat.avg > 16 ? 'color: red' : stat.avg > 8 ? 'color: orange' : 'color: green';
      // console.log(`%c${label}: ${stat.avg.toFixed(2)}ms avg (${stat.count} calls)`, color);
    });
    console.groupEnd();
  }
  
  // Очистить статистику
  public clearStats(): void {
    this.stats.clear();
    this.timers.clear();
  }
  
  // Измерить функцию
  public measure<T>(label: string, fn: () => T): T {
    this.start(label);
    const result = fn();
    this.end(label);
    return result;
  }
}

// FPS монитор
export class FPSMonitor {
  private frames: number[] = [];
  private lastTime: number = performance.now();
  private isRunning: boolean = false;
  
  public start(): void {
    this.isRunning = true;
    this.frames = [];
    this.tick();
  }
  
  public stop(): void {
    this.isRunning = false;
  }
  
  private tick = (): void => {
    if (!this.isRunning) return;
    
    const currentTime = performance.now();
    const delta = currentTime - this.lastTime;
    this.lastTime = currentTime;
    
    // Добавляем FPS за последний кадр
    this.frames.push(1000 / delta);
    
    // Держим только последние 60 кадров
    if (this.frames.length > 60) {
      this.frames.shift();
    }
    
    requestAnimationFrame(this.tick);
  };
  
  public getCurrentFPS(): number {
    if (this.frames.length === 0) return 0;
    return this.frames[this.frames.length - 1];
  }
  
  public getAverageFPS(): number {
    if (this.frames.length === 0) return 0;
    return this.frames.reduce((sum, fps) => sum + fps, 0) / this.frames.length;
  }
  
  public getMinFPS(): number {
    if (this.frames.length === 0) return 0;
    return Math.min(...this.frames);
  }
}

// Memory монитор
export class MemoryMonitor {
  public getMemoryInfo(): any {
    // @ts-ignore - performance.memory есть только в Chrome
    if (performance.memory) {
      // @ts-ignore
      const memory = performance.memory;
      return {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024), // MB
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024), // MB
        limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024) // MB
      };
    }
    return null;
  }
  
  public logMemoryInfo(): void {
    const info = this.getMemoryInfo();
    if (info) {
      // console.log(`🧠 Memory: ${info.used}MB used / ${info.total}MB total (limit: ${info.limit}MB)`);
    }
  }
}
