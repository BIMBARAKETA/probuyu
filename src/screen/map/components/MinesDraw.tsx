// Draw mine icon
export function drawMine(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, img: HTMLImageElement) {
	const mineSize = Math.min(width, height) * 0.6; // Mine size is 60% of hex size
	const mineX = x - mineSize / 2;
	const mineY = y - mineSize / 2;
	
	ctx.drawImage(img, mineX, mineY, mineSize, mineSize);
}
