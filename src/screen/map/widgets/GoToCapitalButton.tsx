import type { ReactElement } from 'react';
import { useMemo } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { useTranslation } from '../../../localization';
import upgradeIcon from '../../../assets/common/upgrade.webp';
import { apiHexToWorldXY, canvasEdgePointToward } from '../mapHexWorldCoords';

const EDGE_INSET_PX = 12;
const VISIBLE_MARGIN_PX = 48;

const capitalTileAssets = import.meta.glob('../../../assets/map/illustrations_webp/capitals/**/*.webp', {
	eager: true,
	query: '?url',
	import: 'default',
}) as Record<string, string>;

type CapitalZone = ApiTile['zone'];

export type MyCapitalCell = {
	x: number;
	y: number;
	zone: CapitalZone;
	level: number;
};

function getCapitalImageUrl(zone: CapitalZone, level: number): string {
	const zoneNames: Record<CapitalZone, string> = {
		NORTH: 'north',
		EAST: 'east',
		SOUTH: 'south',
		WEST: 'west',
	};
	const zn = zoneNames[zone];
	const key = `../../../assets/map/illustrations_webp/capitals/${zn}/lvl_${level}.webp`;
	const fallback = `../../../assets/map/illustrations_webp/capitals/${zn}/lvl_1.webp`;
	return capitalTileAssets[key] ?? capitalTileAssets[fallback] ?? '';
}

export function useMyCapitalHex(
	clientFactionId: string | null,
	factions: FactionListItem[],
	tiles: ApiTile[],
): MyCapitalCell | null {
	return useMemo(() => {
		if (!clientFactionId) return null;
		const my = factions.find((f) => f.id === clientFactionId);
		if (!my) return null;

		let tile: ApiTile | undefined;
		if (my.capital_tile_id) {
			tile = tiles.find((x) => x.id === my.capital_tile_id);
		}
		if (!tile && my.capital?.x != null && my.capital?.y != null) {
			tile = tiles.find((t) => t.x === my.capital!.x && t.y === my.capital!.y);
		}
		if (tile) {
			return {
				x: tile.x,
				y: tile.y,
				zone: tile.zone,
				level: Math.max(1, Math.floor(Number(tile.level) || 1)),
			};
		}
		if (my.capital?.x != null && my.capital?.y != null) {
			return { x: my.capital.x, y: my.capital.y, zone: 'NORTH', level: 1 };
		}
		return null;
	}, [clientFactionId, factions, tiles]);
}

export interface GoToCapitalButtonProps {
	myCapitalHex: MyCapitalCell | null;
	mapReady: boolean;
	mapActive: boolean;
	canvasOffset: { width: number; height: number };
	viewport: { x: number; y: number; scale: number };
	rows: number;
	tileWidth: number;
	tileHeight: number;
	onRequestFocus: () => void;
}

const ARROW_HEIGHT_PX = 100;
const ARROW_WIDTH_PX = 100;
const CAPITAL_ICON_SIZE_PX = 52;
/** Доп. отступ центра кнопки от левого и правого края canvas. */
const CLAMP_INSET_HORIZONTAL_PX = 2;
/** Доп. отступ центра кнопки от верхнего и нижнего края canvas. */
const CLAMP_INSET_VERTICAL_PX = 12;

/**
 * Центр блока (translate -50% -50%) так, чтобы весь прямоугольник [w×h] лежал внутри canvas с полями insetH / insetV.
 */
function clampCenterForBox(
	x: number,
	y: number,
	cw: number,
	ch: number,
	boxW: number,
	boxH: number,
	insetH: number,
	insetV: number,
): { x: number; y: number } {
	const halfW = boxW / 2;
	const halfH = boxH / 2;
	let nx = x;
	let ny = y;
	const minX = halfW + insetH;
	const maxX = cw - halfW - insetH;
	const minY = halfH + insetV;
	const maxY = ch - halfH - insetV;
	if (maxX >= minX) {
		nx = Math.min(Math.max(x, minX), maxX);
	} else {
		nx = cw / 2;
	}
	if (maxY >= minY) {
		ny = Math.min(Math.max(y, minY), maxY);
	} else {
		ny = ch / 2;
	}
	return { x: nx, y: ny };
}

/**
 * Кнопка к столице: превью текстуры столицы; позиция на луче center(canvas) → столица у края canvas.
 */
