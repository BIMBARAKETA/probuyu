import { HPBarText } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';

// Transform matrix for 0° rotation (no rotation)
const TRANSFORM_MATRIX = {
	a: 1.0,   // cos(0°) = 1
	b: 0.0,   // sin(0°) = 0
	c: 0.0,   // -sin(0°) = 0
	d: 1.0,   // cos(0°) = 1
	e: 0,
	f: 0
};

// Draw HP bar exactly like the SVG design
export function drawHPBar(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, hpPercent: number, color: string = '#B3FD09') {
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
		// Save context for clipping
		ctx.save();
		
		// Create clipping path for HP bar shape
		drawRoundedRect(hpX + 1, hpY + 1, currentWidth + 2, hpBarHeight, 3);
		ctx.clip(); // Устанавливаем маску обрезки
		
		// HP fill with specified color
		drawRoundedRect(hpX + 1, hpY + 1, currentWidth + 2, hpBarHeight, 3);
		ctx.fillStyle = color;
		ctx.fill();

		// Inner shadow for HP part (inset 0px 2px 0px rgba(255, 255, 255, 0.5))
		// Теперь тень будет обрезана по форме HP бара
		const hpShadowGradient = ctx.createLinearGradient(hpX + 1, hpY + 1, hpX + 1, hpY + 3);
		hpShadowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
		hpShadowGradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)');
		hpShadowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
		
		drawRoundedRect(hpX + 1, hpY + 1, currentWidth + 2, 2, 3);
		ctx.fillStyle = hpShadowGradient;
		ctx.fill();
		
		// Restore context (убираем маску)
		ctx.restore();
		
		// HP border (рисуем после восстановления контекста, чтобы граница была видна)
		drawRoundedRect(hpX + 0.75, hpY + 0.75, currentWidth + 2.5, hpBarHeight + 0.5, 3.25);
		ctx.strokeStyle = '#000000';
		ctx.lineWidth = 0.5;
		ctx.stroke();
	}

	ctx.restore();
}

// Draw HP text above HP bar using HPBarText style
export function drawHPText(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, hpCurrent: number, isRedHPBar: boolean = false, apiCol: number = 0, row: number = 0) {
	const hpBarY = y - height / 2 - 6 - 5; // HP bar position
	const textY = hpBarY + 32; // 1 pixel above HP bar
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

// Draw hex border (red or green outline around hexes with HP bars)
export function drawHexBorder(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, borderColor: string) {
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
	ctx.strokeStyle = borderColor;
	ctx.lineWidth = 2; // Thicker outline to make it visible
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
