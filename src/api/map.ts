export interface ApiTile {
	id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	level: number;
	hp: number;
	defense: number;
}

export type MineType = 'DEFAULT' | 'IMPROVED' | 'EPIC';

export interface ApiMine {
	id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	type: MineType;
	hp: number;
	defense: number;
	output: number;
}

export interface MapResponse {
	tiles: ApiTile[];
	mines: ApiMine[];
}

import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';

// Toggle mocks on for design-only work
const USE_MOCKS = false; // Use mock data instead of server

const MAP_URL = `${API_URL}/api/game/map`;

function authHeaders() {
	const currentToken = getCurrentToken();
	const headers = {
		Accept: 'application/json',
		Authorization: getAuthHeader(),
	};
	
	console.log(`📤 API Request with token: ${currentToken.name} (${currentToken.description})`);
	console.log('📤 Auth headers:', headers);
	return headers;
}

export async function fetchMap(signal?: AbortSignal): Promise<MapResponse> {
	if (USE_MOCKS) {
		console.log('🔧 Using MOCK data for map');
		const mockData = generateMockMap();
		
		// DEBUG: Analyze mock mine zones distribution
		if (mockData.mines?.length > 0) {
			const mineZones: Record<string, number> = {};
			mockData.mines.forEach((mine: ApiMine) => {
				mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
			});
			console.log('🔍 Mock mine zones:', mineZones);
			
			// Show first few mines
			console.log('🔍 First 5 mock mines:');
			mockData.mines.slice(0, 5).forEach((mine: ApiMine, i: number) => {
				console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
			});
		}
		
		return mockData;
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
			console.error('🔍 Full error details:');
			console.error('  - Status:', res.status);
			console.error('  - Status Text:', res.statusText);
			console.error('  - URL:', MAP_URL);
			console.error('  - Headers sent:', authHeaders());
			throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
		}
		
		const data = await res.json();
		console.log('✅ API Response data received');
		console.log('📈 Tiles count:', data.tiles?.length || 0);
		console.log('⛏️ Mines count:', data.mines?.length || 0);
		
		// DEBUG: Analyze mine zones distribution
		if (data.mines?.length > 0) {
			const mineZones: Record<string, number> = {};
			data.mines.forEach((mine: any) => {
				mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
			});
			console.log('🔍 Mine zones from server:', mineZones);
			
			// Show first few mines
			console.log('🔍 First 5 mines from server:');
			data.mines.slice(0, 5).forEach((mine: any, i: number) => {
				console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
			});
		}
		
		return data;
	} catch (error) {
		console.error('💥 Fetch error details:', error);
		console.error('🔍 Error type:', typeof error);
		console.error('🔍 Error message:', error instanceof Error ? error.message : String(error));
		console.error('🔍 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
		throw error;
	}
}

