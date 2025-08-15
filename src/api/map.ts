export interface ApiTile {
	tile_id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	level: number;
	hp_current: number;
	hp_max: number;
	defense_pct: number;
	owner_fraction_id: string | null;
	is_capital: boolean;
	upgrade_status: string | null;
	upgrade_target_level: number | null;
	upgrade_cost: number | null;
	upgrade_contributed: number | null;
	upgrade_started_at: string | null;
	upgrade_ready_at: string | null;
	upgrade_failed_at: string | null;
}

export type MineType = 'DEFAULT' | 'IMPROVED' | 'EPIC';

export interface ApiMine {
	mine_id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	mine_type: MineType;
	output: number;
	hp_current: number;
	hp_max: number;
	owner_fraction_id: string | null;
}

export interface MapResponse {
	tiles: ApiTile[];
	mines: ApiMine[];
}

const BASE_URL = 'https://pxl-api.ru.tuna.am';
const MAP_URL = `${BASE_URL}/api/game/map`;

function authHeaders() {
	const token = (localStorage.getItem('jwt') || 'mock').trim();
	return {
		Accept: 'application/json',
		Authorization: `Bearer ${token}`,
	};
}

export async function fetchMap(signal?: AbortSignal): Promise<MapResponse> {
	const res = await fetch(MAP_URL, { headers: authHeaders(), signal });
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function fetchMapWithProgress(onProgress?: (loaded: number, total?: number) => void, signal?: AbortSignal): Promise<MapResponse> {
	const res = await fetch(MAP_URL, { headers: authHeaders(), signal });
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
	}

	const totalHeader = res.headers.get('content-length');
	const total = totalHeader ? parseInt(totalHeader, 10) : undefined;

	if (!res.body || typeof (res.body as any).getReader !== 'function') {
		const data = await res.json();
		onProgress?.(1, 1);
		return data;
	}

	const reader = res.body.getReader();
	const decoder = new TextDecoder();
	let received = 0;
	let text = '';
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		received += value.byteLength;
		text += decoder.decode(value, { stream: true });
		onProgress?.(received, total);
	}
	text += decoder.decode();
	return JSON.parse(text);
} 