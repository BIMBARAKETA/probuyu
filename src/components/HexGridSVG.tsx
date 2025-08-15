import { useMemo, useRef, useState, useCallback } from 'react';
import type { ReactElement, WheelEvent, PointerEvent as ReactPointerEvent } from 'react';

interface HexGridSVGProps {
	cols?: number;
	rows?: number;
	hexRadius?: number;
	className?: string;
	getFillColor?: (x: number, y: number) => string;
	onTileClick?: (x: number, y: number) => void;
}

function computeHexPoints(radius: number): string {
	// Pointy-top hexagon, starting at angle -30deg and stepping by 60deg
	const angleStep = Math.PI / 3;
	const startAngle = -Math.PI / 6;
	const points: Array<[number, number]> = [];
	for (let i = 0; i < 6; i += 1) {
		const angle = startAngle + i * angleStep;
		points.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
	}
	return points.map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(' ');
}

function pickQuadrantColor(columnIndex: number, rowIndex: number, cols: number, rows: number): string {
	const leftHalf = columnIndex < Math.floor(cols / 2);
	const topHalf = rowIndex < Math.floor(rows / 2);
	if (leftHalf && topHalf) return '#6699bb'; // NORTH (blue)
	if (!leftHalf && topHalf) return '#7a9b52'; // EAST (green)
	if (leftHalf && !topHalf) return '#d9a24d'; // SOUTH (sand)
	return '#a48a6c'; // WEST (brown)
}

function darken(hex: string, factor = 0.75): string {
	// hex: #rrggbb
	const r = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(1, 3), 16) * factor)));
	const g = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(3, 5), 16) * factor)));
	const b = Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(5, 7), 16) * factor)));
	const toHex = (n: number) => n.toString(16).padStart(2, '0');
	return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export default function HexGridSVG({ cols = 50, rows = 100, hexRadius = 12, className, getFillColor, onTileClick }: HexGridSVGProps) {
	// For pointy-top hexes in row-offset layout:
	// - Hex width = sqrt(3) * R
	// - Horizontal step between neighbors in a row = hexWidth
	// - Vertical step between rows = 1.5 * R
	// - Even rows are shifted right by hexWidth / 2
	const hexWidth = Math.sqrt(3) * hexRadius;
	const horizStep = hexWidth;
	const vertStep = 1.5 * hexRadius;

	// Canvas extents: keep half-hex padding on both sides and extra space for shifted rows
	const width = Math.ceil(hexWidth * cols + hexWidth);
	const height = Math.ceil(hexRadius * (2 + 1.5 * (rows - 1)));

	const hexPoints = useMemo(() => computeHexPoints(hexRadius), [hexRadius]);

	const tiles: ReactElement[] = [];
	for (let row = 0; row < rows; row += 1) {
		const rowShift = (row % 2 === 0) ? hexWidth / 2 : 0; // even rows shifted by half-hex width
		const cy = hexRadius + row * vertStep;
		for (let col = 0; col < cols; col += 1) {
			const cx = hexWidth / 2 + col * horizStep + rowShift;
			const baseFill = getFillColor ? getFillColor(col, row) : pickQuadrantColor(col, row, cols, rows);
			const stroke = darken(baseFill, 0.68);
			tiles.push(
				<g key={`${col}-${row}`} transform={`translate(${cx.toFixed(4)}, ${cy.toFixed(4)})`}>
					<polygon
						points={hexPoints}
						fill={baseFill}
						stroke={stroke}
						strokeWidth={0.8}
						strokeLinejoin="round"
						strokeLinecap="round"
						vectorEffect="non-scaling-stroke"
						onClick={onTileClick ? () => onTileClick(col, row) : undefined}
						style={{ cursor: onTileClick ? 'pointer' : 'default' }}
					/>
				</g>,
			);
		}
	}

	// Interaction: zoom around cursor (wheel) and pan (press + drag with threshold)
	const svgRef = useRef<SVGSVGElement | null>(null);
	const [scale, setScale] = useState<number>(1);
	const [tx, setTx] = useState<number>(0);
	const [ty, setTy] = useState<number>(0);
	const [isPanning, setIsPanning] = useState<boolean>(false);
	const activePointerId = useRef<number | null>(null);
	const lastPos = useRef<{ x: number; y: number } | null>(null);
	const startPos = useRef<{ x: number; y: number } | null>(null);

	const minZoom = 0.1;
	const maxZoom = 20;
	const panThreshold = 3; // px

	const screenToSvg = useCallback((clientX: number, clientY: number) => {
		const svg = svgRef.current;
		if (!svg) return { x: 0, y: 0 };
		const pt = svg.createSVGPoint();
		pt.x = clientX;
		pt.y = clientY;
		const ctm = svg.getScreenCTM();
		if (!ctm) return { x: 0, y: 0 };
		const inv = ctm.inverse();
		const p = pt.matrixTransform(inv);
		return { x: p.x, y: p.y };
	}, []);

	const handleWheel = useCallback((e: WheelEvent<SVGSVGElement>) => {
		e.preventDefault();
		const { clientX, clientY, deltaY } = e;
		const svgPoint = screenToSvg(clientX, clientY); // point in SVG viewport
		// Convert to world coordinates (pre-transform)
		const worldX = (svgPoint.x - tx) / scale;
		const worldY = (svgPoint.y - ty) / scale;
		const zoomFactor = Math.pow(1.1, -deltaY / 100);
		const nextScale = Math.min(maxZoom, Math.max(minZoom, scale * zoomFactor));
		// Recompute translation so the point under cursor stays fixed
		const nextTx = svgPoint.x - worldX * nextScale;
		const nextTy = svgPoint.y - worldY * nextScale;
		setTx(nextTx);
		setTy(nextTy);
		setScale(nextScale);
	}, [scale, tx, ty, screenToSvg]);

	const onPointerDown = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		if (e.button !== 0) return; // only primary button
		activePointerId.current = e.pointerId;
		const p = { x: e.clientX, y: e.clientY };
		startPos.current = p;
		lastPos.current = p;
		setIsPanning(false);
	}, []);

	const onPointerMove = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		if (activePointerId.current !== e.pointerId || !lastPos.current || !startPos.current) return;
		const dxTotal = e.clientX - startPos.current.x;
		const dyTotal = e.clientY - startPos.current.y;
		if (!isPanning && Math.hypot(dxTotal, dyTotal) >= panThreshold) {
			setIsPanning(true);
		}
		if (isPanning) {
			const dx = e.clientX - lastPos.current.x;
			const dy = e.clientY - lastPos.current.y;
			lastPos.current = { x: e.clientX, y: e.clientY };
			setTx((prev) => prev + dx / scale);
			setTy((prev) => prev + dy / scale);
		}
	}, [isPanning, scale]);

	const onPointerUp = useCallback(() => {
		activePointerId.current = null;
		setIsPanning(false);
		lastPos.current = null;
		startPos.current = null;
	}, []);

	return (
		<svg
			ref={svgRef}
			className={className}
			viewBox={`0 0 ${width} ${height}`}
			width={width}
			height={height}
			shapeRendering="geometricPrecision"
			xmlns="http://www.w3.org/2000/svg"
			onWheel={handleWheel}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
			onContextMenu={(e) => e.preventDefault()}
			style={{ display: 'block', background: '#efe5d0', margin: '0 auto', cursor: isPanning ? 'grabbing' : 'grab', touchAction: 'none' }}
		>
			<g transform={`translate(${tx} ${ty}) scale(${scale})`}>
				{tiles}
			</g>
		</svg>
	);
} 