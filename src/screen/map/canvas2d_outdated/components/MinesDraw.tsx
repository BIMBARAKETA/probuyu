// Draw mine icon with special handling for improved_mine (crop vertically instead of scaling)
export function drawMine(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, img: HTMLImageElement) {
	const mineSize = Math.min(width, height) * 1.2;
	const mineX = x - mineSize / 2;
	const mineY = y - mineSize / 2 - 13;
	
	// Check if this is improved_mine (typically has different aspect ratio)
	const isImprovedMine = img.src.includes('improved_mine');
	
	if (isImprovedMine) {
		// For improved_mine: crop to square from center, preserving aspect ratio
		const originalAspectRatio = img.naturalWidth / img.naturalHeight;
		
		if (originalAspectRatio > 1) {
			// Image is wider than tall - crop left and right to make square
			const sourceHeight = img.naturalHeight; // Keep full height
			const sourceWidth = img.naturalHeight;  // Make width = height (square crop)
			const sourceX = (img.naturalWidth - sourceWidth) / 2; // Center horizontally
			
			ctx.drawImage(
				img,
				sourceX, 0, sourceWidth, sourceHeight, // Source: square crop from center
				mineX, mineY, mineSize, mineSize       // Destination: square
			);
		} else if (originalAspectRatio < 1) {
			// Image is taller than wide - crop 30% from top, 70% from bottom
			const sourceWidth = img.naturalWidth;   // Keep full width
			const sourceHeight = img.naturalWidth;  // Make height = width (square crop)
			const totalCrop = img.naturalHeight - sourceHeight; // Total pixels to crop
			const cropFromTop = totalCrop * 0.3;   // 30% from top
			const sourceY = cropFromTop; // Start position (skip 30% from top)
			
			ctx.drawImage(
				img,
				0, sourceY, sourceWidth, sourceHeight, // Source: crop 30% top, 70% bottom
				mineX, mineY, mineSize, mineSize       // Destination: square
			);
		} else {
			// Already square
			ctx.drawImage(img, mineX, mineY, mineSize, mineSize);
		}
	} else {
		// For other mines: normal square scaling
		ctx.drawImage(img, mineX, mineY, mineSize, mineSize);
	}
}
