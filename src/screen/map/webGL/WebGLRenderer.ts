import * as PIXI from 'pixi.js';
import type { IMapRenderer, RenderData } from '../IMapRenderer';
import { PixiHexGrid } from './PixiHexGrid';

/**
 * WebGL рендерер карты на основе PixiJS
 * Преимущества:
 * - GPU-ускоренная отрисовка
 * - Нулевой overhead на colorization (через shaders)
 * - Высокая производительность для большого количества объектов
 */
export class WebGLRenderer implements IMapRenderer {
	private app: PIXI.Application | null = null;
	private hexGrid: PixiHexGrid | null = null;
	private contextLostCallback: (() => void) | null = null;
	private canvas: HTMLCanvasElement | null = null;
	private fogTickerAdded: boolean = false;
	
	/**
	 * Инициализировать WebGL рендерер
	 */
	async initialize(canvas: HTMLCanvasElement): Promise<boolean> {
		try {
			// console.log('🎮 [WebGL] Initializing WebGL renderer...');
			
			this.canvas = canvas;
			
			// Создание PixiJS приложения
			this.app = new PIXI.Application();
			
	const isMobile = this.isLikelyMobileDevice();
	const deviceDpr = window.devicePixelRatio || 1;
	const rendererResolution = deviceDpr;
	await this.app.init({
		canvas: canvas,
		// width/height — логические размеры. Физические будет width*resolution.
		width: canvas.width,
		height: canvas.height,
		resolution: rendererResolution,
		// autoDensity нужно, чтобы Pixi корректно выставлял физический размер canvas под resolution
		autoDensity: true,
		antialias: true,
		backgroundAlpha: 0, // Прозрачный фон, чтобы был виден мозаичный фон из MapScreen
		preserveDrawingBuffer: false,
		powerPreference: 'high-performance',
		preferWebGLVersion: 1, // Используем WebGL1 для лучшей совместимости с Safari
	});
			// Ограничение FPS снижает нагрев и постоянную загрузку GPU.
			this.app.ticker.maxFPS = isMobile ? 24 : 45;
			
			// Проверка успешности создания WebGL контекста
			if (!this.app.renderer) {
				console.error('❌ [WebGL] Failed to create renderer');
				return false;
			}
			
			// ===== ОБРАБОТКА CONTEXT LOST =====
			// В PixiJS v8 обработка context lost упрощена
			canvas.addEventListener('webglcontextlost', this.onContextLost, false);
			canvas.addEventListener('webglcontextrestored', this.onContextRestored, false);
			
			// Создание hex grid менеджера с callback для принудительной перерисовки
			this.hexGrid = new PixiHexGrid(this.app.stage, this.app.renderer, () => {
				// Принудительная перерисовка stage при обновлении таймеров
				if (this.app) {
					this.app.renderer.render(this.app.stage);
				}
			});

			// Обновление времени для "живых" шейдеров (туман и т.п.)
			// Делаем один раз, чтобы не плодить callbacks при реинициализациях.
			if (!this.fogTickerAdded) {
				this.fogTickerAdded = true;
				this.app.ticker.add(() => {
					const fogAnimated = this.hexGrid?.updateShaderTime(performance.now() / 1000);
					// Для "живого" фона нужно рендерить каждый кадр, пока fog-шейдер активен.
					if (fogAnimated && this.app) {
						this.app.renderer.render(this.app.stage);
					}
				});
			}
			
			// console.log('✅ [WebGL] WebGL renderer initialized successfully');
			// console.log(`   - Resolution: ${this.app.renderer.resolution}x`);
			
		return true;
	} catch (error) {
		console.error('❌ [WebGL] Failed to initialize:', error);
		if (error instanceof Error) {
			console.error('❌ [WebGL] Error details:', {
				name: error.name,
				message: error.message,
				stack: error.stack,
			});
		}
		return false;
	}
}
	
	/**
	 * Отрисовать карту (асинхронно загружает текстуры)
	 */
	async render(data: RenderData): Promise<void> {
		if (!this.app || !this.hexGrid) {
			console.warn('⚠️ [WebGL] Renderer not initialized');
			return;
		}
		
	// Обновляем hex grid с новыми данными (ждем загрузки текстур)
	await this.hexGrid.update(data);
	
	// PixiJS автоматически рендерит через ticker
	// Но можем вызвать вручную для синхронности
	this.app.renderer.render(this.app.stage);
	}
	
