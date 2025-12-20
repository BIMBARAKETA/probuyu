import * as PIXI from 'pixi.js';

/**
 * Фильтр для отрисовки фракционной границы.
 * Исправлено: разделение систем координат для атласов и локальной формы.
 */

let borderProgram: PIXI.GlProgram | null = null;

export class BorderTintFilter extends PIXI.Filter {
	constructor(color: number = 0xFFFFFF, strength: number = 0.8) {
		const r = ((color >> 16) & 0xFF) / 255;
		const g = ((color >> 8) & 0xFF) / 255;
		const b = (color & 0xFF) / 255;

		if (!borderProgram) {
			borderProgram = PIXI.GlProgram.from({
				vertex: `
					attribute vec2 aPosition;
					varying vec2 vTextureCoord;
					varying vec2 vFilterCoord;
					uniform mat3 projectionMatrix;
					uniform mat3 uFilterMatrix;

					void main(void)
					{
						gl_Position = vec4((projectionMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
						// vFilterCoord для выборки из атласа
						vFilterCoord = (vec3(aPosition, 1.0) * uFilterMatrix).xy;
						// vTextureCoord (0..1) для формы гексагона
						vTextureCoord = aPosition * 0.5 + 0.5;
					}
				`,
				fragment: `
					precision mediump float;
					varying vec2 vTextureCoord;
					varying vec2 vFilterCoord;
					uniform sampler2D uSampler;
					uniform vec3 uTintColor;
					uniform float uStrength;

					float sdHexagon(vec2 p, float r) {
						const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
						p = abs(p);
						p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
						p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
						return length(p) * sign(p.y);
					}

					void main(void) {
						// Берем цвет из атласа
						vec4 texColor = texture2D(uSampler, vFilterCoord);
						
						if (texColor.a < 0.01) {
							discard;
						}

						// Математика гексагона в локальных координатах (всегда центрировано)
						vec2 p = vTextureCoord - 0.5;
						p.x *= 1.476; // 62/42

						float d = sdHexagon(p, 0.47);
						float borderMask = smoothstep(-0.18, -0.02, d);

						vec3 tinted = texColor.rgb * uTintColor;
						gl_FragColor = vec4(mix(texColor.rgb, tinted, borderMask * uStrength), texColor.a);
					}
				`
			});
		}

		super({
			glProgram: borderProgram,
			resources: {
				tintUniforms: {
					uTintColor: { value: new Float32Array([r, g, b]), type: 'vec3<f32>' },
					uStrength: { value: strength, type: 'f32' },
				}
			}
		});
	}
}
