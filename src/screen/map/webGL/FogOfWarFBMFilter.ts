import * as PIXI from 'pixi.js';

/**
 * Живой туман войны в стиле "облачков" для PixiJS v8.
 *
 * Идея:
 * - Используем входную текстуру тумана как облачный паттерн.
 * - В шейдере смешиваем 2 скроллящихся слоя этой текстуры.
 * - Без atlas и сложного procedural noise, чтобы исключить квадраты/полосы.
 *
 * Мини-использование (самый простой способ посмотреть эффект):
 *
 * ```ts
 * import * as PIXI from 'pixi.js';
 * import { FogOfWarFBMFilter } from './FogOfWarFBMFilter';
 *
 * const fogTexture = await PIXI.Assets.load(fogUrl) as PIXI.Texture;
 * const fogSprite = new PIXI.Sprite(fogTexture);
 * fogSprite.anchor.set(0.5);
 * fogSprite.position.set(400, 300);
 * fogSprite.scale.set(4); // чтобы шум был заметнее
 *
 * const fogFilter = new FogOfWarFBMFilter();
 * fogSprite.filters = [fogFilter];
 *
 * app.stage.addChild(fogSprite);
 * app.ticker.add(() => fogFilter.setTime(performance.now() / 1000));
 * ```
 *
 * Под "настоящий" туман войны:
 * - Сейчас ваш проект заменяет скрытые тайлы на `fog.webp` по-тайлово.
 * - Этот фильтр можно повесить на те fog-спрайты (или на отдельный слой с fog-спрайтами),
 *   чтобы туман перестал быть статичным.
 */

let fogProgram: PIXI.GlProgram | null = null;

export type FogOfWarFBMFilterOptions = {
	/**
	 * Базовый цвет тумана (поверх входной текстуры).
	 * 0xRRGGBB
	 */
	color?: number;
	/**
	 * Общая прозрачность тумана (0..1).
	 */
	alpha?: number;
	/**
	 * Масштаб шума: больше = "мельче" детали, меньше = крупнее облака.
	 */
	noiseScale?: number;
	/**
	 * Скорость анимации (влияет на uTime).
	 */
	speed?: number;
	/**
	 * Сила "варпа" (как сильно искажаем UV).
	 */
	warpStrength?: number;
	/**
	 * Контраст тумана (0.5..3.0 обычно).
	 */
	contrast?: number;
	/**
	 * Глубина "серых пятен" относительно базового цвета (0..1).
	 * 0 = почти ровный цвет, 1 = сильный контраст.
	 */
	grayDepth?: number;
	/**
	 * Использовать входную alpha как маску (для локальных/граничных слоёв).
	 * false = fullscreen стиль, true = ограничение формой входной геометрии.
	 */
	useInputAlpha?: boolean;
	/**
	 * Внутреннее resolution фильтра (1.0 = нативно).
	 * Можно задать вручную для тонкой настройки.
	 */
	filterResolution?: number;
};

export class FogOfWarFBMFilter extends PIXI.Filter {
	private fogUniforms: any;
	private fogColorVec: Float32Array;
	private viewOffsetVec: Float32Array;
	private overlaySizeVec: Float32Array;
	private overlayOffsetVec: Float32Array;

