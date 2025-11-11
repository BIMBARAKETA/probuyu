// Отрисовка тайлов с текстурами

// Тип для текстур (HTMLImageElement или ImageBitmap для GPU-ускорения)
export type TextureImage = HTMLImageElement | ImageBitmap;

// Helper для получения размеров текстуры
function getTextureSize(texture: TextureImage): { width: number; height: number } {
	if (texture instanceof HTMLImageElement) {
		return { width: texture.naturalWidth, height: texture.naturalHeight };
	} else {
		// ImageBitmap
		return { width: texture.width, height: texture.height };
	}
}

/**
 * Отрисовать тайл с WebP текстурой (PNG/ImageBitmap)
 * @param ctx Canvas context
 * @param x Центр X тайла
 * @param y Центр Y тайла
 * @param width Ширина тайла
 * @param height Высота тайла
 * @param texture Загруженное изображение текстуры (HTMLImageElement или ImageBitmap)
 */
export function drawTileTexture(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	texture: TextureImage
) {
	ctx.save();
	
	// Перемещаемся в центр тайла
	ctx.translate(x, y);
	
	// Вычисляем размер тайла с увеличением
	const baseScale = 1.5;
	const targetSize = Math.max(width, height) * baseScale;
	
	// Вычисляем aspect ratio исходного изображения
	const { width: imgWidth, height: imgHeight } = getTextureSize(texture);
	const imageAspectRatio = imgWidth / imgHeight;
	
	// Масштабируем текстуру с сохранением пропорций
	let textureWidth: number;
	let textureHeight: number;
	
	if (imageAspectRatio >= 1) {
		// Горизонтальное или квадратное изображение
		textureWidth = targetSize;
		textureHeight = targetSize / imageAspectRatio;
	} else {
		// Вертикальное изображение
		textureHeight = targetSize;
		textureWidth = targetSize * imageAspectRatio;
	}
	
	// Рисуем текстуру от центра с сохранением пропорций
	ctx.drawImage(
		texture,
		-textureWidth / 2,
		-textureHeight / 2,
		textureWidth,
		textureHeight
	);
	
	ctx.restore();
}

/**
 * Отрисовать тайл с WebP текстурой и цветовым фильтром (tint) для фракций
 * Использует globalCompositeOperation 'source-atop' для аппаратно ускоренного tinting
 * @param ctx Canvas context
 * @param x Центр X тайла
 * @param y Центр Y тайла
 * @param width Ширина тайла
 * @param height Высота тайла
 * @param texture Загруженное изображение текстуры (HTMLImageElement или ImageBitmap)
 * @param tintColor HEX цвет для окрашивания (например '#9A82A2')
 * @param tintStrength Сила окрашивания от 0.0 до 1.0 (рекомендуется 0.3-0.5)
 */
export function drawTileTextureWithTint(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	texture: TextureImage,
	tintColor: string,
	tintStrength: number = 0.4
) {
	ctx.save();
	
	// Перемещаемся в центр тайла
	ctx.translate(x, y);
	
	// Вычисляем размер тайла с увеличением
	const baseScale = 1.5;
	const targetSize = Math.max(width, height) * baseScale;
	
	// Вычисляем aspect ratio исходного изображения
	const { width: imgWidth, height: imgHeight } = getTextureSize(texture);
	const imageAspectRatio = imgWidth / imgHeight;
	
	// Масштабируем текстуру с сохранением пропорций
	let textureWidth: number;
	let textureHeight: number;
	
	if (imageAspectRatio >= 1) {
		// Горизонтальное или квадратное изображение
		textureWidth = targetSize;
		textureHeight = targetSize / imageAspectRatio;
	} else {
		// Вертикальное изображение
		textureHeight = targetSize;
		textureWidth = targetSize * imageAspectRatio;
	}
	
	const offsetX = -textureWidth / 2;
	const offsetY = -textureHeight / 2;
	
	// МЕТОД БЕЗ ВРЕМЕННОГО CANVAS - максимальная производительность
	
	// 1. Рисуем оригинальную текстуру
	ctx.drawImage(
		texture,
		offsetX,
		offsetY,
		textureWidth,
		textureHeight
	);
	
	// 2. Применяем source-atop для наложения цвета ТОЛЬКО на непрозрачные пиксели
	// source-atop: новый контент рисуется только там, где есть существующий контент
	ctx.globalCompositeOperation = 'source-atop';
	ctx.globalAlpha = tintStrength;
	ctx.fillStyle = tintColor;
	ctx.fillRect(offsetX, offsetY, textureWidth, textureHeight);
	
	// 3. Восстанавливаем режим по умолчанию
	ctx.globalCompositeOperation = 'source-over';
	ctx.globalAlpha = 1.0;
	
	ctx.restore();
}

/**
 * Отрисовать столицу с WebP текстурой
 * @param ctx Canvas context
 * @param x Центр X тайла
 * @param y Центр Y тайла
 * @param width Ширина тайла
 * @param height Высота тайла
 * @param texture Загруженное изображение текстуры столицы (HTMLImageElement или ImageBitmap)
 */
export function drawCapitalTexture(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	texture: TextureImage
) {
	ctx.save();
	
	// Перемещаемся в центр тайла
	ctx.translate(x, y);
	
	// Столицы рисуем того же размера что и обычные тайлы
	const baseScale = 1.5;
	const targetSize = Math.max(width, height) * baseScale;
	
	// Вычисляем aspect ratio исходного изображения
	const { width: imgWidth, height: imgHeight } = getTextureSize(texture);
	const imageAspectRatio = imgWidth / imgHeight;
	
	// Масштабируем текстуру с сохранением пропорций
	let textureWidth: number;
	let textureHeight: number;
	
	if (imageAspectRatio >= 1) {
		// Горизонтальное или квадратное изображение
		textureWidth = targetSize;
		textureHeight = targetSize / imageAspectRatio;
	} else {
		// Вертикальное изображение
		textureHeight = targetSize;
		textureWidth = targetSize * imageAspectRatio;
	}
	
	// Рисуем текстуру от центра с сохранением пропорций
	ctx.drawImage(
		texture,
		-textureWidth / 2,
		-textureHeight / 2,
		textureWidth,
		textureHeight
	);
	
	ctx.restore();
}

