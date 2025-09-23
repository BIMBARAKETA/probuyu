import { useRef, useState, useCallback } from 'react';
import type { ReactElement, WheelEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { ApiMine, ApiTile, MineType } from '../api/map';

interface HexGridSVGProps {
	cols?: number;
	rows?: number;
	tileWidth?: number;
	tileHeight?: number;
	className?: string;
	tiles?: ApiTile[];
	getTileSvg?: (x: number, y: number) => string | undefined;
	onTileClick?: (x: number, y: number) => void;
	mines?: ApiMine[];
	mineIconByType?: Record<MineType, string>;
	capitals?: Array<{ x: number; y: number }>;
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

export default function HexGridSVG({
	cols = 50,
	rows = 100,
	tileWidth = 62,
	tileHeight = 41,
	className,
	tiles: apiTiles = [],
	getTileSvg,
	onTileClick,
	mines = [],
	mineIconByType,
	capitals = [],
}: HexGridSVGProps) {
	// --- Layout Constants ---
	const hexWidth = tileWidth;
	const hexHeight = tileHeight;

	// Diagonal lattice basis (measured)
	const DIAG_DX = 49.96; // along line (X)
	const DIAG_DY = 8.69;  // along line (Y)
	const LINE_DX = 45.61; // to next line (X)
	const LINE_DY = 50.5;  // to next line (Y)

	// Row shifts
	const ROW_SHIFT_X = -hexWidth * 1.35; // each next line one and a half hexes left
	const ROW_SHIFT_Y = -hexHeight / 1.5;  // each next line half hex height up

	// Visual correction for HP bar centering on isometric hex
	const HP_OFFSET_X = -hexWidth * 0.18; // shift slightly left (~12% of hex width)
	const HP_OFFSET_Y = -hexHeight * 0.1; // raise slightly

	// Origins to keep coordinates non-negative
	const ORIGIN_X = (rows - 1) * Math.abs(ROW_SHIFT_X);
	const ORIGIN_Y = (rows - 1) * Math.abs(ROW_SHIFT_Y);

	// Canvas extents (content size equals viewBox at scale=1)
	const width = Math.ceil(ORIGIN_X + (cols - 1) * DIAG_DX + (rows - 1) * LINE_DX + hexWidth);
	const height = Math.ceil(ORIGIN_Y + (cols - 1) * DIAG_DY + (rows - 1) * LINE_DY + hexHeight);

	// Zoom limits and clamping
	const MIN_SCALE = 1;
	const MAX_SCALE = 20;
	const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
	const clampView = useCallback((x: number, y: number, s: number) => {
		const scale = clamp(s, MIN_SCALE, MAX_SCALE);
		const minX = width - width * scale;
		const minY = height - height * scale;
		return {
			x: clamp(x, minX, 0),
			y: clamp(y, minY, 0),
			scale,
		};
	}, [width, height]);

	// --- Rendering Layers ---
	const tilesLayer: ReactElement[] = [];
	const hpBarsLayer: ReactElement[] = [];
	const minesLayer: ReactElement[] = [];
	const capitalsLayer: ReactElement[] = [];

	for (let row = 0; row < rows; row += 1) {
		for (let col = 0; col < cols; col += 1) {
			const x = Math.round(ORIGIN_X + col * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
			const y = Math.round(ORIGIN_Y + col * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);

			// Tile
			const tileSvg = getTileSvg ? getTileSvg(col, row) : undefined;
			if (tileSvg) {
				tilesLayer.push(
					<image
						key={`tile-${col}-${row}`}
						href={tileSvg}
						x={x}
						y={y}
						width={hexWidth}
						height={hexHeight}
						onClick={() => onTileClick?.(col, row)}
						style={{ cursor: onTileClick ? 'pointer' : 'default' }}
					/>
				);
			}

			// HP Bar
			const apiTile = apiTiles.find(t => t.x === col && t.y === row);
			if (apiTile && apiTile.hp_current < apiTile.hp_max) {
				const hpBarWidth = hexWidth * 0.7;
				const hpBarHeight = 8;
				const hpPercent = apiTile.hp_current / apiTile.hp_max;
				const hpX = x + (hexWidth - hpBarWidth) / 2 + HP_OFFSET_X;
				const hpY = y - hpBarHeight * 0.7 + HP_OFFSET_Y;

				hpBarsLayer.push(
					<g key={`hp-${col}-${row}`} transform={`translate(${hpX.toFixed(4)}, ${hpY.toFixed(4)})`}>
						<rect x={0} y={0} width={hpBarWidth} height={hpBarHeight} fill="#222222" rx={4} ry={4} />
						<rect x={1} y={1} width={(hpBarWidth - 2) * hpPercent} height={hpBarHeight - 2} fill="#B3FD09" rx={3} ry={3} />
						<text x={hpBarWidth / 2} y={hpBarHeight / 2} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={6} fontWeight="bold" style={{ pointerEvents: 'none', userSelect: 'none' }}>
							{apiTile.hp_current} HP
						</text>
					</g>
				);
			}
		}
	}

	// Mines
	for (const m of mines) {
		const x = Math.round(ORIGIN_X + m.x * DIAG_DX + m.y * LINE_DX + m.y * ROW_SHIFT_X);
		const y = Math.round(ORIGIN_Y + m.x * DIAG_DY + m.y * LINE_DY + m.y * ROW_SHIFT_Y);
		const size = hexWidth * 0.5;
		const mineX = x + (hexWidth - size) / 2;
		const mineY = y + (hexHeight - size) / 2;
		const href = mineIconByType?.[m.mine_type];
		if (href) {
			minesLayer.push(
				<image key={m.mine_id} href={href} x={mineX} y={mineY} width={size} height={size} preserveAspectRatio="xMidYMid meet" />
			);
		}
	}

	// Capitals
	for (const c of capitals) {
		const x = Math.round(ORIGIN_X + c.x * DIAG_DX + c.y * LINE_DX + c.y * ROW_SHIFT_X);
		const y = Math.round(ORIGIN_Y + c.x * DIAG_DY + c.y * LINE_DY + c.y * ROW_SHIFT_Y);
		const cx = x + hexWidth / 2;
		const cy = y + hexHeight / 2;
		const outer = hexWidth * 0.3;
		const inner = outer * 0.45;
		const points = computeStarPoints(cx, cy, 5, outer, inner);
		capitalsLayer.push(
			<polygon key={`cap-${c.x}-${c.y}`} points={points} fill="#ffd34d" stroke="#a07200" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
		);
	}

	// --- Interaction State & Handlers ---
	const svgRef = useRef<SVGSVGElement | null>(null);
	const [view, setView] = useState({ x: 0, y: 0, scale: MIN_SCALE });
	const panState = useRef<{
		isPanning: boolean;
		startPos: { x: number, y: number };
		startView: { x: number, y: number };
	} | null>(null);
	const panThreshold = 5;

	const screenToSvg = useCallback((clientX: number, clientY: number) => {
		const svg = svgRef.current;
		if (!svg) return { x: 0, y: 0 };
		const pt = svg.createSVGPoint();
		pt.x = clientX;
		pt.y = clientY;
		const ctm = svg.getScreenCTM();
		return ctm ? pt.matrixTransform(ctm.inverse()) : pt;
	}, []);

	const onPointerDown = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		if (e.button !== 0) return;
		e.currentTarget.setPointerCapture(e.pointerId);
		panState.current = {
			isPanning: false,
			startPos: { x: e.clientX, y: e.clientY },
			startView: { x: view.x, y: view.y },
		};
	}, [view]);

	const onPointerMove = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		if (!panState.current) return;

		const dx = e.clientX - panState.current.startPos.x;
		const dy = e.clientY - panState.current.startPos.y;

		if (!panState.current.isPanning && Math.hypot(dx, dy) > panThreshold) {
			panState.current.isPanning = true;
		}

		if (panState.current.isPanning) {
			setView(prev => {
				const next = clampView(panState.current!.startView.x + dx, panState.current!.startView.y + dy, prev.scale);
				return next;
			});
		}
	}, [clampView]);

	const onPointerUp = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		e.currentTarget.releasePointerCapture(e.pointerId);
		if (panState.current && !panState.current.isPanning) {
			// Click: find nearest tile center
			const p = screenToSvg(e.clientX, e.clientY);
			const worldX = (p.x - view.x) / view.scale;
			const worldY = (p.y - view.y) / view.scale;

			let bestCol = -1, bestRow = -1;
			let bestDist = Infinity;
			for (let r = 0; r < rows; r += 1) {
				for (let c = 0; c < cols; c += 1) {
					const cx = ORIGIN_X + c * DIAG_DX + r * LINE_DX + r * ROW_SHIFT_X + hexWidth / 2;
					const cy = ORIGIN_Y + c * DIAG_DY + r * LINE_DY + r * ROW_SHIFT_Y + hexHeight / 2;
					const d = Math.hypot(worldX - cx, worldY - cy);
					if (d < bestDist) { bestDist = d; bestCol = c; bestRow = r; }
				}
			}
			if (bestCol !== -1) onTileClick?.(bestCol, bestRow);
		}
		panState.current = null;
	}, [view, screenToSvg, onTileClick, cols, rows, hexWidth, hexHeight]);

	const onWheel = useCallback((e: WheelEvent<SVGSVGElement>) => {
		e.preventDefault();
		const { clientX, clientY, deltaY } = e;
		const p = screenToSvg(clientX, clientY);
		const zoomFactor = Math.pow(1.005, -deltaY);
		
		setView(prev => {
			const s = clamp(prev.scale * zoomFactor, MIN_SCALE, MAX_SCALE);
			const dx = (p.x - prev.x) * (1 - s / prev.scale);
			const dy = (p.y - prev.y) * (1 - s / prev.scale);
			return clampView(prev.x + dx, prev.y + dy, s);
		});
	}, [screenToSvg, clampView]);

	return (
		<svg
			ref={svgRef}
			viewBox={`0 0 ${width} ${height}`}
			className={className}
			onWheel={onWheel}
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
			style={{
				touchAction: 'none',
				cursor: panState.current?.isPanning ? 'grabbing' : 'grab',
				width: '100%',
				height: '100%',
				shapeRendering: 'crispEdges',
			}}
		>
			<g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
				{tilesLayer}
				{hpBarsLayer}
				{minesLayer}
				{capitalsLayer}
			</g>
		</svg>
	);
} 