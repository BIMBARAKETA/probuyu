import { useRef, useState, useCallback, useEffect } from 'react';
import type { ReactElement, PointerEvent as ReactPointerEvent } from 'react';
import type { ApiMine, ApiTile, MineType } from '../api/map';
import { HPBarText } from '../core/text_styles';
import { colors } from '../core/app_colors';

interface HexGridCanvasProps {
	cols?: number;
	rows?: number;
	tileWidth?: number;
	tileHeight?: number;
	apiTiles?: ApiTile[];
	mines?: ApiMine[];
	capitals?: { x: number; y: number }[];
	onTileClick?: (x: number, y: number) => void;
	mineIconByType?: Record<MineType, string>;
	grassIconByZone?: Record<string, string>;
	capitalIconByZone?: Record<'NORTH' | 'EAST' | 'SOUTH' | 'WEST', string>;
	className?: string;
}

const MIN_SCALE = 0.1;
const MAX_SCALE = 100;

// Hex colors by zone
const HEX_COLORS = {
	NORTH: { bg: '#5AA09E', border: '#539894' },  // Teal
	EAST: { bg: '#84CB41', border: '#79C43B' },   // Green
	SOUTH: { bg: '#EB7B32', border: '#E76D1A' },  // Orange
	WEST: { bg: '#F1C943', border: '#E9C034' },   // Yellow
};

// Transform matrix for 0° rotation (no rotation)
const TRANSFORM_MATRIX = {
	a: 1.0,   // cos(0°) = 1
	b: 0.0,   // sin(0°) = 0
	c: 0.0,   // -sin(0°) = 0
	d: 1.0,   // cos(0°) = 1
	e: 0,
	f: 0
};

