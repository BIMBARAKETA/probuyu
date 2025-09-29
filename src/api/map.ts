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

import { API_URL } from '../config';

// Toggle mocks on for design-only work
const USE_MOCKS = false; // Temporarily disabled to test real API

const MAP_URL = `${API_URL}/api/game/map`;

function authHeaders() {
	const token = (localStorage.getItem('jwt') || 'mock').trim();
	console.log('🔑 JWT token from localStorage:', token ? `${token.substring(0, 20)}...` : 'null');
	
	const headers = {
		Accept: 'application/json',
		Authorization: `Bearer ${token}`,
	};
	
	console.log('📤 Auth headers:', headers);
	return headers;
}

export async function fetchMap(signal?: AbortSignal): Promise<MapResponse> {
	if (USE_MOCKS) {
		return generateMockMap();
	}
	
	console.log('🌐 Fetching map from:', MAP_URL);
	console.log('📡 Headers:', authHeaders());
	
	try {
		const res = await fetch(MAP_URL, { headers: authHeaders(), signal });
		
		console.log('📊 Response status:', res.status, res.statusText);
		console.log('📋 Response headers:', Object.fromEntries(res.headers.entries()));
		
		if (!res.ok) {
			const text = await res.text().catch(() => '');
			console.error('❌ API Error Response:', text);
			throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
		}
		
		const data = await res.json();
		console.log('✅ API Response data:', data);
		console.log('📈 Tiles count:', data.tiles?.length || 0);
		console.log('⛏️ Mines count:', data.mines?.length || 0);
		
		return data;
	} catch (error) {
		console.error('💥 Fetch error:', error);
		throw error;
	}
}

