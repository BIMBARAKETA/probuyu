import { useMemo, useRef, useState, useCallback } from 'react';
import type { ReactElement, WheelEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { ApiMine, MineType } from '../api/map';

interface HexGridSVGProps {
	cols?: number;
	rows?: number;
	hexRadius?: number;
	className?: string;
	getFillColor?: (x: number, y: number) => string;
	onTileClick?: (x: number, y: number) => void;
	mines?: ApiMine[];
	mineIconByType?: Record<MineType, string>;
	capitals?: Array<{ x: number; y: number }>;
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

function computeStarPoints(cx: number, cy: number, spikes: number, outerR: number, innerR: number): string {
	const step = Math.PI / spikes;
	let angle = -Math.PI / 2; // start at top
	const pts: Array<[number, number]> = [];
	for (let i = 0; i < spikes; i += 1) {
		pts.push([cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR]);
		angle += step;
		pts.push([cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR]);
		angle += step;
	}
	return pts.map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(' ');
}

export default function HexGridSVG({ cols = 50, rows = 100, hexRadius = 12, className, getFillColor, onTileClick, mines = [], mineIconByType, capitals = [] }: HexGridSVGProps) {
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

	// Mines overlay inside the same svg so it scales/pans with the grid
	const minesLayer: ReactElement[] = [];
	for (const m of mines) {
		const rowShift = (m.y % 2 === 0) ? hexWidth / 2 : 0;
		const cx = hexWidth / 2 + m.x * horizStep + rowShift;
		const cy = hexRadius + m.y * vertStep;
		const size = hexRadius * 2 * 0.9;
		const x = cx - size / 2;
		const y = cy - size / 2;
		const href = mineIconByType ? mineIconByType[m.mine_type] : undefined;
		if (href) {
			minesLayer.push(
				<image key={m.mine_id} href={href} x={x} y={y} width={size} height={size} preserveAspectRatio="xMidYMid meet" />
			);
		}
	}

	// Capitals overlay (star)
	const capitalsLayer: ReactElement[] = [];
	for (const c of capitals) {
		const rowShift = (c.y % 2 === 0) ? hexWidth / 2 : 0;
		const cx = hexWidth / 2 + c.x * horizStep + rowShift;
		const cy = hexRadius + c.y * vertStep;
		const outer = hexRadius * 0.6;
		const inner = outer * 0.45;
		const points = computeStarPoints(cx, cy, 5, outer, inner);
		capitalsLayer.push(
			<polygon key={`cap-${c.x}-${c.y}`} points={points} fill="#ffd34d" stroke="#a07200" strokeWidth={1} />
		);
	}

	// Interaction: wheel zoom around cursor + pan + pinch‑zoom on touch
	const svgRef = useRef<SVGSVGElement | null>(null);
	const [scale, setScale] = useState<number>(1);
	const [tx, setTx] = useState<number>(0);
	const [ty, setTy] = useState<number>(0);
	const [isPanning, setIsPanning] = useState<boolean>(false);
	const activePointerId = useRef<number | null>(null);
	const lastPos = useRef<{ x: number; y: number } | null>(null);
	const startPos = useRef<{ x: number; y: number } | null>(null);

	// Pinch state
	const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
	const isPinching = useRef<boolean>(false);
	const pinchStart = useRef<{
		distance: number;
		midSvg: { x: number; y: number };
		worldAtMid: { x: number; y: number };
		scale: number;
	} | null>(null);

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
		const svgPoint = screenToSvg(clientX, clientY);
		const worldX = (svgPoint.x - tx) / scale;
		const worldY = (svgPoint.y - ty) / scale;
		const zoomFactor = Math.pow(1.1, -deltaY / 100);
		const nextScale = Math.min(maxZoom, Math.max(minZoom, scale * zoomFactor));
		const nextTx = svgPoint.x - worldX * nextScale;
		const nextTy = svgPoint.y - worldY * nextScale;
		setTx(nextTx);
		setTy(nextTy);
		setScale(nextScale);
	}, [scale, tx, ty, screenToSvg]);

	function getTwoPointers(): [{ x: number; y: number }, { x: number; y: number }] | null {
		if (pointers.current.size !== 2) return null;
		const arr = Array.from(pointers.current.values());
		return [arr[0], arr[1]];
	}
	function distance(a: { x: number; y: number }, b: { x: number; y: number }): number {
		return Math.hypot(a.x - b.x, a.y - b.y);
	}
	function midpoint(a: { x: number; y: number }, b: { x: number; y: number }): { x: number; y: number } {
		return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
	}

	const onPointerDown = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		if (e.button !== 0) return; // only primary button
		pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

		if (pointers.current.size === 2) {
			const [p1, p2] = getTwoPointers()!;
			const dist = distance(p1, p2);
			const mid = midpoint(p1, p2);
			const midSvg = screenToSvg(mid.x, mid.y);
			const worldAtMid = { x: (midSvg.x - tx) / scale, y: (midSvg.y - ty) / scale };
			pinchStart.current = { distance: dist, midSvg, worldAtMid, scale };
			isPinching.current = true;
			setIsPanning(true); // чтобы не было клика после жеста
			return;
		}

		// single-finger: start possible pan
		activePointerId.current = e.pointerId;
		const p = { x: e.clientX, y: e.clientY };
		startPos.current = p;
		lastPos.current = p;
		setIsPanning(false);
	}, [scale, tx, ty, screenToSvg]);

	const onPointerMove = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		if (!pointers.current.has(e.pointerId)) return;
		pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

		if (isPinching.current && pointers.current.size === 2 && pinchStart.current) {
			const [p1, p2] = getTwoPointers()!;
			const dist = distance(p1, p2);
			const mid = midpoint(p1, p2);
			const midSvg = screenToSvg(mid.x, mid.y);
			const start = pinchStart.current;
			const scaleFactor = dist / start.distance;
			const nextScale = Math.min(maxZoom, Math.max(minZoom, start.scale * scaleFactor));
			const nextTx = midSvg.x - start.worldAtMid.x * nextScale;
			const nextTy = midSvg.y - start.worldAtMid.y * nextScale;
			setScale(nextScale);
			setTx(nextTx);
			setTy(nextTy);
			return;
		}

		// single-finger pan path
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
	}, [isPanning, scale, screenToSvg, maxZoom, minZoom]);

	const onPointerUp = useCallback((e?: ReactPointerEvent<SVGSVGElement>) => {
		if (e) pointers.current.delete(e.pointerId);
		if (isPinching.current && pointers.current.size < 2) {
			isPinching.current = false;
			pinchStart.current = null;
		}
		if (activePointerId.current === (e?.pointerId ?? null)) activePointerId.current = null;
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
				{minesLayer}
				{capitalsLayer}
			</g>
		</svg>
	);
} 