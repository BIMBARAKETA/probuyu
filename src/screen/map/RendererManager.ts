import type { IMapRenderer, RendererInitResult } from './IMapRenderer';
import { WebGLRenderer } from './webGL/WebGLRenderer';
import { Canvas2DRendererWrapper } from './canvas2d_outdated/Canvas2DRendererWrapper';

/**
 * Менеджер рендереров
 * Управляет выбором рендерера, fallback'ом и обработкой context lost
 */
export class RendererManager {
	private renderer: IMapRenderer | null = null;
	private contextLostCount: number = 0;
	private readonly MAX_CONTEXT_LOST_ATTEMPTS = 3;
	private preferredRenderer: 'webgl' | 'canvas2d' | null = null;
	
	constructor() {
		// Загружаем сохраненные настройки
		const saved = localStorage.getItem('preferredRenderer');
		if (saved === 'canvas2d' || saved === 'webgl') {
			this.preferredRenderer = saved;
			console.log(`💾 [RendererManager] Loaded preferred renderer: ${saved}`);
		}
	}
	
	/**
	 * Инициализировать рендерер с fallback стратегией
	 */
	async initializeRenderer(canvas: HTMLCanvasElement): Promise<RendererInitResult> {
		console.log('🎮 [RendererManager] Initializing renderer...');
		console.log(`   - Context lost count: ${this.contextLostCount}/${this.MAX_CONTEXT_LOST_ATTEMPTS}`);
		console.log(`   - Preferred renderer: ${this.preferredRenderer || 'auto'}`);
		
		// Если пользователь явно выбрал Canvas 2D - используем его
		if (this.preferredRenderer === 'canvas2d') {
			console.log('📌 [RendererManager] User preference: Canvas 2D');
			return await this.initializeCanvas2D(canvas);
		}
		
		// Если было слишком много context lost - переходим на Canvas 2D
		if (this.contextLostCount >= this.MAX_CONTEXT_LOST_ATTEMPTS) {
			console.warn(`⚠️ [RendererManager] Too many context losses (${this.contextLostCount}), forcing Canvas 2D`);
			this.savePreferredRenderer('canvas2d');
			return await this.initializeCanvas2D(canvas);
		}
		
		// Пробуем WebGL
		console.log('🎯 [RendererManager] Attempting WebGL...');
		const webglResult = await this.initializeWebGL(canvas);
		
		if (webglResult.success) {
			return webglResult;
		}
		
		// WebGL не сработал - fallback на Canvas 2D
		console.warn('⚠️ [RendererManager] WebGL failed, falling back to Canvas 2D');
		return await this.initializeCanvas2D(canvas);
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
				console.log('✅ [RendererManager] WebGL renderer initialized');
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
	 * Инициализировать Canvas 2D рендерер
	 */
	private async initializeCanvas2D(canvas: HTMLCanvasElement): Promise<RendererInitResult> {
		try {
			const renderer = new Canvas2DRendererWrapper();
			const success = await renderer.initialize(canvas);
			
			if (success) {
				this.renderer = renderer;
				console.log('✅ [RendererManager] Canvas 2D renderer initialized');
				return { success: true, renderer };
			} else {
				console.error('❌ [RendererManager] Canvas 2D initialization failed');
				return { success: false, renderer: null, error: 'Canvas 2D initialization failed' };
			}
		} catch (error) {
			console.error('❌ [RendererManager] Canvas 2D error:', error);
			return { success: false, renderer: null, error: String(error) };
		}
	}
	
	/**
	 * Обработчик потери контекста
	 */
	private onContextLost(): void {
		this.contextLostCount++;
		console.error(`🔴 [RendererManager] Context lost! Count: ${this.contextLostCount}/${this.MAX_CONTEXT_LOST_ATTEMPTS}`);
		
		// Если достигли лимита - сохраняем предпочтение Canvas 2D
		if (this.contextLostCount >= this.MAX_CONTEXT_LOST_ATTEMPTS) {
			console.error('🚨 [RendererManager] Max context loss reached, permanently switching to Canvas 2D');
			this.savePreferredRenderer('canvas2d');
		}
	}
	
	/**
	 * Сохранить предпочитаемый рендерер в localStorage
	 */
	private savePreferredRenderer(type: 'webgl' | 'canvas2d'): void {
		this.preferredRenderer = type;
		localStorage.setItem('preferredRenderer', type);
		console.log(`💾 [RendererManager] Saved preferred renderer: ${type}`);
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
		console.log('🔄 [RendererManager] Context lost count reset');
	}
	
	/**
	 * Принудительно переключиться на Canvas 2D
	 * Используется для тестирования или по запросу пользователя
	 */
	async forceCanvas2D(canvas: HTMLCanvasElement): Promise<boolean> {
		console.log('🔄 [RendererManager] Forcing Canvas 2D renderer...');
		
		// Уничтожаем текущий рендерер
		if (this.renderer) {
			this.renderer.destroy();
		}
		
		// Сохраняем предпочтение
		this.savePreferredRenderer('canvas2d');
		
		// Инициализируем Canvas 2D
		const result = await this.initializeCanvas2D(canvas);
		return result.success;
	}
}

