import * as PIXI from 'pixi.js';

/**
 * Pixel-perfect colorization filter для PixiJS v8
 * Применяет цветовой оттенок только к непрозрачным пикселям
 */
export class ColorTintFilter extends PIXI.Filter {
	/**
	 * @param color - Цвет в hex формате (0xRRGGBB)
	 * @param strength - Сила оттенка (0.0 - 1.0)
	 */
	constructor(color: number = 0xFFFFFF, strength: number = 0.4) {
		// Конвертируем hex в RGB (0-1)
		const r = ((color >> 16) & 0xFF) / 255;
		const g = ((color >> 8) & 0xFF) / 255;
		const b = (color & 0xFF) / 255;
		
		// Fragment shader для colorization
		const fragmentSrc = `
			precision mediump float;
			
			varying vec2 vTextureCoord;
			uniform sampler2D uTexture;
			uniform vec3 uTintColor;
			uniform float uTintStrength;
			
			void main(void) {
				// Получаем цвет пикселя из текстуры
				vec4 texColor = texture2D(uTexture, vTextureCoord);
				
				// Если пиксель прозрачный - не применяем тинт
				if (texColor.a == 0.0) {
					gl_FragColor = texColor;
					return;
				}
				
				// Применяем tint к непрозрачным пикселям
				vec3 tintedColor = mix(texColor.rgb, uTintColor, uTintStrength);
				gl_FragColor = vec4(tintedColor, texColor.a);
			}
		`;
		
		// Vertex shader (стандартный для PixiJS)
		const vertexSrc = `
			attribute vec2 aPosition;
			
			uniform mat3 projectionMatrix;
			uniform mat3 translationMatrix;
			uniform mat3 uTextureTransform;
			
			varying vec2 vTextureCoord;
			
			void main() {
				gl_Position = vec4((projectionMatrix * translationMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
				vTextureCoord = (uTextureTransform * vec3(aPosition, 1.0)).xy;
			}
		`;
		
		super({
			glProgram: PIXI.GlProgram.from({
				vertex: vertexSrc,
				fragment: fragmentSrc,
			}),
			resources: {
				tintUniforms: {
					uTintColor: { value: new Float32Array([r, g, b]), type: 'vec3<f32>' },
					uTintStrength: { value: strength, type: 'f32' },
				},
			},
		});
		
		// console.log(`🎨 [ColorTintFilter] Created with color: 0x${color.toString(16).padStart(6, '0')}, strength: ${strength}`);
	}
	
	/**
	 * Установить цвет оттенка
	 */
	setColor(color: number): void {
		const r = ((color >> 16) & 0xFF) / 255;
		const g = ((color >> 8) & 0xFF) / 255;
		const b = (color & 0xFF) / 255;
		
		const uniforms = this.resources.tintUniforms.uniforms;
		uniforms.uTintColor = new Float32Array([r, g, b]);
		// console.log(`🎨 [ColorTintFilter] setColor: 0x${color.toString(16).padStart(6, '0')}`);
	}
	
	/**
	 * Установить силу оттенка
	 */
	setStrength(strength: number): void {
		const uniforms = this.resources.tintUniforms.uniforms;
		uniforms.uTintStrength = strength;
		// console.log(`🎨 [ColorTintFilter] setStrength: ${strength}`);
	}
}