	constructor(options: FogOfWarFBMFilterOptions = {}) {
		const {
			color = 0x0f1826,
			alpha = 0.42,
			noiseScale = 3.6,
			speed = 0.55,
			warpStrength = 0.85,
			contrast = 1.25,
			grayDepth = 0.3,
			useInputAlpha = false,
			filterResolution,
		} = options;

		const r = ((color >> 16) & 0xff) / 255;
		const g = ((color >> 8) & 0xff) / 255;
		const b = (color & 0xff) / 255;
		const resolvedFilterResolution = filterResolution ?? 0.5;

		if (!fogProgram) {
			// Vertex shader для Pixi Filter pipeline (порт из встроенных фильтров Pixi v8, GLSL1):
			// - aPosition приходит как 0..1 в пределах output frame
			// - uOutputFrame/uOutputTexture/uInputSize приходят от FilterSystem
			// - vTextureCoord получается корректным для сэмплинга uSampler
			const vertexSrc = `
				attribute vec2 aPosition;

				uniform vec4 uInputSize;
				uniform vec4 uOutputFrame;
				uniform vec4 uOutputTexture;

				varying vec2 vTextureCoord;

				vec4 filterVertexPosition(void)
				{
					vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
					
					position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
					position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

					return vec4(position, 0.0, 1.0);
				}

				vec2 filterTextureCoord(void)
				{
					return aPosition * (uOutputFrame.zw * uInputSize.zw);
				}

				void main(void)
				{
					gl_Position = filterVertexPosition();
					vTextureCoord = filterTextureCoord();
				}
			`;

			const fragmentSrc = `
				precision mediump float;

				varying vec2 vTextureCoord;
				// PixiJS Filter input
				uniform sampler2D uSampler;

				uniform float uTime;
				uniform vec3 uFogColor;
				uniform float uFogAlpha;
				uniform float uNoiseScale;
				uniform float uSpeed;
				uniform float uWarpStrength;
				uniform float uContrast;
				uniform float uGrayDepth;
				uniform float uUseInputAlpha;
				uniform vec2 uViewOffset;
				uniform float uViewScale;
				uniform vec2 uOverlaySize;
				uniform vec2 uOverlayOffset;

				void main(void) {
					vec2 uv = vTextureCoord;
					float t = uTime;

					// Простая "живая" анимация без облачного рисунка.
					float pulseA = 0.5 + 0.5 * sin(t * uSpeed * 0.70);
					float pulseB = 0.5 + 0.5 * sin(t * uSpeed * 1.13 + 1.7);
					float fogN = mix(pulseA, pulseB, 0.35);
					fogN = clamp((fogN - 0.5) * uContrast + 0.5, 0.0, 1.0);
					fogN = smoothstep(0.12, 0.95, fogN);

					vec4 tex = texture2D(uSampler, uv);

					float maskA = mix(1.0, tex.a, clamp(uUseInputAlpha, 0.0, 1.0));
					// Явно держим туман полупрозрачным.
					float a = uFogAlpha * mix(0.32, 0.46, fogN) * maskA;
					float minShade = 1.0 - clamp(uGrayDepth, 0.0, 1.0) * 0.82;
					float shade = mix(minShade, 1.0, fogN);
					vec3 col = uFogColor * shade;

					gl_FragColor = vec4(col, a);
				}
			`;

			fogProgram = PIXI.GlProgram.from({
				vertex: vertexSrc,
				fragment: fragmentSrc,
			});
		}

		const fogColorVec = new Float32Array([r, g, b]);
		const viewOffsetVec = new Float32Array([0, 0]);
		const overlaySizeVec = new Float32Array([1, 1]);
		const overlayOffsetVec = new Float32Array([0, 0]);

		super({
			glProgram: fogProgram,
			resources: {
				fogUniforms: {
					uTime: { value: 0, type: 'f32' },
					uFogColor: { value: fogColorVec, type: 'vec3<f32>' },
					uFogAlpha: { value: alpha, type: 'f32' },
					uNoiseScale: { value: noiseScale, type: 'f32' },
					uSpeed: { value: speed, type: 'f32' },
					uWarpStrength: { value: warpStrength, type: 'f32' },
					uContrast: { value: contrast, type: 'f32' },
					uGrayDepth: { value: grayDepth, type: 'f32' },
					uUseInputAlpha: { value: useInputAlpha ? 1 : 0, type: 'f32' },
					uViewOffset: { value: viewOffsetVec, type: 'vec2<f32>' },
					uViewScale: { value: 1, type: 'f32' },
					uOverlaySize: { value: overlaySizeVec, type: 'vec2<f32>' },
					uOverlayOffset: { value: overlayOffsetVec, type: 'vec2<f32>' },
				},
			},
		});
		this.fogColorVec = fogColorVec;
		this.viewOffsetVec = viewOffsetVec;
		this.overlaySizeVec = overlaySizeVec;
		this.overlayOffsetVec = overlayOffsetVec;
		this.fogUniforms = (this.resources as any).fogUniforms.uniforms;
		this.resolution = resolvedFilterResolution;

		// Небольшой запас под flow-смещение UV.
		this.padding = 4;
	}

	/**
	 * Обновлять из ticker: `filter.setTime(performance.now()/1000)`
	 */
	setTime(timeSeconds: number): void {
		// На мобильных mediump float быстро теряет дробную точность на больших значениях времени,
		// из-за чего анимация может визуально "замерзать". Держим время в компактном диапазоне.
		this.fogUniforms.uTime = timeSeconds % 2048;
	}

	setColor(color: number): void {
		const r = ((color >> 16) & 0xff) / 255;
		const g = ((color >> 8) & 0xff) / 255;
		const b = (color & 0xff) / 255;
		this.fogColorVec[0] = r;
		this.fogColorVec[1] = g;
		this.fogColorVec[2] = b;
	}

	setAlpha(alpha: number): void {
		this.fogUniforms.uFogAlpha = alpha;
	}

	setNoiseScale(scale: number): void {
		this.fogUniforms.uNoiseScale = scale;
	}

	setSpeed(speed: number): void {
		this.fogUniforms.uSpeed = speed;
	}

	setWarpStrength(strength: number): void {
		this.fogUniforms.uWarpStrength = strength;
	}

	setContrast(contrast: number): void {
		this.fogUniforms.uContrast = contrast;
	}

	setViewportTransform(
		viewX: number,
		viewY: number,
		viewScale: number,
		overlayWidth: number,
		overlayHeight: number,
		overlayOffsetX: number,
		overlayOffsetY: number
	): void {
		this.viewOffsetVec[0] = viewX;
		this.viewOffsetVec[1] = viewY;
		this.fogUniforms.uViewScale = viewScale;
		this.overlaySizeVec[0] = overlayWidth;
		this.overlaySizeVec[1] = overlayHeight;
		this.overlayOffsetVec[0] = overlayOffsetX;
		this.overlayOffsetVec[1] = overlayOffsetY;
	}

}


