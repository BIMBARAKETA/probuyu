import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';
import type { ApiTile, ApiMine } from './map';

export interface CreateFractionResponse {
	fraction_id: string;
	name: string;
}

const USE_MOCKS = false;

export async function createFraction(name: string, signal?: AbortSignal): Promise<CreateFractionResponse> {
    const currentToken = getCurrentToken();
    console.log(`🏭 Creating fraction "${name}" with token: ${currentToken.name} (${currentToken.description})`);
    
    if (USE_MOCKS) {
        await new Promise(r => setTimeout(r, 150));
        const id = `mock-${Math.random().toString(36).slice(2, 10)}`;
        return { fraction_id: id, name };
    }
	const res = await fetch(`${API_URL}/api/factions/create`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({ name }),
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Create fraction failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export interface FractionListItem {
	id: string;
	owner_id: string;
	capital_tile_id: string | null;
	name: string;
	created_at: number;
}

export async function fetchFractionsList(limit = 50, offset = 0, signal?: AbortSignal): Promise<FractionListItem[]> {
    const currentToken = getCurrentToken();
    console.log(`📋 Fetching fractions list with token: ${currentToken.name} (${currentToken.description})`);
    
    if (USE_MOCKS) {
        await new Promise(r => setTimeout(r, 120));
        const base: FractionListItem[] = Array.from({ length: Math.min(8, limit) }).map((_, i) => ({
            id: `fraction-${offset + i + 1}`,
            owner_id: `owner-${(i % 3) + 1}`,
            capital_tile_id: null,
            name: ['Wolves', 'Ravens', 'Bears', 'Lions', 'Hawks', 'Snakes', 'Foxes', 'Eagles'][i % 8],
            created_at: Math.floor(Date.now() / 1000) - i * 86400,
        }));
        return base;
    }
	const url = new URL(`${API_URL}/api/factions/list`);
	url.searchParams.set('limit', String(limit));
	url.searchParams.set('offset', String(offset));
	const res = await fetch(url.toString(), {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch fractions failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
} 

// -------------------- New: Faction details & members --------------------

export interface FactionResponse {
	id: string;
	owner_id: string | null;
	name: string;
	capital_tile_id: string | null;
	gold_balance: number;
	created_at: number | string;
}

export interface MyFactionResponse {
	faction: FactionResponse;
	tiles: ApiTile[];
	mines: ApiMine[];
}

export interface FactionMember {
	user_id: string;
	role?: 'OWNER' | 'OFFICER' | 'MEMBER';
	joined_at: number;
}

export interface FactionMembersResponse {
	members: FactionMember[];
	total: number;
}

export async function fetchMyFaction(signal?: AbortSignal): Promise<MyFactionResponse> {
	const currentToken = getCurrentToken();
	console.log(`🛡️ Fetching my faction with token: ${currentToken.name} (${currentToken.description})`);

	if (USE_MOCKS) {
		await new Promise(r => setTimeout(r, 120));
		return {
			faction: {
				id: 'mock-faction-1',
				owner_id: 'owner-1',
				name: 'Mock Faction',
				capital_tile_id: null,
				gold_balance: 12345,
				created_at: Math.floor(Date.now() / 1000),
			},
			tiles: [],
			mines: [],
		};
	}

	const res = await fetch(`${API_URL}/api/factions/my`, {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch my faction failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function fetchMyFactionMembers(limit = 100, offset = 0, signal?: AbortSignal): Promise<FactionMembersResponse> {
	const currentToken = getCurrentToken();
	console.log(`👥 Fetching my faction members (limit=${limit}, offset=${offset}) with token: ${currentToken.name} (${currentToken.description})`);

	if (USE_MOCKS) {
		await new Promise(r => setTimeout(r, 120));
		const size = Math.max(0, Math.min(10, limit));
		const members: FactionMember[] = Array.from({ length: size }).map((_, i) => ({
			user_id: `user-${offset + i + 1}`,
			role: (i % 10 === 0 ? 'OWNER' : i % 5 === 0 ? 'OFFICER' : 'MEMBER'),
			joined_at: Math.floor(Date.now() / 1000) - i * 86400,
		}));
		return { members, total: 42 };
	}

	const url = new URL(`${API_URL}/api/factions/my/members`);
	url.searchParams.set('limit', String(limit));
	url.searchParams.set('offset', String(offset));
	const res = await fetch(url.toString(), {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch faction members failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}
