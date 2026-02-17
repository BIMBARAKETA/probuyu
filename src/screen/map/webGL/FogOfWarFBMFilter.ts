import * as PIXI from 'pixi.js';

/**
 * Живой туман войны (FBM + domain warping) для PixiJS v8.
 *
 * Идея:
 * - Берём входную текстуру (обычно это ваш `fog.webp`).
 * - На GPU генерируем «дышащий» шум (fbm), который слегка "варпит" UV и модулирует alpha/цвет.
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
};

export class FogOfWarFBMFilter extends PIXI.Filter {
	constructor(options: FogOfWarFBMFilterOptions = {}) {
		const {
			color = 0x0a0f18,
			alpha = 0.95,
			noiseScale = 3.0,
			speed = 0.35,
			warpStrength = 0.85,
			contrast = 1.35,
			grayDepth = 0.35,
			useInputAlpha = false,
		} = options;

		const r = ((color >> 16) & 0xff) / 255;
		const g = ((color >> 8) & 0xff) / 255;
		const b = (color & 0xff) / 255;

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

			// Fragment shader: fbm + domain warping.
			// ВАЖНО: это "чистый" процедурный эффект, без второй mask-текстуры (проще подключить сразу).
			// Если захотите следующий шаг (mask видимости) — добавим sampler2D uVisibilityMask и порог/softness.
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

				// --- hash / noise ---
				float hash12(vec2 p) {
					// достаточно быстрый хеш для mediump
					vec3 p3  = fract(vec3(p.xyx) * 0.1031);
					p3 += dot(p3, p3.yzx + 33.33);
					return fract((p3.x + p3.y) * p3.z);
				}

				float noise(vec2 p) {
					vec2 i = floor(p);
					vec2 f = fract(p);

					// smooth interpolation
					vec2 u = f * f * (3.0 - 2.0 * f);

					float a = hash12(i + vec2(0.0, 0.0));
					float b = hash12(i + vec2(1.0, 0.0));
					float c = hash12(i + vec2(0.0, 1.0));
					float d = hash12(i + vec2(1.0, 1.0));

					return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
				}

				float fbm(vec2 p) {
					float v = 0.0;
					float a = 0.5;
					// 5 октав — баланс красоты/стоимости для WebGL1
					for (int i = 0; i < 5; i++) {
						v += a * noise(p);
						p = p * 2.02 + vec2(17.23, 9.21);
						a *= 0.5;
					}
					return v;
				}

				void main(void) {
					vec2 uv = vTextureCoord;
					float t = uTime * uSpeed;

					// Переводим screen-space фильтр в world-space, чтобы шум "ехал" вместе с картой.
					// screenPx: координата текущего пикселя в экранном пространстве.
					vec2 screenPx = uv * uOverlaySize + uOverlayOffset;
					// worldPx: координата в мировом пространстве карты (обратная трансформация камеры).
					vec2 worldPx = (screenPx + uViewOffset) / max(uViewScale, 0.0001);
					// Масштаб для world-space шума: подобран так, чтобы сохранить близкую плотность узора.
					vec2 p = worldPx * (uNoiseScale * 0.0005);

					// Domain warp (2 независимых fbm для смещения)
					float w1 = fbm(p + vec2(t, -t));
					float w2 = fbm(p + vec2(-t * 0.8, t * 1.1));
					vec2 warp = (vec2(w1, w2) - 0.5) * uWarpStrength;

					// Итоговый "туман"
					float fogN = fbm(p + warp + vec2(t * 0.6, t * 0.4));
					// Добавляем вторую деталь, чтобы движение было более "живым".
					float fogDetail = fbm(p * 1.85 - warp * 0.4 + vec2(-t * 0.35, t * 0.25));
					fogN = mix(fogN, fogDetail, 0.38);

					// Контраст (делаем "вязкость" и более читаемые облака)
					fogN = pow(clamp(fogN, 0.0, 1.0), uContrast);
					fogN = smoothstep(0.12, 0.96, fogN);

					// Немного смещаем UV для живого "переливания" текстуры.
					// Сдвиг маленький, иначе будет сильное размазывание.
					vec2 uv2 = uv + warp * 0.02;
					vec4 tex = texture2D(uSampler, uv2);

					// Для fullscreen режима можем игнорировать input alpha,
					// а для boundary-режима — использовать её как маску.
					float maskA = mix(1.0, tex.a, clamp(uUseInputAlpha, 0.0, 1.0));

					// Полностью управляемая alpha без шумовой модуляции:
					// прозрачность задаётся только uFogAlpha (+ входной mask alpha при необходимости).
					float a = uFogAlpha * maskA;
					// Анимация идёт через яркость цвета:
					// оставляем туман белым, но с более читаемым динамическим серым рисунком.
					float minShade = 1.0 - clamp(uGrayDepth, 0.0, 1.0) * 0.70;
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

		super({
			glProgram: fogProgram,
			resources: {
				fogUniforms: {
					uTime: { value: 0, type: 'f32' },
					uFogColor: { value: new Float32Array([r, g, b]), type: 'vec3<f32>' },
					uFogAlpha: { value: alpha, type: 'f32' },
					uNoiseScale: { value: noiseScale, type: 'f32' },
					uSpeed: { value: speed, type: 'f32' },
					uWarpStrength: { value: warpStrength, type: 'f32' },
					uContrast: { value: contrast, type: 'f32' },
					uGrayDepth: { value: grayDepth, type: 'f32' },
					uUseInputAlpha: { value: useInputAlpha ? 1 : 0, type: 'f32' },
					uViewOffset: { value: new Float32Array([0, 0]), type: 'vec2<f32>' },
					uViewScale: { value: 1, type: 'f32' },
					uOverlaySize: { value: new Float32Array([1, 1]), type: 'vec2<f32>' },
					uOverlayOffset: { value: new Float32Array([0, 0]), type: 'vec2<f32>' },
				},
			},
		});

		// Чуть расширяем область фильтра, т.к. UV варп может "подъедать" края.
		this.padding = 8;
	}

	/**
	 * Обновлять из ticker: `filter.setTime(performance.now()/1000)`
	 */
	setTime(timeSeconds: number): void {
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uTime = timeSeconds;
	}

	setColor(color: number): void {
		const r = ((color >> 16) & 0xff) / 255;
		const g = ((color >> 8) & 0xff) / 255;
		const b = (color & 0xff) / 255;
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uFogColor = new Float32Array([r, g, b]);
	}

	setAlpha(alpha: number): void {
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uFogAlpha = alpha;
	}

	setNoiseScale(scale: number): void {
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uNoiseScale = scale;
	}

	setSpeed(speed: number): void {
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uSpeed = speed;
	}

	setWarpStrength(strength: number): void {
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uWarpStrength = strength;
	}

	setContrast(contrast: number): void {
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uContrast = contrast;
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
		const uniforms = (this.resources as any).fogUniforms.uniforms;
		uniforms.uViewOffset = new Float32Array([viewX, viewY]);
		uniforms.uViewScale = viewScale;
		uniforms.uOverlaySize = new Float32Array([overlayWidth, overlayHeight]);
		uniforms.uOverlayOffset = new Float32Array([overlayOffsetX, overlayOffsetY]);
	}
}


