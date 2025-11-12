import type { IMapRenderer, RenderData } from '../IMapRenderer';

/**
 * Wrapper для текущей Canvas 2D реализации
 * Реализует IMapRenderer интерфейс для совместимости с renderer manager
 * 
 * ВАЖНО: Основная логика рендеринга остается в Canvas2DRenderer.tsx (React component)
 * Этот wrapper только предоставляет API совместимость
 */
export class Canvas2DRendererWrapper implements IMapRenderer {
	private canvas: HTMLCanvasElement | null = null;
	private ctx: CanvasRenderingContext2D | null = null;
	private renderCallback: ((data: RenderData) => void) | null = null;
	
	/**
	 * Инициализировать Canvas 2D рендерер
	 */
	async initialize(canvas: HTMLCanvasElement): Promise<boolean> {
		try {
			console.log('🎨 [Canvas2D] Initializing Canvas 2D renderer...');
			
			this.canvas = canvas;
			this.ctx = canvas.getContext('2d', {
				alpha: false,
				desynchronized: true,
			});
			
			if (!this.ctx) {
				console.error('❌ [Canvas2D] Failed to get 2D context');
				return false;
			}
			
			console.log('✅ [Canvas2D] Canvas 2D renderer initialized');
			return true;
		} catch (error) {
			console.error('❌ [Canvas2D] Failed to initialize:', error);
			return false;
		}
	}
	
	/**
	 * Отрисовать карту
	 * ВАЖНО: Реальная логика рендеринга находится в Canvas2DRenderer.tsx
	 * Этот метод вызывает callback который передается из React компонента
	 */
	render(data: RenderData): void {
		if (!this.ctx) {
			console.warn('⚠️ [Canvas2D] Renderer not initialized');
			return;
		}
		
		// Вызываем callback если установлен (из React компонента)
		if (this.renderCallback) {
			this.renderCallback(data);
		}
	}
	
	/**
	 * Установить callback для рендеринга
	 * Вызывается из React компонента Canvas2DRenderer
	 */
	setRenderCallback(callback: (data: RenderData) => void): void {
		this.renderCallback = callback;
	}
	
	/**
	 * Очистить ресурсы
	 */
	destroy(): void {
		console.log('🧹 [Canvas2D] Destroying Canvas 2D renderer...');
		this.canvas = null;
		this.ctx = null;
		this.renderCallback = null;
		console.log('✅ [Canvas2D] Canvas 2D renderer destroyed');
	}
	
	/**
	 * Проверить валидность контекста
	 * Canvas 2D практически никогда не теряет контекст
	 */
	isContextValid(): boolean {
		return this.ctx !== null;
	}
	
	/**
	 * Получить тип рендерера
	 */
	getType(): 'canvas2d' {
		return 'canvas2d';
	}
	
	/**
	 * Установить callback для context lost
	 * Canvas 2D не теряет контекст, метод пустой для совместимости с интерфейсом
	 */
	setContextLostCallback(_callback: () => void): void {
		// Canvas 2D context не теряется, callback не используется
	}
	
	/**
	 * Получить тайл по экранным координатам
	 * TODO: Реализовать корректный hex grid picking
	 */
	getTileAtScreenPosition(_screenX: number, _screenY: number): { x: number; y: number } | null {
		// Временная заглушка
		return null;
	}
	
	/**
	 * Изменить размер canvas
	 */
	resize(width: number, height: number): void {
		if (!this.canvas) return;
		
		// Canvas size обновляется автоматически через React
		console.log(`🔄 [Canvas2D] Resized to ${width}x${height}`);
	}
	
	/**
	 * Получить Canvas context для прямого доступа
	 * Используется в Canvas2DRenderer.tsx
	 */
	getContext(): CanvasRenderingContext2D | null {
		return this.ctx;
	}
}