export default function HexGridCanvas({
	cols = 50,
	rows = 100,
	tileWidth = 45.61,
	tileHeight = 50.5,
	apiTiles = [],
	onTileClick,
	mines = [],
	mineIconByType,
	grassIconByZone,
	capitalIconByZone,
	className
}: HexGridCanvasProps): ReactElement {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const panState = useRef<{
		isPanning: boolean;
		startPos: { x: number, y: number };
		startView: { x: number, y: number };
	} | null>(null);

	// Calculate canvas dimensions with high DPI support
	const pixelRatio = window.devicePixelRatio || 1;
	const width = window.innerWidth || 1200;
	const height = window.innerHeight || 800;
	const canvasWidth = width * pixelRatio;
	const canvasHeight = height * pixelRatio;

	// Calculate initial view to center the map
	const initialView = (() => {
		const hexWidth = tileWidth;
		const hexHeight = tileHeight;
		const ROW_SHIFT_X = -hexWidth * 1.35;
		const ROW_SHIFT_Y = -hexHeight / 1.5;
		const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Calculate approximate map dimensions
		const DIAG_DX = 49.96;
		const DIAG_DY = 8.69;
		const LINE_DX = 45.61;
		const LINE_DY = 50.5;
		
		// Estimate map bounds (approximate)
		const mapWidth = ORIGIN_X + (cols + 50) * DIAG_DX + rows * Math.abs(LINE_DX) + hexWidth;
		const mapHeight = ORIGIN_Y + (cols + 50) * DIAG_DY + rows * LINE_DY + hexHeight;
		
		// Center the map on screen with some zoom out
		const scale = Math.min(width / mapWidth, height / mapHeight) * 0.8;
		const mapCenterX = mapWidth / 2;
		const mapCenterY = mapHeight / 2;
		
		const centerX = mapCenterX * scale - width / 2;
		const centerY = mapCenterY * scale - height / 2;
		
		return { x: centerX, y: centerY, scale };
	})();

	const [view, setView] = useState(initialView);

	// Random seed for grass generation (generated once per page load)
	const grassSeed = useRef<number>(Math.random() * 10000);

	// Simple pseudo-random function based on position and seed
	const getGrassRandom = useCallback((x: number, y: number): number => {
		const seed = grassSeed.current;
		const hash = ((x * 1000 + y * 7 + seed) * 9301 + 49297) % 233280;
		return hash / 233280; // Returns value between 0 and 1
	}, []);

	// Cache for loaded mine images
	const mineImages = useRef<Record<string, HTMLImageElement>>({});
	
	// Cache for loaded grass images
	const grassImages = useRef<Record<string, HTMLImageElement>>({});
	
	// Cache for loaded capital images
	const capitalImages = useRef<Record<string, HTMLImageElement>>({});

	// Function to load SVG as image
	const loadSvgAsImage = useCallback((svgUrl: string, cache: 'mine' | 'grass' | 'capital' = 'mine'): Promise<HTMLImageElement> => {
		return new Promise((resolve, reject) => {
			const imageCache = cache === 'mine' ? mineImages.current : 
							   cache === 'grass' ? grassImages.current : capitalImages.current;
			
			if (imageCache[svgUrl]) {
				resolve(imageCache[svgUrl]);
				return;
			}

			const img = new Image();
			img.onload = () => {
				imageCache[svgUrl] = img;
				resolve(img);
			};
			img.onerror = reject;
			img.src = svgUrl;
		});
	}, []);

	// Function to find hex at world position
	const findHexAtPosition = useCallback((worldX: number, worldY: number) => {
		const hexWidth = tileWidth;
		const hexHeight = tileHeight;
		const DIAG_DX = 49.96;
		const DIAG_DY = 8.69;
		const LINE_DX = 45.61;
		const LINE_DY = 50.5;
		const ROW_SHIFT_X = -hexWidth * 1.35;
		const ROW_SHIFT_Y = -hexHeight / 1.5;
		const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);

		// Check all possible hexes to find the closest one
		let bestDistance = Infinity;
		let bestHex: { apiCol: number; row: number } | null = null;

		for (let row = 0; row < rows; row += 1) {
			const offsetEvery2Rows = Math.floor(row / 2);
			const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
			const colOffset = offsetEvery2Rows + offsetEvery4Rows;
			const totalCols = cols + colOffset;
			
			let startCol, endCol;
			const midRow = Math.floor(rows / 2);
			
			if (row <= midRow) {
				const additionalTiles = row * 3;
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = Math.max(0, totalCols - maxTilesToDraw);
				endCol = totalCols;
			} else {
				const mirrorRow = rows - 1 - row;
				const additionalTiles = mirrorRow * 4; // Changed from * 3 to * 4
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = 0;
				endCol = Math.min(totalCols, maxTilesToDraw);
			}
			
			for (let col = startCol; col < endCol; col += 1) {
				const apiCol = col - colOffset;
				const isValidApiTile = apiCol >= 0 && apiCol < cols;
				
				if (isValidApiTile) {
					const x = Math.round(ORIGIN_X + col * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
					const y = Math.round(ORIGIN_Y + col * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);
					
					// Check distance to hex center
					const distance = Math.hypot(worldX - x, worldY - y);
					if (distance < bestDistance && distance < Math.max(hexWidth, hexHeight) / 2) {
						bestDistance = distance;
						bestHex = { apiCol, row };
					}
				}
			}
		}

		return bestHex;
	}, [cols, rows, tileWidth, tileHeight]);

	// Draw a hexagon with transform matrix using SVG path coordinates
	function drawHex(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, bgColor: string, borderColor: string) {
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

	// Draw HP bar exactly like the SVG design
	function drawHPBar(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, hpPercent: number, color: string = '#B3FD09') {
		// HP bar dimensions from SVG (46x8 viewBox, but actual content is 44x6)
		const hpBarWidth = 44;
		const hpBarHeight = 6;
		const hpX = x - hpBarWidth / 2; // Центрируем HP бар по гексу
		const hpY = y - hpBarHeight - height / 2 + 27;

		// Save context for rounded rectangles
		ctx.save();

		// Helper function to draw rounded rectangle
		function drawRoundedRect(x: number, y: number, width: number, height: number, radius: number) {
			ctx.beginPath();
			ctx.moveTo(x + radius, y);
			ctx.lineTo(x + width - radius, y);
			ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
			ctx.lineTo(x + width, y + height - radius);
			ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
			ctx.lineTo(x + radius, y + height);
			ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
			ctx.lineTo(x, y + radius);
			ctx.quadraticCurveTo(x, y, x + radius, y);
			ctx.closePath();
		}

		// Background HP bar (black with opacity)
		drawRoundedRect(hpX + 1, hpY + 1, hpBarWidth, hpBarHeight, 3);
		ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
		ctx.fill();
		
		// Background border
		drawRoundedRect(hpX + 0.75, hpY + 0.75, hpBarWidth + 0.5, hpBarHeight + 0.5, 3.25);
		ctx.strokeStyle = '#000000';
		ctx.lineWidth = 0.5;
		ctx.stroke();

		// Inner shadow effect for background (inset 0px 4px 0px rgba(255, 255, 255, 0.1))
		const shadowGradient = ctx.createLinearGradient(hpX + 1, hpY + 1, hpX + 1, hpY + 5);
		shadowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
		shadowGradient.addColorStop(0.8, 'rgba(255, 255, 255, 0.05)');
		shadowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
		
		drawRoundedRect(hpX + 1, hpY + 1, hpBarWidth, 4, 3);
		ctx.fillStyle = shadowGradient;
		ctx.fill();

		// Current HP bar (colored part)
		const currentWidth = Math.max(0, (hpBarWidth - 2) * hpPercent);
		if (currentWidth > 0) {
			// HP fill with specified color
			drawRoundedRect(hpX + 1, hpY + 1, currentWidth + 2, hpBarHeight, 3);
			ctx.fillStyle = color;
			ctx.fill();
			
			// HP border
			drawRoundedRect(hpX + 0.75, hpY + 0.75, currentWidth + 2.5, hpBarHeight + 0.5, 3.25);
			ctx.strokeStyle = '#000000';
			ctx.lineWidth = 0.5;
			ctx.stroke();

			// Inner shadow for HP part (inset 0px 2px 0px rgba(255, 255, 255, 0.5))
			const hpShadowGradient = ctx.createLinearGradient(hpX + 1, hpY + 1, hpX + 1, hpY + 3);
			hpShadowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
			hpShadowGradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)');
			hpShadowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
			
			drawRoundedRect(hpX + 1, hpY + 1, currentWidth + 2, 2, 3);
			ctx.fillStyle = hpShadowGradient;
			ctx.fill();
		}

		ctx.restore();
	}

	// Draw HP text above HP bar using HPBarText style
	function drawHPText(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, hpCurrent: number, isRedHPBar: boolean = false, apiCol: number = 0, row: number = 0) {
		const hpBarY = y - height / 2 - 6 - 5; // HP bar position
		const textY = hpBarY - 1; // 1 pixel above HP bar
		const textX = x; // Центрируем текст по гексу
		
		// Get HPBarText styles
		const hpBarTextStyle = HPBarText();
		
		// Apply font styles to canvas context
		ctx.font = `${hpBarTextStyle.fontSize}px ${hpBarTextStyle.fontFamily}`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'bottom';
		
		// Generate text based on HP bar type
		let displayText: string;
		
		// Some green HP bars also show timers (20% chance based on different seed)
		const showTimerOnGreen = (apiCol * 11 + row * 19) % 10 < 2; // 20% chance for green bars
		
		if (isRedHPBar || (!isRedHPBar && showTimerOnGreen)) {
			// Generate random timer (deterministic based on API position)
			const seed = (apiCol * 17 + row * 23) % 3600; // 0-3599 seconds (0:00-59:59)
			const minutes = Math.floor(seed / 60);
			const seconds = seed % 60;
			displayText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
		} else {
			displayText = `${hpCurrent} HP`;
		}
		
		// Draw text shadow (multiple shadows for better outline effect)
		ctx.fillStyle = colors.black;
		const shadowOffsets = [
			[-1, -1], [1, -1], [-1, 1], [1, 1],
			[0, -1], [0, 1], [-1, 0], [1, 0]
		];
		shadowOffsets.forEach(([dx, dy]) => {
			ctx.fillText(displayText, textX + dx, textY + dy);
		});
		
		// Draw main text
		ctx.fillStyle = colors.white;
		ctx.fillText(displayText, textX, textY);
	}

	// Draw mine icon
	function drawMine(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, img: HTMLImageElement) {
		const mineSize = Math.min(width, height) * 0.6; // Mine size is 60% of hex size
		const mineX = x - mineSize / 2;
		const mineY = y - mineSize / 2;
		
		ctx.drawImage(img, mineX, mineY, mineSize, mineSize);
	}

	// Draw grass icon
	function drawGrass(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, img: HTMLImageElement) {
		const grassSize = Math.min(width, height) * 0.6; // Grass size is 50% of hex size
		const grassX = x - grassSize / 2;
		const grassY = y - grassSize / 2;
		
		ctx.drawImage(img, grassX, grassY, grassSize, grassSize);
	}

	// Draw hex outline
	function drawHexOutline(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, outlineColor: string) {
		ctx.save();
		
		// Move to position first, then apply hex transform matrix
		ctx.translate(x, y);
		ctx.transform(
			TRANSFORM_MATRIX.a, TRANSFORM_MATRIX.b,
			TRANSFORM_MATRIX.c, TRANSFORM_MATRIX.d,
			TRANSFORM_MATRIX.e, TRANSFORM_MATRIX.f
		);

		// Use the same hex shape as regular hexes
		const svgWidth = 62;
		const svgHeight = 42;
		const scaleX = width / svgWidth;
		const scaleY = height / svgHeight;
		const centerX = svgWidth / 2;
		const centerY = svgHeight / 2;
		
		const hexPoints = [
			{ x: 40.076, y: 1.40635 }, { x: 10.1693, y: 6.71555 },
			{ x: 2.12401, y: 26.7077 }, { x: 22.1833, y: 40.1804 },
			{ x: 52.09, y: 34.8712 }, { x: 60.1354, y: 14.879 }
		];

		// Draw outline only (no fill)
		ctx.strokeStyle = outlineColor;
		ctx.lineWidth = 3; // Thicker outline to make it visible
		ctx.beginPath();
		hexPoints.forEach((point, i) => {
			const hexX = (point.x - centerX) * scaleX;
			const hexY = (point.y - centerY) * scaleY;
			if (i === 0) { ctx.moveTo(hexX, hexY); } else { ctx.lineTo(hexX, hexY); }
		});
		ctx.closePath();
		ctx.stroke();

		ctx.restore();
	}

	// Draw capital icon
	function drawCapital(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, img: HTMLImageElement) {
		// Preserve aspect ratio of the SVG but make it larger to fit tightly
		const imgAspectRatio = img.naturalWidth / img.naturalHeight;
		const targetAspectRatio = width / height;
		
		// Scale factor to make capital larger (1.5x the hex size)
		const scaleFactor = 1.7;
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
		
		const capitalX = x - drawWidth / 2;
		const capitalY = y - drawHeight / 2 - 14; // Поднимаем на 15 пикселей выше
		
		ctx.drawImage(img, capitalX, capitalY, drawWidth, drawHeight);
	}

	// Render function
	const render = useCallback((currentView = view) => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		// Set up high DPI rendering
		canvas.width = canvasWidth;
		canvas.height = canvasHeight;
		canvas.style.width = width + 'px';
		canvas.style.height = height + 'px';
		ctx.scale(pixelRatio, pixelRatio);

		// Enable anti-aliasing for smooth edges
		ctx.imageSmoothingEnabled = true;
		ctx.imageSmoothingQuality = 'high';

		// Clear canvas
		ctx.clearRect(0, 0, width, height);
		ctx.fillStyle = '#dddfe7';
		ctx.fillRect(0, 0, width, height);

		// Apply view transform
		ctx.save();
		ctx.translate(-currentView.x, -currentView.y);
		ctx.scale(currentView.scale, currentView.scale);

		// Grid layout constants (copied from HexGridSVG)
		const hexWidth = tileWidth;
		const hexHeight = tileHeight;
		const DIAG_DX = 49.96; // along line (X)
		const DIAG_DY = 8.69;  // along line (Y)
		const LINE_DX = 45.61; // to next line (X)
		const LINE_DY = 50.5;  // to next line (Y)
		const ROW_SHIFT_X = -hexWidth * 1.35; // each next line one and a half hexes left
		const ROW_SHIFT_Y = -hexHeight / 1.5;  // each next line half hex height up
		const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);

		// Render tiles
		for (let row = 0; row < rows; row += 1) {
			const offsetEvery2Rows = Math.floor(row / 2);
			const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
			const colOffset = offsetEvery2Rows + offsetEvery4Rows;
			const totalCols = cols + colOffset;
			
			let startCol, endCol;
			const midRow = Math.floor(rows / 2);
			
			if (row <= midRow) {
				const additionalTiles = row * 3;
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = Math.max(0, totalCols - maxTilesToDraw);
				endCol = totalCols;
			} else {
				const mirrorRow = rows - 1 - row;
				const additionalTiles = mirrorRow * 4; // Changed from * 3 to * 4
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = 0;
				endCol = Math.min(totalCols, maxTilesToDraw);
			}
			
			for (let col = startCol; col < endCol; col += 1) {
				const x = Math.round(ORIGIN_X + col * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
				const y = Math.round(ORIGIN_Y + col * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);
				
				const apiCol = col - colOffset;
				const isValidApiTile = apiCol >= 0 && apiCol < cols;
				const apiTile = isValidApiTile ? apiTiles.find(t => t.x === apiCol && t.y === row) : undefined;
				
				// Only draw hex if it's a valid API tile or if we want to show empty tiles
				// For boundary shaping, we only draw tiles that have valid API data
				if (isValidApiTile) {
					// Get hex colors
					const zone = apiTile?.zone || 'NORTH';
					const colors = HEX_COLORS[zone as keyof typeof HEX_COLORS] || HEX_COLORS.NORTH;
					
					// Check if this tile is a capital
					const isCapital = apiTile?.is_capital;
					
					if (isCapital && capitalIconByZone) {
						// Draw capital instead of regular hex
						const capitalIconUrl = capitalIconByZone[zone as keyof typeof capitalIconByZone];
						if (capitalIconUrl && capitalImages.current[capitalIconUrl]) {
							drawCapital(ctx, x, y, tileWidth, tileHeight, capitalImages.current[capitalIconUrl]);
						} else {
							// Fallback to regular hex if capital image not loaded
							drawHex(ctx, x, y, tileWidth, tileHeight, colors.bg, colors.border);
						}
					} else {
						// Draw regular hex
						drawHex(ctx, x, y, tileWidth, tileHeight, colors.bg, colors.border);
					}
					
					// Draw grass with 10% chance
					if (getGrassRandom(apiCol, row) < 0.1 && grassIconByZone) { // 10% chance - deterministic but random per page load
						const grassIconUrl = grassIconByZone[zone as keyof typeof grassIconByZone];
						if (grassIconUrl && grassImages.current[grassIconUrl]) {
							drawGrass(ctx, x, y, tileWidth, tileHeight, grassImages.current[grassIconUrl]);
						}
					}
					
			// Draw HP bar if needed
			if (apiTile && apiTile.hp_current < apiTile.hp_max) {
				const hpPercent = apiTile.hp_current / apiTile.hp_max;
				// Some HP bars are red (30% chance based on position)
				const isRedHPBar = (apiCol * 13 + row * 17) % 10 < 3; // 30% chance
				const hpColor = isRedHPBar ? '#FC2F27' : '#B3FD09'; // Red or green
				drawHPBar(ctx, x, y, tileHeight, hpPercent, hpColor);
				
				// Draw HP text above HP bar
				drawHPText(ctx, x, y, tileHeight, apiTile.hp_current, isRedHPBar, apiCol, row);
			}
				}
			}
		}

		// Draw hex outlines (layer between hexes and other elements)
		for (let row = 0; row < rows; row += 1) {
			const offsetEvery2Rows = Math.floor(row / 2);
			const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
			const colOffset = offsetEvery2Rows + offsetEvery4Rows;
			const totalCols = cols + colOffset;
			
			let startCol, endCol;
			const midRow = Math.floor(rows / 2);
			
			if (row <= midRow) {
				const additionalTiles = row * 3;
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = Math.max(0, totalCols - maxTilesToDraw);
				endCol = totalCols;
			} else {
				const mirrorRow = rows - 1 - row;
				const additionalTiles = mirrorRow * 4; // Changed from * 3 to * 4
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = 0;
				endCol = Math.min(totalCols, maxTilesToDraw);
			}
			
			for (let col = startCol; col < endCol; col += 1) {
				const x = Math.round(ORIGIN_X + col * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
				const y = Math.round(ORIGIN_Y + col * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);
				
				const apiCol = col - colOffset;
				const isValidApiTile = apiCol >= 0 && apiCol < cols;
				const apiTile = isValidApiTile ? apiTiles.find(t => t.x === apiCol && t.y === row) : undefined;
				
				// Only draw outline for tiles that have HP bars
				if (isValidApiTile && apiTile && apiTile.hp_current < apiTile.hp_max) {
					// Determine outline color based on HP bar logic (use apiCol, row for consistency)
					const isRedHPBar = (apiCol * 13 + row * 17) % 10 < 3; // 30% chance
					const showTimerOnGreen = (apiCol * 11 + row * 19) % 10 < 2; // 20% chance for green bars
					
					let outlineColor: string;
					if (isRedHPBar) {
						// Red HP bar -> red outline
						outlineColor = '#FF0E0E';
					} else if (showTimerOnGreen) {
						// Green HP bar with timer -> green outline
						outlineColor = '#B3FD09';
					} else {
						// Green HP bar with HP -> red outline
						outlineColor = '#FF0E0E';
					}
					
					drawHexOutline(ctx, x, y, tileWidth, tileHeight, outlineColor);
				}
			}
		}

		// Draw mines
		mines.forEach(mine => {
			const offsetEvery2Rows = Math.floor(mine.y / 2);
			const offsetEvery4Rows = mine.y < 3 ? 0 : Math.floor((mine.y - 3) / 4) + 1;
			const colOffset = offsetEvery2Rows + offsetEvery4Rows;
			const totalCols = cols + colOffset;
			
			let startCol, endCol;
			const midRow = Math.floor(rows / 2);
			
			if (mine.y <= midRow) {
				const additionalTiles = mine.y * 3;
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = Math.max(0, totalCols - maxTilesToDraw);
				endCol = totalCols;
			} else {
				const mirrorRow = rows - 1 - mine.y;
				const additionalTiles = mirrorRow * 4; // Changed from * 3 to * 4
				const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
				startCol = 0;
				endCol = Math.min(totalCols, maxTilesToDraw);
			}
			
			const col = mine.x + colOffset;
			const isValidPosition = col >= startCol && col < endCol && mine.x >= 0 && mine.x < cols;
			
			if (isValidPosition) {
				const x = Math.round(ORIGIN_X + col * DIAG_DX + mine.y * LINE_DX + mine.y * ROW_SHIFT_X);
				const y = Math.round(ORIGIN_Y + col * DIAG_DY + mine.y * LINE_DY + mine.y * ROW_SHIFT_Y);
				
				const mineIconUrl = mineIconByType?.[mine.mine_type];
				if (mineIconUrl && mineImages.current[mineIconUrl]) {
					drawMine(ctx, x, y, tileWidth, tileHeight, mineImages.current[mineIconUrl]);
				}
			}
		});

		ctx.restore();
	}, [apiTiles, cols, rows, tileWidth, tileHeight, view, width, height, canvasWidth, canvasHeight, pixelRatio, mines, mineIconByType, grassIconByZone, capitalIconByZone]);

	// Preload mine images
	useEffect(() => {
		const loadImages = async () => {
			const promises = Object.values(mineIconByType || {}).map(url => 
				loadSvgAsImage(url, 'mine').catch(err => console.warn('Failed to load mine image:', url, err))
			);
			await Promise.all(promises);
			render(); // Re-render after images are loaded
		};

		if (mineIconByType && Object.keys(mineIconByType).length > 0) {
			loadImages();
		}
	}, [mineIconByType, loadSvgAsImage, render]);

	// Preload grass images
	useEffect(() => {
		const loadImages = async () => {
			const promises = Object.values(grassIconByZone || {}).map(url => 
				loadSvgAsImage(url, 'grass').catch(err => console.warn('Failed to load grass image:', url, err))
			);
			await Promise.all(promises);
			render(); // Re-render after images are loaded
		};

		if (grassIconByZone && Object.keys(grassIconByZone).length > 0) {
			loadImages();
		}
	}, [grassIconByZone, loadSvgAsImage, render]);

	// Preload capital images
	useEffect(() => {
		const loadImages = async () => {
			const promises = Object.values(capitalIconByZone || {}).map(url => 
				loadSvgAsImage(url, 'capital').catch(err => console.warn('Failed to load capital image:', url, err))
			);
			await Promise.all(promises);
			render(); // Re-render after images are loaded
		};

		if (capitalIconByZone && Object.keys(capitalIconByZone).length > 0) {
			loadImages();
		}
	}, [capitalIconByZone, loadSvgAsImage, render]);

	// Render on changes
	useEffect(() => {
		render();
	}, [render]);

	// Re-render when view changes
	useEffect(() => {
		render(view);
	}, [view, render]);

	// Pan handlers
	const onPointerDown = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
		e.preventDefault();
		panState.current = {
			isPanning: false,
			startPos: { x: e.clientX, y: e.clientY },
			startView: { x: view.x, y: view.y }
		};
	}, [view]);

	const onPointerMove = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
		const currentPanState = panState.current;
		if (!currentPanState) return;

		const dx = e.clientX - currentPanState.startPos.x;
		const dy = e.clientY - currentPanState.startPos.y;

		if (!currentPanState.isPanning && Math.hypot(dx, dy) > 2) {
			currentPanState.isPanning = true;
		}

		if (currentPanState.isPanning && currentPanState.startView) {
			const sensitivity = 1;
			setView({
				...view,
				x: currentPanState.startView.x - dx * sensitivity,
				y: currentPanState.startView.y - dy * sensitivity,
			});
		}
	}, [view]);

	const onPointerUp = useCallback((e: ReactPointerEvent<HTMLCanvasElement>) => {
		const currentPanState = panState.current;
		
		// If we were panning, don't trigger click
		if (currentPanState?.isPanning) {
			panState.current = null;
			return;
		}
		
		// Handle click on hex
		if (onTileClick && currentPanState) {
			const canvas = canvasRef.current;
			if (!canvas) return;
			
			const rect = canvas.getBoundingClientRect();
			const mouseX = e.clientX - rect.left;
			const mouseY = e.clientY - rect.top;
			
			// Convert screen coordinates to world coordinates
			const worldX = (mouseX + view.x) / view.scale;
			const worldY = (mouseY + view.y) / view.scale;
			
			// Find which hex was clicked
			const clickedHex = findHexAtPosition(worldX, worldY);
			if (clickedHex) {
				onTileClick(clickedHex.apiCol, clickedHex.row);
			}
		}
		
		panState.current = null;
	}, [onTileClick, view]);

	// Zoom handler
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const handleWheel = (e: WheelEvent) => {
			e.preventDefault();
			
			const rect = canvas.getBoundingClientRect();
			const mouseX = e.clientX - rect.left;
			const mouseY = e.clientY - rect.top;
			
			const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
			
			setView(prev => {
				const newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev.scale * zoomFactor));
				
				// Calculate world position of mouse cursor
				const worldX = (mouseX + prev.x) / prev.scale;
				const worldY = (mouseY + prev.y) / prev.scale;
				
				// Calculate new view position to keep mouse cursor at same world position
				const newX = worldX * newScale - mouseX;
				const newY = worldY * newScale - mouseY;
				
				return {
					x: newX,
					y: newY,
					scale: newScale
				};
			});
		};

		canvas.addEventListener('wheel', handleWheel, { passive: false });
		return () => canvas.removeEventListener('wheel', handleWheel);
	}, []);

	return (
		<canvas
			ref={canvasRef}
			width={canvasWidth}
			height={canvasHeight}
			className={className}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
			style={{
				touchAction: 'none',
				cursor: panState.current?.isPanning ? 'grabbing' : 'grab',
				width: '100%',
				height: '100%',
			}}
		/>
	);
}