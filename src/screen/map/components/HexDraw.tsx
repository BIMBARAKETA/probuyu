// Transform matrix for 0° rotation (no rotation)
const TRANSFORM_MATRIX = {
	a: 1.0,   // cos(0°) = 1
	b: 0.0,   // sin(0°) = 0
	c: 0.0,   // -sin(0°) = 0
	d: 1.0,   // cos(0°) = 1
	e: 0,
	f: 0
};

// Draw a hexagon with transform matrix using SVG path coordinates
export function drawHex(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, bgColor: string, borderColor: string) {
	ctx.save();
	
	// Move to position first, then apply hex transform matrix
	ctx.translate(x, y);
	ctx.transform(
		TRANSFORM_MATRIX.a, TRANSFORM_MATRIX.b,
		TRANSFORM_MATRIX.c, TRANSFORM_MATRIX.d,
		TRANSFORM_MATRIX.e, TRANSFORM_MATRIX.f
	);

	// Draw hexagon shape using exact SVG coordinates
	ctx.fillStyle = bgColor;
	ctx.strokeStyle = borderColor;
	ctx.lineWidth = 2.17203;

	// SVG coordinates from hex-green.svg (viewBox="0 0 62 42")
	// Normalized to center around (0,0) and scaled to fit width/height
	const svgWidth = 62;
	const svgHeight = 42;
	const scaleX = width / svgWidth;
	const scaleY = height / svgHeight;
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;

	const hexPoints = [
		{ x: 40.076, y: 1.40635 },
		{ x: 10.1693, y: 6.71555 },
		{ x: 2.12401, y: 26.7077 },
		{ x: 22.1833, y: 40.1804 },
		{ x: 52.09, y: 34.8712 },
		{ x: 60.1354, y: 14.879 }
	];

	ctx.beginPath();
	
	hexPoints.forEach((point, i) => {
		// Center and scale the coordinates
		const hexX = (point.x - centerX) * scaleX;
		const hexY = (point.y - centerY) * scaleY;
		
		if (i === 0) {
			ctx.moveTo(hexX, hexY);
		} else {
			ctx.lineTo(hexX, hexY);
		}
	});
	
	ctx.closePath();
	ctx.fill();
	ctx.stroke();

	ctx.restore();
}