export default function GoToCapitalButton({
	myCapitalHex,
	mapReady,
	mapActive,
	canvasOffset,
	viewport,
	rows,
	tileWidth,
	tileHeight,
	onRequestFocus,
}: GoToCapitalButtonProps): ReactElement | null {
	const { t } = useTranslation();
	const capitalImageSrc = useMemo(
		() => (myCapitalHex ? getCapitalImageUrl(myCapitalHex.zone, myCapitalHex.level) : ''),
		[myCapitalHex],
	);

	const isCapitalVisibleOnCanvas = useMemo(() => {
		if (!myCapitalHex || !mapReady) return true;
		const { width: cw, height: ch } = canvasOffset;
		if (cw < 8 || ch < 8) return true;
		const { worldX, worldY } = apiHexToWorldXY(
			myCapitalHex.x,
			myCapitalHex.y,
			tileWidth,
			tileHeight,
			rows,
		);
		const m = VISIBLE_MARGIN_PX;
		const sx = worldX * viewport.scale - viewport.x;
		const sy = worldY * viewport.scale - viewport.y;
		return sx >= -m && sy >= -m && sx <= cw + m && sy <= ch + m;
	}, [myCapitalHex, mapReady, canvasOffset.width, canvasOffset.height, viewport.x, viewport.y, viewport.scale, rows, tileWidth, tileHeight]);

	const position = useMemo(() => {
		if (!myCapitalHex || !mapReady || !mapActive || isCapitalVisibleOnCanvas) return null;
		const cw = canvasOffset.width;
		const ch = canvasOffset.height;
		if (cw < 8 || ch < 8) return null;
		const { worldX, worldY } = apiHexToWorldXY(
			myCapitalHex.x,
			myCapitalHex.y,
			tileWidth,
			tileHeight,
			rows,
		);
		const capX = worldX * viewport.scale - viewport.x;
		const capY = worldY * viewport.scale - viewport.y;
		const raw = canvasEdgePointToward(cw / 2, ch / 2, capX, capY, cw, ch, EDGE_INSET_PX);
		const angleDeg = Math.atan2(capY - raw.y, capX - raw.x) * (180 / Math.PI) + 90;
		const clamped = clampCenterForBox(
			raw.x,
			raw.y,
			cw,
			ch,
			ARROW_WIDTH_PX,
			ARROW_HEIGHT_PX,
			CLAMP_INSET_HORIZONTAL_PX,
			CLAMP_INSET_VERTICAL_PX,
		);
		return { ...clamped, angleDeg };
	}, [
		myCapitalHex,
		mapReady,
		mapActive,
		isCapitalVisibleOnCanvas,
		canvasOffset.width,
		canvasOffset.height,
		viewport.x,
		viewport.y,
		viewport.scale,
		rows,
		tileWidth,
		tileHeight,
	]);

	if (!position || !capitalImageSrc) return null;

	const label = t('map/camera/go_to_capital');

	return (
		<button
			type="button"
			onClick={onRequestFocus}
			aria-label={label}
			title={label}
			style={{
				position: 'absolute',
				left: position.x,
				top: position.y,
				transform: `translate(-50%, -50%) rotate(${position.angleDeg}deg)`,
				zIndex: 10,
				padding: 0,
				margin: 0,
				background: 'transparent',
				border: 'none',
				cursor: 'pointer',
				touchAction: 'manipulation',
				overflow: 'visible',
				lineHeight: 0,
			}}
		>
			<div
				style={{
					position: 'relative',
					width: ARROW_WIDTH_PX,
					height: ARROW_HEIGHT_PX,
				}}
			>
				<img
					src={upgradeIcon}
					alt=""
					draggable={false}
					style={{
						display: 'block',
						width: ARROW_WIDTH_PX,
						height: ARROW_HEIGHT_PX,
						objectFit: 'fill',
						pointerEvents: 'none',
						userSelect: 'none',
					}}
				/>
				<img
					src={capitalImageSrc}
					alt=""
					draggable={false}
					style={{
						position: 'absolute',
						left: '50%',
						top: '50%',
						width: CAPITAL_ICON_SIZE_PX,
						height: CAPITAL_ICON_SIZE_PX,
						objectFit: 'contain',
						transform: `translate(-50%, -50%) rotate(${-position.angleDeg}deg)`,
						pointerEvents: 'none',
						userSelect: 'none',
					}}
				/>
			</div>
		</button>
	);
}
