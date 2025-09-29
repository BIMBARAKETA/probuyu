// Grass colors by zone (matching hex colors)
const GRASS_COLORS = {
	NORTH: { fill: '#539894', stroke: '#539894' },  // Blue/Teal
	EAST: { fill: '#79C43B', stroke: '#79C43B' },   // Green
	SOUTH: { fill: '#E76D1A', stroke: '#E76D1A' },  // Orange
	WEST: { fill: '#E9C034', stroke: '#E9C034' },   // Yellow
};

// Draw grass using Canvas with SVG path coordinates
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
	
	// Draw the filled path (first path from SVG)
	const fillPath = "M3.94692 18.8652L2.2417 11.3876C4.20997 13.3922 8.39526 17.1 9.58148 19.0428L9.77146 19.0488C10.4746 12.4195 12.1214 0.469802 13.9131 1.03393C14.4098 6.71925 16.4708 17.791 18.7417 19.3316L9.77146 19.0488C9.76134 19.1442 9.75142 19.2385 9.7417 19.3316C9.69692 19.2404 9.64327 19.144 9.58148 19.0428L3.94692 18.8652Z";
	
	// Create gradient for fill (vertical gradient from color with opacity to transparent)
	const gradient = ctx.createLinearGradient(10.3375, 11.3884, 10.3375, 19.5156);
	gradient.addColorStop(0, colors.fill + '99'); // 60% opacity (0.6 * 255 = 153 = 99 in hex)
	gradient.addColorStop(1, colors.fill + '00'); // 0% opacity
	
	// Draw filled path
	const path2d = new Path2D(fillPath);
	ctx.fillStyle = gradient;
	ctx.fill(path2d);
	
	// Draw the stroke path (second path from SVG)
	const strokePath = "M3.7417 16.5159L2 10.0159C4.1151 11.8492 8.57624 15.9159 9.5 17.5159C10.2002 11.8086 12.0647 0.518482 13.9212 1.01591C14.4284 5.95793 16.0228 16.1767 18.3423 17.5159";
	
	const strokePath2d = new Path2D(strokePath);
	ctx.strokeStyle = colors.stroke;
	ctx.lineWidth = 2;
	ctx.stroke(strokePath2d);
	
	ctx.restore();
}