export async function fetchMapWithProgress(onProgress?: (loaded: number, total?: number) => void, signal?: AbortSignal): Promise<MapResponse> {
	if (USE_MOCKS) {
		return generateMockMapWithProgress(onProgress);
	}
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

// ------------------ MOCKS ------------------
function pseudoUuid(seed: number): string {
    // Very small pseudo uuid for mock
    const s = Math.abs(Math.sin(seed) * 1e9) | 0;
    return `00000000-0000-4000-8000-${(s >>> 0).toString(16).padStart(12, '0').slice(0, 12)}`;
}

function zoneFor(x: number, y: number, cols: number, rows: number): ApiTile['zone'] {
    // Special transition zones for rows 45-56
    if (y >= 45 && y <= 56) {
        // First, calculate what the zone would be normally
        const centers = {
            'NORTH': { x: cols * 0.25, y: rows * 0.25 }, // Top-left - Teal
            'EAST':  { x: cols * 0.75, y: rows * 0.25 }, // Top-right - Green
            'WEST':  { x: cols * 0.25, y: rows * 0.75 }, // Bottom-left - Yellow
            'SOUTH': { x: cols * 0.75, y: rows * 0.75 }, // Bottom-right - Orange
        };
        let minD = Infinity;
        let originalZone: ApiTile['zone'] = 'NORTH';
        for (const [z, center] of Object.entries(centers)) {
            const d = Math.hypot(x - center.x, y - center.y);
            if (d < minD) {
                minD = d;
                originalZone = z as ApiTile['zone'];
            }
        }
        
        // Count current NORTH tiles in this row to maintain the same amount
        let northCount = 0;
        for (let testX = 0; testX < cols; testX++) {
            const testCenters = centers;
            let testMinD = Infinity;
            let testZone: ApiTile['zone'] = 'NORTH';
            for (const [z, center] of Object.entries(testCenters)) {
                const d = Math.hypot(testX - center.x, y - center.y);
                if (d < testMinD) {
                    testMinD = d;
                    testZone = z as ApiTile['zone'];
                }
            }
            if (testZone === 'NORTH') northCount++;
        }
        
        // Apply special transition rules
        if (y === 50) {
            if (x < northCount) return 'NORTH';
            if (x < northCount + 4) return 'EAST';
            return 'SOUTH';
        } else if (y === 49) {
            if (x < northCount) return 'NORTH';
            if (x < northCount + 8) return 'EAST';
            return 'SOUTH';
        } else if (y === 48) {
            if (x < northCount) return 'NORTH';
            if (x < northCount + 12) return 'EAST';
            return 'SOUTH';
        } else if (y === 47) {
            if (x < northCount) return 'NORTH';
            if (x < northCount + 16) return 'EAST';
            return 'SOUTH';
        } else if (y === 46) {
            if (x < northCount) return 'NORTH';
            if (x < northCount + 20) return 'EAST';
            return 'SOUTH';
        } else if (y === 45) {
            if (x < northCount) return 'NORTH';
            if (x < northCount + 24) return 'EAST';
            return 'SOUTH';
        } else if (y === 51) {
            if (x < 24 && originalZone === 'WEST') return 'NORTH';
            return originalZone;
        } else if (y === 52) {
            if (x < 20 && originalZone === 'WEST') return 'NORTH';
            return originalZone;
        } else if (y === 53) {
            if (x < 16 && originalZone === 'WEST') return 'NORTH';
            return originalZone;
        } else if (y === 54) {
            if (x < 12 && originalZone === 'WEST') return 'NORTH';
            return originalZone;
        } else if (y === 55) {
            if (x < 8 && originalZone === 'WEST') return 'NORTH';
            return originalZone;
        } else if (y === 56) {
            if (x < 4 && originalZone === 'WEST') return 'NORTH';
            return originalZone;
        }
        
        return originalZone;
    }
    
    // Default zone calculation for other rows
    const centers = {
        'NORTH': { x: cols * 0.25, y: rows * 0.25 }, // Top-left - Teal
        'EAST':  { x: cols * 0.75, y: rows * 0.25 }, // Top-right - Green
        'WEST':  { x: cols * 0.25, y: rows * 0.75 }, // Bottom-left - Yellow
        'SOUTH': { x: cols * 0.75, y: rows * 0.75 }, // Bottom-right - Orange
    };
    let minD = Infinity;
    let zone: ApiTile['zone'] = 'NORTH';
    for (const [z, center] of Object.entries(centers)) {
        const d = Math.hypot(x - center.x, y - center.y);
        if (d < minD) {
            minD = d;
            zone = z as ApiTile['zone'];
        }
    }
    return zone;
}

function generateMockMap(cols = 50, rows = 100): MapResponse {
    const tiles: ApiTile[] = [];
    const mines: ApiMine[] = [];
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const zone = zoneFor(x, y, cols, rows);
            const lvl = 1 + ((x + y) % 3);
            const hpMax = 100 + lvl * 20;
            // Only show HP bars on some tiles to avoid clutter
            const hpCur = (x + y * cols) % 7 === 0 ? hpMax - ((x * 7 + y * 11) % 40) : hpMax;
            // Create one capital per zone in the center of each zone (except WEST)
            const isCapital = (x === Math.floor(cols * 0.25) && y === Math.floor(rows * 0.25) && zone === 'NORTH')
                || (x === Math.floor(cols * 0.75) && y === Math.floor(rows * 0.25) && zone === 'EAST')
                || (x === Math.floor(cols * 0.75) && y === Math.floor(rows * 0.75) && zone === 'SOUTH');
            tiles.push({
                tile_id: pseudoUuid(x * 100000 + y),
                x, y,
                zone,
                level: lvl,
                hp_current: hpCur,
                hp_max: hpMax,
                defense_pct: 0.1 + ((x + y) % 5) * 0.02,
                owner_fraction_id: null,
                is_capital: isCapital,
                upgrade_status: null,
                upgrade_target_level: null,
                upgrade_cost: null,
                upgrade_contributed: null,
                upgrade_started_at: null,
                upgrade_ready_at: null,
                upgrade_failed_at: null,
            });
        }
    }
    // Mines
    const mineCount = 40;
    for (let i = 0; i < mineCount; i++) {
        const x = (i * 37) % cols;
        const y = (i * 53) % rows;
        const zone = zoneFor(x, y, cols, rows);
        const types: MineType[] = ['DEFAULT', 'IMPROVED', 'EPIC'];
        const mine_type = types[i % types.length];
        const hp_max = 100;
        const hp_current = 60 + (i % 40);
        mines.push({
            mine_id: pseudoUuid(999999 + i),
            x, y, zone, mine_type,
            output: 10 + (i % 5) * 5,
            hp_current,
            hp_max,
            owner_fraction_id: null,
        });
    }
    return { tiles, mines };
}

async function generateMockMapWithProgress(onProgress?: (loaded: number, total?: number) => void): Promise<MapResponse> {
    const data = generateMockMap();
    const json = JSON.stringify(data);
    const total = json.length;
    let loaded = 0;
    const steps = 8;
    for (let i = 1; i <= steps; i++) {
        await new Promise(r => setTimeout(r, 60));
        loaded = Math.round((total * i) / steps);
        onProgress?.(loaded, total);
    }
    return data;
}