	/**
	 * Очистить ресурсы
	 */
	destroy(): void {
		// console.log('🧹 [WebGL] Destroying WebGL renderer...');
		
		// Удаляем обработчики событий
		if (this.canvas) {
			this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
			this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
		}
		
		// Уничтожаем hex grid
		if (this.hexGrid) {
			this.hexGrid.destroy();
			this.hexGrid = null;
		}
		
		// Уничтожаем PixiJS приложение
		if (this.app) {
			this.app.destroy(true, {
				children: true,
				texture: true,
				textureSource: true,
			});
			this.app = null;
		}
		
		this.canvas = null;
		this.contextLostCallback = null;
		
		// console.log('✅ [WebGL] WebGL renderer destroyed');
	}
	
	/**
	 * Проверить валидность контекста
	 */
	isContextValid(): boolean {
		if (!this.app) return false;
		
		try {
			// В PixiJS v8 просто проверяем наличие renderer
			return this.app.renderer !== null && this.app.renderer !== undefined;
		} catch {
			return false;
		}
	}
	
	/**
	 * Получить тип рендерера
	 */
	getType(): 'webgl' {
		return 'webgl';
	}
	
	/**
	 * Установить callback для context lost
	 */
	setContextLostCallback(callback: () => void): void {
		this.contextLostCallback = callback;
	}
	
	/**
	 * Получить тайл по экранным координатам
	 */
	getTileAtScreenPosition(screenX: number, screenY: number): { x: number; y: number } | null {
		if (!this.hexGrid) return null;
		return this.hexGrid.getTileAtScreenPosition(screenX, screenY);
	}

	isFogAtScreenPosition(screenX: number, screenY: number): boolean {
		if (!this.hexGrid) return false;
		return this.hexGrid.isFogAtScreenPosition(screenX, screenY);
	}

	triggerFogClickRipple(screenX: number, screenY: number): void {
		if (!this.hexGrid) return;
		this.hexGrid.triggerFogClickRipple(screenX, screenY);
	}
	
	/**
	 * Получить границы допустимой области видимости (для ограничения камеры)
	 */
	getViewportBounds(): { minX: number; maxX: number; minY: number; maxY: number } {
		if (!this.hexGrid) {
			return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
		}
		return this.hexGrid.getViewportBounds();
	}
	
	/**
	 * Изменить размер canvas
	 */
	resize(width: number, height: number): void {
		if (!this.app) return;
		
		// ВАЖНО: PixiJS renderer.resize принимает ЛОГИЧЕСКИЕ размеры
		// Физический размер canvas будет автоматически width×resolution
		this.app.renderer.resize(width, height);
		
		// console.log(`🔄 [WebGL] Resized to ${width}x${height} (physical: ${width * (window.devicePixelRatio || 1)}x${height * (window.devicePixelRatio || 1)})`);
	}
	
    /**
	 * ОПТИМИЗАЦИЯ: Быстрое обновление только view (без пересоздания спрайтов)
	 */
	updateViewOnly(viewX: number, viewY: number, viewScale: number, width: number, height: number): void {
		if (!this.app || !this.hexGrid) return;
		
		this.hexGrid.updateViewOnly(viewX, viewY, viewScale, width, height);
		this.app.renderer.render(this.app.stage);
	}
	
	/**
	 * Остановить/возобновить ticker. При переключении вкладки — останавливаем рендер,
	 * чтобы не тратить память/GPU на невидимую карту.
	 */
	setRenderLoopActive(active: boolean): void {
		if (!this.app) return;
		if (active) {
			this.app.ticker.start();
		} else {
			this.app.ticker.stop();
		}
	}
	
	
	/**
	 * Обработчик потери контекста
	 */
	private onContextLost = (event: Event) => {
		console.error('🔴 [WebGL] Context lost!');
		event.preventDefault(); // Предотвращаем default behavior
		
		// Останавливаем рендеринг
		if (this.app) {
			this.app.ticker.stop();
		}
		
		// Уведомляем родительский компонент
		if (this.contextLostCallback) {
			this.contextLostCallback();
		}
	};
	
	/**
	 * Обработчик восстановления контекста
	 */
	private onContextRestored = () => {
		// console.log('🟢 [WebGL] Context restored!');
		
		// Перезагружаем текстуры
		if (this.hexGrid) {
			this.hexGrid.reloadTextures();
		}
		
		// Возобновляем рендеринг
		if (this.app) {
			this.app.ticker.start();
		}
	};

	private isLikelyMobileDevice(): boolean {
		const ua = navigator.userAgent || '';
		const touchPoints = typeof navigator.maxTouchPoints === 'number' ? navigator.maxTouchPoints : 0;
		const mobileUA = /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua);
		return mobileUA || (touchPoints > 1 && typeof window !== 'undefined' && window.innerWidth <= 1024);
	}
}

