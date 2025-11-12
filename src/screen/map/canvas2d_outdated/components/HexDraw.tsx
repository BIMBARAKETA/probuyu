import { CompiledPaths } from '../optimization/CompiledPaths';

// PERFORMANCE: Get compiled paths instance
const compiledPaths = CompiledPaths.getInstance();

// Transform matrix for 0° rotation (no rotation)
const TRANSFORM_MATRIX = {
	a: 1.0,   // cos(0°) = 1
	b: 0.0,   // sin(0°) = 0
	c: 0.0,   // -sin(0°) = 0
	d: 1.0,   // cos(0°) = 1
	e: 0,
	f: 0
};

// PERFORMANCE: Draw hexagon using precompiled Path2D (2-5x faster)
export function drawHex(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, bgColor: string, borderColor: string) {
	ctx.save();
	
	// Move to position first, then apply hex transform matrix
	ctx.translate(x, y);
	ctx.transform(
		TRANSFORM_MATRIX.a, TRANSFORM_MATRIX.b,
		TRANSFORM_MATRIX.c, TRANSFORM_MATRIX.d,
		TRANSFORM_MATRIX.e, TRANSFORM_MATRIX.f
	);

	// PERFORMANCE: Use precompiled path instead of manual drawing
	ctx.fillStyle = bgColor;
	ctx.strokeStyle = borderColor;
	ctx.lineWidth = 2.17203;

	// SVG coordinates from hex-green.svg (viewBox="0 0 62 42")
	const svgWidth = 62;
	const svgHeight = 42;
	const scaleX = width / svgWidth;
	const scaleY = height / svgHeight;
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;

	// Apply scaling and centering transform
	ctx.scale(scaleX, scaleY);
	ctx.translate(-centerX, -centerY);
	
	// PERFORMANCE: Draw using precompiled Path2D
	ctx.fill(compiledPaths.hexPath);
	ctx.stroke(compiledPaths.hexPath);

	ctx.restore();
}

