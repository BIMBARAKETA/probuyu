import type { IMapRenderer, RendererInitResult } from './IMapRenderer';
import { WebGLRenderer } from './webGL/WebGLRenderer';

/**
 * Менеджер рендереров
 * Управляет WebGL рендерером и обработкой context lost
 */
export class RendererManager {
	private renderer: IMapRenderer | null = null;
	private contextLostCount: number = 0;
	private readonly MAX_CONTEXT_LOST_ATTEMPTS = 3;
	
	/**
	 * Инициализировать WebGL рендерер
	 */
	async initializeRenderer(canvas: HTMLCanvasElement): Promise<RendererInitResult> {
		// console.log('🎮 [RendererManager] Initializing WebGL renderer...');
		// console.log(`   - Context lost count: ${this.contextLostCount}/${this.MAX_CONTEXT_LOST_ATTEMPTS}`);
		
		return await this.initializeWebGL(canvas);
	}
	
	/**
	 * Инициализировать WebGL рендерер
	 */
	private async initializeWebGL(canvas: HTMLCanvasElement): Promise<RendererInitResult> {
		try {
			const renderer = new WebGLRenderer();
			
			// Устанавливаем callback для context lost
			renderer.setContextLostCallback(() => {
				this.onContextLost();
			});
			
			const success = await renderer.initialize(canvas);
			
			if (success) {
				this.renderer = renderer;
				// console.log('✅ [RendererManager] WebGL renderer initialized');
				return { success: true, renderer };
			} else {
				console.error('❌ [RendererManager] WebGL initialization failed');
				return { success: false, renderer: null, error: 'WebGL initialization failed' };
			}
		} catch (error) {
			console.error('❌ [RendererManager] WebGL error:', error);
			return { success: false, renderer: null, error: String(error) };
		}
	}
	
	/**
	 * Обработчик потери контекста
	 */
	private onContextLost(): void {
		this.contextLostCount++;
		console.error(`🔴 [RendererManager] Context lost! Count: ${this.contextLostCount}/${this.MAX_CONTEXT_LOST_ATTEMPTS}`);
		
		if (this.contextLostCount >= this.MAX_CONTEXT_LOST_ATTEMPTS) {
			console.error('🚨 [RendererManager] Max context loss reached');
		}
	}
	
	/**
	 * Получить текущий рендерер
	 */
	getRenderer(): IMapRenderer | null {
		return this.renderer;
	}
	
	/**
	 * Получить тип текущего рендерера
	 */
	getRendererType(): 'webgl' | 'canvas2d' | null {
		return this.renderer?.getType() ?? null;
	}
	
	/**
	 * Очистить ресурсы
	 */
	destroy(): void {
		if (this.renderer) {
			this.renderer.destroy();
			this.renderer = null;
		}
	}
	
	/**
	 * Проверить здоровье рендерера
	 * Вызывается периодически для мониторинга
	 */
	checkHealth(): boolean {
		if (!this.renderer) return false;
		return this.renderer.isContextValid();
	}
	
	/**
	 * Сбросить счетчик context lost
	 * Может использоваться для тестирования или после обновления драйверов
	 */
	resetContextLostCount(): void {
		this.contextLostCount = 0;
		// console.log('🔄 [RendererManager] Context lost count reset');
	}
}

