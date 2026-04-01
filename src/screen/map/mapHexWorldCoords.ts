/**
 * Мировые координаты центра гекса — та же формула, что в HexGridCanvasNew / PixiHexGrid.apiCoordsToScreen.
 */
export function apiHexToWorldXY(
	apiX: number,
	apiY: number,
	tileWidth: number,
	tileHeight: number,
	mapRows: number,
): { worldX: number; worldY: number } {
	const DIAG_DX = 79.06;
	const DIAG_DY = 12.19;
	const LINE_DX = 22.61;
	const LINE_DY = 67.0;
	const ROW_SHIFT_X = -tileWidth * 1.35;
	const ROW_SHIFT_Y = -tileHeight / 1.5;
	const ORIGIN_X = (mapRows - 1) * Math.abs(ROW_SHIFT_X);
	const ORIGIN_Y = (mapRows - 1) * Math.abs(ROW_SHIFT_Y);
	const worldX = ORIGIN_X + apiX * DIAG_DX + apiY * LINE_DX + apiY * ROW_SHIFT_X;
	const worldY = ORIGIN_Y + apiX * DIAG_DY + apiY * LINE_DY + apiY * ROW_SHIFT_Y;
	return { worldX, worldY };
}

const RAY_EPS = 1e-6;

/**
 * Точка на луче center → target у границы прямоугольника [0, w] × [0, h] (координаты canvas),
 * сдвинутая внутрь на edgeInset пикселей вдоль луча от края.
 */
export function canvasEdgePointToward(
	centerX: number,
	centerY: number,
	targetX: number,
	targetY: number,
	width: number,
	height: number,
	edgeInset: number,
): { x: number; y: number } {
	let dx = targetX - centerX;
	let dy = targetY - centerY;
	const len = Math.hypot(dx, dy);
	if (len < RAY_EPS) {
		return { x: width - edgeInset, y: height - edgeInset };
	}
	dx /= len;
	dy /= len;

	let tMin = Infinity;
	const consider = (t: number) => {
		if (t > RAY_EPS && t < tMin) tMin = t;
	};

	if (dx > RAY_EPS) consider((width - centerX) / dx);
	if (dx < -RAY_EPS) consider(-centerX / dx);
	if (dy > RAY_EPS) consider((height - centerY) / dy);
	if (dy < -RAY_EPS) consider(-centerY / dy);

	if (!Number.isFinite(tMin)) {
		return {
			x: Math.max(edgeInset, width - edgeInset),
			y: Math.max(edgeInset, height - edgeInset),
		};
	}

	const bx = centerX + tMin * dx;
	const by = centerY + tMin * dy;
	return {
		x: bx - dx * edgeInset,
		y: by - dy * edgeInset,
	};
}
