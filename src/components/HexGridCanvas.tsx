import { useEffect, useRef } from 'react';

interface HexGridCanvasProps {
	cols?: number;
	rows?: number;
	hexRadius?: number;
}

function drawHexagon(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number) {
	const angleStepRadians = Math.PI / 3; // 60°
	ctx.beginPath();
	for (let sideIndex = 0; sideIndex < 6; sideIndex += 1) {
		const angle = angleStepRadians * sideIndex - Math.PI / 6; // pointy-top orientation
		const x = centerX + radius * Math.cos(angle);
		const y = centerY + radius * Math.sin(angle);
		if (sideIndex === 0) {
			ctx.moveTo(x, y);
		} else {
			ctx.lineTo(x, y);
		}
	}
	ctx.closePath();
}

function pickQuadrantColor(columnIndex: number, rowIndex: number, cols: number, rows: number): string {
	const leftHalf = columnIndex < Math.floor(cols / 2);
	const topHalf = rowIndex < Math.floor(rows / 2);
	if (leftHalf && topHalf) return '#6699bb'; // NORTH (blue)
	if (!leftHalf && topHalf) return '#7a9b52'; // EAST (green)
	if (leftHalf && !topHalf) return '#d9a24d'; // SOUTH (sand)
	return '#a48a6c'; // WEST (brown)
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
	const r = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + width - r, y);
	ctx.arcTo(x + width, y, x + width, y + r, r);
	ctx.lineTo(x + width, y + height - r);
	ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
	ctx.lineTo(x + r, y + height);
	ctx.arcTo(x, y + height, x, y + height - r, r);
	ctx.lineTo(x, y + r);
	ctx.arcTo(x, y, x + r, y, r);
	ctx.closePath();
}

export default function HexGridCanvas({ cols = 50, rows = 100, hexRadius = 12 }: HexGridCanvasProps) {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const devicePixelRatio = window.devicePixelRatio || 1;

		// Geometry for pointy-top hex grid (odd-q vertical layout)
		const hexHeight = Math.sqrt(3) * hexRadius; // vertical distance between parallel sides
		const horizStep = 1.5 * hexRadius; // distance between column centers
		const vertStep = hexHeight; // distance between row centers

		const canvasWidth = Math.ceil(hexRadius * (2 + 1.5 * (cols - 1)) + 2);
		const canvasHeight = Math.ceil(2 * hexRadius + vertStep * (rows - 1) + hexHeight / 2 + 2);

		canvas.style.width = `${canvasWidth}px`;
		canvas.style.height = `${canvasHeight}px`;
		canvas.width = Math.floor(canvasWidth * devicePixelRatio);
		canvas.height = Math.floor(canvasHeight * devicePixelRatio);

		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
		ctx.clearRect(0, 0, canvasWidth, canvasHeight);

		// Slight parchment background tint
		ctx.fillStyle = '#efe5d0';
		ctx.fillRect(0, 0, canvasWidth, canvasHeight);

		for (let col = 0; col < cols; col += 1) {
			const centerX = hexRadius + col * horizStep + 1; // +1 for padding
			for (let row = 0; row < rows; row += 1) {
				const offsetY = (col % 2 === 0) ? 0 : hexHeight / 2;
				const centerY = hexRadius + row * vertStep + offsetY + 1;

				const fill = pickQuadrantColor(col, row, cols, rows);
				ctx.fillStyle = fill;
				ctx.strokeStyle = '#39454f33';
				ctx.lineWidth = 1;

				drawHexagon(ctx, centerX, centerY, hexRadius - 0.5);
				ctx.fill();
				ctx.stroke();
			}
		}

		// Optional quadrant labels to match the reference design
		const labelSpecs: Array<{ text: string; sub?: string; x: number; y: number; color: string } > = [
			{ text: 'NORTH', sub: '+20% DEFENSE', x: canvasWidth * 0.25, y: canvasHeight * 0.25, color: '#2d4a5e' },
			{ text: 'EAST', sub: '+10% ATTACK', x: canvasWidth * 0.75, y: canvasHeight * 0.25, color: '#32492f' },
			{ text: 'SOUTH', sub: '+20% GOLD', x: canvasWidth * 0.25, y: canvasHeight * 0.75, color: '#7a4d1f' },
			{ text: 'WEST', sub: '+5% TO TASKS EXP', x: canvasWidth * 0.75, y: canvasHeight * 0.75, color: '#4a3b2e' },
		];

		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		for (const spec of labelSpecs) {
			// background plate
			const padX = 16;
			ctx.font = 'bold 26px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
			const mainTextWidth = ctx.measureText(spec.text).width;
			const plateWidth = mainTextWidth + padX * 2;
			const plateHeight = 44;
			ctx.fillStyle = `${spec.color}e6`;
			ctx.strokeStyle = '#00000020';
			ctx.lineWidth = 2;
			const plateX = spec.x - plateWidth / 2;
			const plateY = spec.y - plateHeight / 2;
			roundedRect(ctx, plateX, plateY, plateWidth, plateHeight, 8);
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = '#ffffff';
			ctx.fillText(spec.text, spec.x, spec.y);

			if (spec.sub) {
				ctx.font = '600 16px ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
				const subWidth = ctx.measureText(spec.sub).width + padX * 2;
				const subHeight = 30;
				const subY = plateY + plateHeight + 14;
				ctx.fillStyle = `${spec.color}cc`;
				roundedRect(ctx, spec.x - subWidth / 2, subY, subWidth, subHeight, 6);
				ctx.fill();
				ctx.fillStyle = '#ffffff';
				ctx.fillText(spec.sub, spec.x, subY + subHeight / 2);
			}
		}
	}, [cols, rows, hexRadius]);

	return (
		<div style={{ display: 'flex', justifyContent: 'center', padding: 12 }}>
			<canvas ref={canvasRef} />
		</div>
	);
} 