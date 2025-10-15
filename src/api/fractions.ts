import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';

export interface CreateFractionResponse {
	fraction_id: string;
	name: string;
}

const USE_MOCKS = true;

export async function createFraction(name: string, signal?: AbortSignal): Promise<CreateFractionResponse> {
    const currentToken = getCurrentToken();
    console.log(`🏭 Creating fraction "${name}" with token: ${currentToken.name} (${currentToken.description})`);
    
    if (USE_MOCKS) {
        await new Promise(r => setTimeout(r, 150));
        const id = `mock-${Math.random().toString(36).slice(2, 10)}`;
        return { fraction_id: id, name };
    }
	const res = await fetch(`${API_URL}/api/fractions/create`, {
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
	const url = new URL(`${API_URL}/api/fractions/list`);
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

export interface MyFactionResponse {
	id: string;
	owner_id: string;
	capital_tile_id: string | null;
	name: string;
	created_at: string; // Assuming ISO 8601 format
	gold_balance: number;
}

export interface MyFactionApiResponse {
	faction: MyFactionResponse;
	tiles: any[];
	mines: any[];
}
  
  export async function getMyFaction(signal?: AbortSignal): Promise<MyFactionResponse | null> {
	const currentToken = getCurrentToken();
	console.log(`🏰 Fetching user's faction with token: ${currentToken.name} (${currentToken.description})`);
  
	// Special mock for neutral user
	if (currentToken.token === 'neutral_mock') {
		console.log('🙂 Neutral mock user - not in any faction');
		return null;
	}
  
	// if (USE_MOCKS) {
	//   // Simulate not being in a faction
	//   await new Promise(r => setTimeout(r, 100));
	//   return null; 
	// }
  
	const res = await fetch(`${API_URL}/api/factions/my`, {
	  headers: {
		Accept: 'application/json',
		Authorization: getAuthHeader(),
	  },
	  signal,
	});
  
	if (res.status === 404) {
	  console.log('🙂 User is not in a faction');
	  return null;
	}
  
	if (!res.ok) {
	  const text = await res.text().catch(() => '');
	  throw new Error(`Fetch my faction failed: ${res.status} ${res.statusText} ${text}`);
	}
  
	const apiResponse: MyFactionApiResponse = await res.json();
	const faction = apiResponse.faction;
	console.log(`✅ Fetched user's faction: ${faction.name} (ID: ${faction.id})`);
	return faction;
  } 