export async function fetchMapWithProgress(onProgress?: (loaded: number, total?: number) => void, signal?: AbortSignal): Promise<MapResponse> {
	if (USE_MOCKS) {
		return generateMockMapWithProgress(onProgress);
	}
	
	console.log('🌐 Fetching map with progress from:', MAP_URL);
	console.log('📡 Headers:', authHeaders());
	
	try {
		const res = await fetch(MAP_URL, { headers: authHeaders(), signal });
		
		console.log('📊 Response status:', res.status, res.statusText);
		console.log('📋 Response headers:', Object.fromEntries(res.headers.entries()));
		
		if (!res.ok) {
			const text = await res.text().catch(() => '');
			console.error('❌ API Error Response:', text);
			console.error('🔍 Full error details:');
			console.error('  - Status:', res.status);
			console.error('  - Status Text:', res.statusText);
			console.error('  - URL:', MAP_URL);
			console.error('  - Headers sent:', authHeaders());
			throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
		}

		const totalHeader = res.headers.get('content-length');
		const total = totalHeader ? parseInt(totalHeader, 10) : undefined;
		console.log('📏 Content length:', total);

		if (!res.body || typeof (res.body as any).getReader !== 'function') {
			console.log('📄 Using simple JSON parsing (no streaming)');
			const data = await res.json();
			onProgress?.(1, 1);
			
			console.log('✅ API Response data received');
			console.log('📈 Tiles count:', data.tiles?.length || 0);
			console.log('⛏️ Mines count:', data.mines?.length || 0);
			
			// DEBUG: Analyze mine zones distribution
			if (data.mines?.length > 0) {
				const mineZones: Record<string, number> = {};
				data.mines.forEach((mine: any) => {
					mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
				});
				console.log('🔍 Mine zones from server:', mineZones);
				
				// Show first few mines
				console.log('🔍 First 5 mines from server:');
				data.mines.slice(0, 5).forEach((mine: any, i: number) => {
					console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
				});
			}
			
			return data;
		}

		console.log('🔄 Using streaming JSON parsing');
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
		
		console.log('📄 Parsing streamed JSON data');
		const data = JSON.parse(text);
		
		console.log('✅ API Response data received via streaming');
		console.log('📈 Tiles count:', data.tiles?.length || 0);
		console.log('⛏️ Mines count:', data.mines?.length || 0);
		
		// DEBUG: Analyze mine zones distribution
		if (data.mines?.length > 0) {
			const mineZones: Record<string, number> = {};
			data.mines.forEach((mine: any) => {
				mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
			});
			console.log('🔍 Mine zones from server:', mineZones);
			
			// Show first few mines
			console.log('🔍 First 5 mines from server:');
			data.mines.slice(0, 5).forEach((mine: any, i: number) => {
				console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
			});
		}
		
		return data;
	} catch (error) {
		console.error('💥 Fetch with progress error details:', error);
		console.error('🔍 Error type:', typeof error);
		console.error('🔍 Error message:', error instanceof Error ? error.message : String(error));
		console.error('🔍 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
		throw error;
	}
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
            tiles.push({
                id: pseudoUuid(x * 100000 + y),
                x, y,
                zone,
                level: lvl,
                hp: hpCur,
                defense: 0.1 + ((x + y) % 5) * 0.02,
            });
        }
    }
    // Mines - generate with realistic zone distribution
    // Target: EAST=42%, WEST=48%, NORTH=9%, SOUTH=1%
    const mineCount = 250; // More mines for better distribution
    const targetDistribution = {
        EAST: Math.floor(mineCount * 0.42),   // 105 mines
        WEST: Math.floor(mineCount * 0.48),   // 120 mines  
        NORTH: Math.floor(mineCount * 0.09),  // 22 mines
        SOUTH: Math.floor(mineCount * 0.01),  // 3 mines
    };
    
    console.log('🎯 Target mine distribution:', targetDistribution);
    
    // Generate mines for each zone
    Object.entries(targetDistribution).forEach(([targetZone, count]) => {
        for (let i = 0; i < count; i++) {
            let attempts = 0;
            let x, y, zone;
            
            // Try to find coordinates that belong to target zone
            do {
                x = Math.floor(Math.random() * cols);
                y = Math.floor(Math.random() * rows);
                zone = zoneFor(x, y, cols, rows);
                attempts++;
            } while (zone !== targetZone && attempts < 100);
            
            // If we couldn't find the right zone, use any coordinates
            if (attempts >= 100) {
                x = Math.floor(Math.random() * cols);
                y = Math.floor(Math.random() * rows);
                zone = targetZone; // Force the target zone
            }
            
            const types: MineType[] = ['DEFAULT', 'IMPROVED', 'EPIC'];
            const mine_type = types[mines.length % types.length];
            const hp_current = 60 + (mines.length % 40);
            
            mines.push({
                id: pseudoUuid(999999 + mines.length),
                x, y, 
                zone: targetZone as ApiMine['zone'], 
                type: mine_type,
                hp: hp_current,
                defense: 0.1 + (mines.length % 5) * 0.05,
                output: 0.1 + (mines.length % 5) * 0.05,
            });
        }
    });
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
