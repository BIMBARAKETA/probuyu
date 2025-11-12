// Draw capital icon
export function drawCapital(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, img: HTMLImageElement) {
	// Preserve aspect ratio of the SVG but make it larger to fit tightly
	const imgAspectRatio = img.naturalWidth / img.naturalHeight;
	const targetAspectRatio = width / height;
	
	// Scale factor to make capital larger (1.5x the hex size)
	const scaleFactor = 1.8;
	const targetWidth = width * scaleFactor;
	const targetHeight = height * scaleFactor;
	
	let drawWidth, drawHeight;
	
	if (imgAspectRatio > targetAspectRatio) {
		// Image is wider than target, fit by width
		drawWidth = targetWidth;
		drawHeight = targetWidth / imgAspectRatio;
	} else {
		// Image is taller than target, fit by height
		drawHeight = targetHeight;
		drawWidth = targetHeight * imgAspectRatio;
	}
	
	const capitalX = x - drawWidth / 2 + 1.5;
	const capitalY = y - drawHeight / 2 - 15.5; // Поднимаем на 15 пикселей выше
	
	ctx.drawImage(img, capitalX, capitalY, drawWidth, drawHeight);
}
