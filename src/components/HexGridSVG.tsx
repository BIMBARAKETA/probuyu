import { useRef, useState, useCallback, useEffect } from 'react';
import type { ReactElement, PointerEvent as ReactPointerEvent } from 'react';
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
	grassIconByZone?: Partial<Record<ApiTile['zone'], string>>;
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
	grassIconByZone = {},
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
	// Account for extra tiles in later rows (combine both rules)
	const maxOffsetEvery2Rows = Math.floor((rows - 1) / 2);
	const maxOffsetEvery4Rows = rows <= 3 ? 0 : Math.floor((rows - 4) / 4) + 1;
	const maxColOffset = maxOffsetEvery2Rows + maxOffsetEvery4Rows;
	const maxCols = cols + maxColOffset;
	const width = Math.ceil(ORIGIN_X + (maxCols - 1) * DIAG_DX + (rows - 1) * LINE_DX + hexWidth);
	const height = Math.ceil(ORIGIN_Y + (maxCols - 1) * DIAG_DY + (rows - 1) * LINE_DY + hexHeight);

	// Zoom limits and clamping
	const MIN_SCALE = 1;
	const MAX_SCALE = 100;
	const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

	// Deterministic 10% chance based on coords
	function hasGrass(col: number, row: number): boolean {
		let h = (col * 73856093) ^ (row * 19349663);
		h ^= (h >>> 13);
		h = (h * 1274126177) >>> 0;
		return (h % 100) < 10;
	}

	// --- Rendering Layers ---
	const tilesLayer: ReactElement[] = [];
	const grassesLayer: ReactElement[] = [];
	const hpBarsLayer: ReactElement[] = [];
	const minesLayer: ReactElement[] = [];
	const capitalsLayer: ReactElement[] = [];

	for (let row = 0; row < rows; row += 1) {
		// Calculate column offset: combine both rules
		// Rule 1: every 2 rows add 1 tile offset
		const offsetEvery2Rows = Math.floor(row / 2);
		// Rule 2: every 4 rows add 1 additional tile offset (starting from row 3)
		const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
		// Combined offset from previous rules
		const colOffset = offsetEvery2Rows + offsetEvery4Rows;
		const totalCols = cols + colOffset;
		
		// Rule 3: limit tiles based on row position
		let startCol, endCol;
		
		// For top half: draw last N tiles (current behavior)
		// For bottom half: draw first N tiles (mirror behavior)
		const midRow = Math.floor(rows / 2);
		
		if (row <= midRow) {
			// Top half: draw last N tiles
			const additionalTiles = row * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = Math.max(0, totalCols - maxTilesToDraw);
			endCol = totalCols;
		} else {
			// Bottom half: draw first N tiles (mirror of top)
			const mirrorRow = rows - 1 - row; // mirror position from top
			const additionalTiles = mirrorRow * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = 0;
			endCol = Math.min(totalCols, maxTilesToDraw);
		}
		
		for (let col = startCol; col < endCol; col += 1) {
			const x = Math.round(ORIGIN_X + col * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
			const y = Math.round(ORIGIN_Y + col * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);

			// Map visual coordinates back to API coordinates
			const apiCol = col - colOffset;
			const isValidApiTile = apiCol >= 0 && apiCol < cols;

			// Tile
			const tileSvg = getTileSvg && isValidApiTile ? getTileSvg(apiCol, row) : undefined;
			if (tileSvg) {
				tilesLayer.push(
					<image
						key={`tile-${col}-${row}`}
						href={tileSvg}
						x={x}
						y={y}
						width={hexWidth}
						height={hexHeight}
						onClick={() => isValidApiTile && onTileClick?.(apiCol, row)}
						style={{ cursor: onTileClick ? 'pointer' : 'default' }}
					/>
				);
			}

			// Grass (10% chance) centered on tile and color-matched by zone
			const apiTile = isValidApiTile ? apiTiles.find(t => t.x === apiCol && t.y === row) : undefined;
			if (apiTile && hasGrass(col, row)) {
				const grassHref = apiTile.zone ? grassIconByZone[apiTile.zone] : undefined;
				if (grassHref) {
					const size = hexWidth * 0.35;
					const gx = x + (hexWidth - size) / 2;
					const gy = y + (hexHeight - size) / 2;
					grassesLayer.push(
						<image key={`grass-${col}-${row}`} href={grassHref} x={gx} y={gy} width={size} height={size} preserveAspectRatio="xMidYMid meet" />
					);
				}
			}

			// HP Bar (only for tiles that are within visible boundaries)
			if (apiTile && apiTile.hp_current < apiTile.hp_max && col >= startCol && col < endCol) {
				const hpBarWidth = hexWidth * 0.7;
				const hpBarHeight = 6;
				const hpPercent = apiTile.hp_current / apiTile.hp_max;
				const hpX = x + (hexWidth - hpBarWidth) / 2 + HP_OFFSET_X;
				const hpY = y - hpBarHeight * 0.7 + HP_OFFSET_Y;

				hpBarsLayer.push(
					<g key={`hp-${col}-${row}`}>
						{/* Background HP bar */}
						<rect 
							x={hpX} y={hpY} 
							width={hpBarWidth} 
							height={hpBarHeight} 
							fill="rgba(0, 0, 0, 0.4)" 
							stroke="#000000" 
							strokeWidth={0.5}
							rx={4} ry={4}
						/>
						{/* Inner shadow effect */}
						<rect 
							x={hpX + 0.5} y={hpY + 0.5} 
							width={hpBarWidth - 1} 
							height={3} 
							fill="rgba(255, 255, 255, 0.1)" 
							rx={3.5} ry={3.5}
						/>
						{/* Current HP bar */}
						<rect 
							x={hpX + 0.5} y={hpY + 0.5} 
							width={(hpBarWidth - 1) * hpPercent} 
							height={hpBarHeight - 1} 
							fill="#B3FD09" 
							rx={4} ry={4}
						/>
						{/* Inner highlight for HP bar */}
						{hpPercent > 0 && (
							<rect 
								x={hpX + 1} y={hpY + 1} 
								width={Math.max(0, (hpBarWidth - 2) * hpPercent)} 
								height={2} 
								fill="rgba(255, 255, 255, 0.5)" 
								rx={3.5} ry={3.5}
							/>
						)}
					</g>
				);
			}
		}
	}

	// Mines
	for (const m of mines) {
		// Convert API coordinates to visual coordinates with all rules applied
		const apiCol = m.x;
		const row = m.y;
		
		// Apply same logic as for tiles
		const offsetEvery2Rows = Math.floor(row / 2);
		const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
		const colOffset = offsetEvery2Rows + offsetEvery4Rows;
		const totalCols = cols + colOffset;
		const visualCol = apiCol + colOffset;
		
		// Check if this mine is in visible area (apply rule 3)
		let startCol, endCol;
		const midRow = Math.floor(rows / 2);
		
		if (row <= midRow) {
			// Top half: draw last N tiles
			const additionalTiles = row * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = Math.max(0, totalCols - maxTilesToDraw);
			endCol = totalCols;
		} else {
			// Bottom half: draw first N tiles (mirror of top)
			const mirrorRow = rows - 1 - row;
			const additionalTiles = mirrorRow * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = 0;
			endCol = Math.min(totalCols, maxTilesToDraw);
		}
		
		// Only draw mine if it's in visible range
		if (visualCol >= startCol && visualCol < endCol) {
			const x = Math.round(ORIGIN_X + visualCol * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
			const y = Math.round(ORIGIN_Y + visualCol * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);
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
	}

	// Capitals
	for (const c of capitals) {
		// Convert API coordinates to visual coordinates with all rules applied
		const apiCol = c.x;
		const row = c.y;
		
		// Apply same logic as for tiles
		const offsetEvery2Rows = Math.floor(row / 2);
		const offsetEvery4Rows = row < 3 ? 0 : Math.floor((row - 3) / 4) + 1;
		const colOffset = offsetEvery2Rows + offsetEvery4Rows;
		const totalCols = cols + colOffset;
		const visualCol = apiCol + colOffset;
		
		// Check if this capital is in visible area (apply rule 3)
		let startCol, endCol;
		const midRow = Math.floor(rows / 2);
		
		if (row <= midRow) {
			// Top half: draw last N tiles
			const additionalTiles = row * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = Math.max(0, totalCols - maxTilesToDraw);
			endCol = totalCols;
		} else {
			// Bottom half: draw first N tiles (mirror of top)
			const mirrorRow = rows - 1 - row;
			const additionalTiles = mirrorRow * 3;
			const maxTilesToDraw = Math.min(colOffset + additionalTiles, totalCols);
			startCol = 0;
			endCol = Math.min(totalCols, maxTilesToDraw);
		}
		
		// Only draw capital if it's in visible range
		if (visualCol >= startCol && visualCol < endCol) {
			const x = Math.round(ORIGIN_X + visualCol * DIAG_DX + row * LINE_DX + row * ROW_SHIFT_X);
			const y = Math.round(ORIGIN_Y + visualCol * DIAG_DY + row * LINE_DY + row * ROW_SHIFT_Y);
			const cx = x + hexWidth / 2;
			const cy = y + hexHeight / 2;
			const outer = hexWidth * 0.3;
			const inner = outer * 0.45;
			const points = computeStarPoints(cx, cy, 5, outer, inner);
			capitalsLayer.push(
				<polygon key={`cap-${c.x}-${c.y}`} points={points} fill="#ffd34d" stroke="#a07200" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
			);
		}
	}

	// --- Interaction State & Handlers ---
	const svgRef = useRef<SVGSVGElement | null>(null);
	const [view, setView] = useState({ x: 0, y: 0, scale: MIN_SCALE });
	const panState = useRef<{
		isPanning: boolean;
		startPos: { x: number, y: number };
		startView: { x: number, y: number };
	} | null>(null);
	const panThreshold = 2;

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
		const currentPanState = panState.current;
		if (!currentPanState) return;

		const dx = e.clientX - currentPanState.startPos.x;
		const dy = e.clientY - currentPanState.startPos.y;

		if (!currentPanState.isPanning && Math.hypot(dx, dy) > panThreshold) {
			currentPanState.isPanning = true;
		}

		if (currentPanState.isPanning && currentPanState.startView) {
			const startView = currentPanState.startView;
			const sensitivity = 20; // Увеличиваем чувствительность в 2 раза
			setView(prev => ({
				...prev,
				x: startView.x + dx * sensitivity,
				y: startView.y + dy * sensitivity,
			}));
		}
	}, []);

	const onPointerUp = useCallback((e: ReactPointerEvent<SVGSVGElement>) => {
		e.currentTarget.releasePointerCapture(e.pointerId);
		if (panState.current && !panState.current.isPanning) {
			// Click: find nearest tile center
			const p = screenToSvg(e.clientX, e.clientY);
			const worldX = (p.x - view.x) / view.scale;
			const worldY = (p.y - view.y) / view.scale;

			let bestApiCol = -1, bestRow = -1;
			let bestDist = Infinity;
			for (let r = 0; r < rows; r += 1) {
				const rOffsetEvery2Rows = Math.floor(r / 2);
				const rOffsetEvery4Rows = r < 3 ? 0 : Math.floor((r - 3) / 4) + 1;
				const rColOffset = rOffsetEvery2Rows + rOffsetEvery4Rows;
				const rTotalCols = cols + rColOffset;
				
				// Apply rule 3 for click detection (mirror logic)
				let rStartCol, rEndCol;
				const rMidRow = Math.floor(rows / 2);
				
				if (r <= rMidRow) {
					// Top half: draw last N tiles
					const rAdditionalTiles = r * 3;
					const rMaxTilesToDraw = Math.min(rColOffset + rAdditionalTiles, rTotalCols);
					rStartCol = Math.max(0, rTotalCols - rMaxTilesToDraw);
					rEndCol = rTotalCols;
				} else {
					// Bottom half: draw first N tiles (mirror of top)
					const rMirrorRow = rows - 1 - r;
					const rAdditionalTiles = rMirrorRow * 3;
					const rMaxTilesToDraw = Math.min(rColOffset + rAdditionalTiles, rTotalCols);
					rStartCol = 0;
					rEndCol = Math.min(rTotalCols, rMaxTilesToDraw);
				}
				
				for (let c = rStartCol; c < rEndCol; c += 1) {
					const cx = ORIGIN_X + c * DIAG_DX + r * LINE_DX + r * ROW_SHIFT_X + hexWidth / 2;
					const cy = ORIGIN_Y + c * DIAG_DY + r * LINE_DY + r * ROW_SHIFT_Y + hexHeight / 2;
					const d = Math.hypot(worldX - cx, worldY - cy);
					if (d < bestDist) { 
						bestDist = d; 
						const apiCol = c - rColOffset;
						if (apiCol >= 0 && apiCol < cols) {
							bestApiCol = apiCol; 
							bestRow = r; 
						}
					}
				}
			}
			if (bestApiCol !== -1) onTileClick?.(bestApiCol, bestRow);
		}
		panState.current = null;
	}, [view, screenToSvg, onTileClick, cols, rows, hexWidth, hexHeight]);

	// Use useEffect to add native wheel listener to avoid passive event listener issues
	useEffect(() => {
		const svg = svgRef.current;
		if (!svg) return;

		const handleWheel = (e: globalThis.WheelEvent) => {
			e.preventDefault();
			const { clientX, clientY, deltaY } = e;
			const pt = svg.createSVGPoint();
			pt.x = clientX;
			pt.y = clientY;
			const ctm = svg.getScreenCTM();
			const p = ctm ? pt.matrixTransform(ctm.inverse()) : pt;
			const zoomFactor = Math.pow(1.005, -deltaY);
			
			setView(prev => {
				const s = clamp(prev.scale * zoomFactor, MIN_SCALE, MAX_SCALE);
				const dx = (p.x - prev.x) * (1 - s / prev.scale);
				const dy = (p.y - prev.y) * (1 - s / prev.scale);
				return {
					x: prev.x + dx,
					y: prev.y + dy,
					scale: s,
				};
			});
		};

		svg.addEventListener('wheel', handleWheel, { passive: false });
		return () => svg.removeEventListener('wheel', handleWheel);
	}, []);

	return (
		<svg
			ref={svgRef}
			viewBox={`0 0 ${width} ${height}`}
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
				shapeRendering: 'crispEdges',
			}}
		>
			<g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
				{tilesLayer}
				{grassesLayer}
				{hpBarsLayer}
				{minesLayer}
				{capitalsLayer}
			</g>
		</svg>
	);
} 