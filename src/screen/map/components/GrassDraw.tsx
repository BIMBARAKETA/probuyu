import { CompiledPaths } from '../optimization/CompiledPaths';

// PERFORMANCE: Get compiled paths instance
const compiledPaths = CompiledPaths.getInstance();

// Grass colors by zone (matching hex colors)
const GRASS_COLORS = {
	NORTH: { fill: '#539894', stroke: '#539894' },  // Blue/Teal
	EAST: { fill: '#79C43B', stroke: '#79C43B' },   // Green
	SOUTH: { fill: '#E76D1A', stroke: '#E76D1A' },  // Orange
	WEST: { fill: '#E9C034', stroke: '#E9C034' },   // Yellow
};

// PERFORMANCE: Draw grass using precompiled Path2D (2-5x faster)
export function drawGrass(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, zone: string) {
	const grassSize = Math.min(width, height) * 0.6; // Grass size is 60% of hex size
	
	ctx.save();
	
	// Move to position and scale
	ctx.translate(x, y);
	
	// SVG coordinates from grass SVG files (viewBox="0 0 19 21")
	const svgWidth = 19;
	const svgHeight = 21;
	const scaleX = (grassSize / svgWidth);
	const scaleY = (grassSize / svgHeight);
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;
	
	// Scale the canvas context
	ctx.scale(scaleX, scaleY);
	ctx.translate(-centerX, -centerY);
	
	// Get colors for this zone
	const colors = GRASS_COLORS[zone as keyof typeof GRASS_COLORS] || GRASS_COLORS.NORTH;
	
	// Create gradient for fill (vertical gradient from color with opacity to transparent)
	const gradient = ctx.createLinearGradient(10.3375, 11.3884, 10.3375, 19.5156);
	gradient.addColorStop(0, colors.fill + '99'); // 60% opacity (0.6 * 255 = 153 = 99 in hex)
	gradient.addColorStop(1, colors.fill + '00'); // 0% opacity
	
	// PERFORMANCE: Draw using precompiled paths
	ctx.fillStyle = gradient;
	ctx.fill(compiledPaths.grassFillPath);
	
	ctx.strokeStyle = colors.stroke;
	ctx.lineWidth = 2;
	ctx.stroke(compiledPaths.grassStrokePath);
	
	ctx.restore();
}
