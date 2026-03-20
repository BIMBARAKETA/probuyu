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
    // console.log(`🏭 Creating fraction "${name}" with token: ${currentToken.name} (${currentToken.description})`);
    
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
    // console.log(`📋 Fetching fractions list with token: ${currentToken.name} (${currentToken.description})`);
    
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
	// console.log(`🏰 Fetching user's faction with token: ${currentToken.name} (${currentToken.description})`);
  
	// Special mock for neutral user
	if (currentToken.token === 'neutral_mock') {
		// console.log('🙂 Neutral mock user - not in any faction');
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
  
	if (res.status === 404 || res.status === 400) {
	  // console.log('🙂 User is not in a faction');
	  return null;
	}
  
	if (!res.ok) {
	  const text = await res.text().catch(() => '');
	  throw new Error(`Fetch my faction failed: ${res.status} ${res.statusText} ${text}`);
	}
  
	const apiResponse: MyFactionApiResponse = await res.json();
	const faction = apiResponse.faction;
	// console.log(`✅ Fetched user's faction: ${faction.name} (ID: ${faction.id})`);
	return faction;
  } 

  // -------------------- New: Faction details & members --------------------

export interface FactionResponse {
	id: string;
	owner_id: string | null;
    owner_name?: string | null;
	name: string;
	capital_tile_id: string | null;
	avatar_url?: string | null;
	gold_balance: number;
	created_at: number | string;
	// public aggregates (backend may return them for /api/factions/{id})
	total_tiles?: number;
	attack?: number;
	defense?: number;
	total_damage?: number;
	total_defense?: number;
}

export interface CapitalUpgradeInfo {
	/**
	 * Информация об апгрейде столицы (tile_upgrades по capital_tile_id).
	 * - is_upgrade: идёт ли апгрейд сейчас
	 * - end_time: unix timestamp когда апгрейд завершится (если идёт)
	 * - duration: длительность апгрейда (в секундах) для текущего/следующего уровня
	 * - gold_cost: сколько голды нужно для апгрейда на следующий уровень
	 */
	is_upgrade: boolean;
	end_time?: number | null;
	duration: number;
	gold_cost: number;
}

export interface FactionSummary {
	faction: FactionResponse;
	tiles: ApiTile[];
	mines: ApiMine[];
    attack?: number;
    defense?: number;
	/**
	 * Backend: GET /api/factions/my response includes top-level capital_upgrade
	 */
	capital_upgrade?: CapitalUpgradeInfo | null;
}

export interface FactionMember {
	user_id: string;
    role?: 'OWNER' | 'OFFICER' | 'MEMBER';
    joined_at: string | number;
    first_name?: string | null;
    attack?: number | null;
    defense?: number | null;
    gold_balance?: number | null;
    photo_url?: string | null;
    faction_points?: number | null;
}

export interface FactionMembersResponse {
	members: FactionMember[];
	total: number;
}

// Получение участников фракции по ID (для просмотра чужой фракции)
export async function fetchFactionMembersById(
	factionId: string,
	limit = 100,
	offset = 0,
	signal?: AbortSignal
): Promise<FactionMembersResponse> {
	const currentToken = getCurrentToken();
	// console.log(`👥 Fetching faction ${factionId} members (limit=${limit}, offset=${offset}) with token: ${currentToken.name} (${currentToken.description})`);

	if (USE_MOCKS) {
		await new Promise(r => setTimeout(r, 120));
		const size = Math.max(0, Math.min(10, limit));
		const members: FactionMember[] = Array.from({ length: size }).map((_, i) => ({
			user_id: `user-${offset + i + 1}`,
			role: (i % 10 === 0 ? 'OWNER' : i % 5 === 0 ? 'OFFICER' : 'MEMBER'),
			joined_at: Math.floor(Date.now() / 1000) - i * 86400,
			first_name: `User ${offset + i + 1}`,
			attack: 10 + i,
			defense: 5 + i,
			gold_balance: 0,
			photo_url: null,
			faction_points: 0,
		}));
		return { members, total: 42 };
	}

	const baseUrl = `${API_URL}/api/factions/${encodeURIComponent(factionId)}/members`;
	const urlWithParams = `${baseUrl}?limit=${limit}&offset=${offset}`;
	const res = await fetch(urlWithParams, {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch faction ${factionId} members failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function fetchMyFaction(signal?: AbortSignal): Promise<FactionSummary> {
	const currentToken = getCurrentToken();
	// console.log(`🛡️ Fetching my faction with token: ${currentToken.name} (${currentToken.description})`);

	if (USE_MOCKS) {
		await new Promise(r => setTimeout(r, 120));
		return {
			faction: {
				id: 'mock-faction-1',
				owner_id: 'owner-1',
				name: 'Mock Faction',
				capital_tile_id: null,
				avatar_url: null,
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

// Получение информации о фракции по ID
export async function fetchFactionById(factionId: string, signal?: AbortSignal): Promise<FactionResponse> {
	const currentToken = getCurrentToken();
	// console.log(`🛡️ Fetching faction ${factionId} with token: ${currentToken.name} (${currentToken.description})`);

	if (USE_MOCKS) {
		await new Promise(r => setTimeout(r, 120));
		return {
			id: factionId,
			owner_id: 'owner-1',
			owner_name: 'Owner',
			name: 'Foreign Faction',
			capital_tile_id: null,
			avatar_url: null,
			gold_balance: 0, // Для чужих фракций баланс может быть скрыт
			created_at: Math.floor(Date.now() / 1000),
		};
	}

	const res = await fetch(`${API_URL}/api/factions/${encodeURIComponent(factionId)}`, {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch faction ${factionId} failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function uploadFactionAvatar(file: File, signal?: AbortSignal): Promise<void> {
	const currentToken = getCurrentToken();
	// console.log(`🖼️ Uploading faction avatar (${file.name}, ${file.type}, ${file.size}b) with token: ${currentToken.name} (${currentToken.description})`);

	const url = `${API_URL}/api/factions/avatar`;
	const form = new FormData();
	form.append('file', file);

	const res = await fetch(url, {
		method: 'PUT',
		headers: {
			Authorization: getAuthHeader(),
		},
		body: form,
		signal,
	});

	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Faction avatar upload failed: ${res.status} ${res.statusText} ${text}`);
	}
}

export async function fetchMyFactionMembers(limit = 100, offset = 0, signal?: AbortSignal): Promise<FactionMembersResponse> {
	const currentToken = getCurrentToken();
	// console.log(`👥 Fetching my faction members (limit=${limit}, offset=${offset}) with token: ${currentToken.name} (${currentToken.description})`);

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

	// Формируем URL с query параметрами
	const baseUrl = `${API_URL}/api/factions/my/members`;
	const urlWithParams = `${baseUrl}?limit=${limit}&offset=${offset}`;
	
	const res = await fetch(urlWithParams, {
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

// -------------------- New: Members management --------------------

export interface DeleteMemberRequest {
    user_id: string;
}

export async function deleteMyFactionMember(body: DeleteMemberRequest, signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    // console.log(`🗑️ Deleting member ${body.user_id} with token: ${currentToken.name} (${currentToken.description})`);

    if (USE_MOCKS) {
        await new Promise(r => setTimeout(r, 120));
        return;
    }

    const res = await fetch(`${API_URL}/api/factions/my/members`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify(body),
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Delete member failed: ${res.status} ${res.statusText} ${text}`);
    }
}

export interface ChangeRoleRequest {
    user_id: string;
    role: 'MEMBER' | 'OFFICER' | 'OWNER';
}

export interface ChangeRoleResponse {
    user_id: string;
    role: 'MEMBER' | 'OFFICER' | 'OWNER';
    joined_at: string;
}

// NB: по требованию — всегда повышаем только до MEMBER, игнорируя входной role
export async function promoteToMember(userId: string, signal?: AbortSignal): Promise<ChangeRoleResponse> {
    const currentToken = getCurrentToken();
    // console.log(`⬆️ Promoting ${userId} to OFFICER with token: ${currentToken.name} (${currentToken.description})`);

    if (USE_MOCKS) {
        await new Promise(r => setTimeout(r, 120));
        return { user_id: userId, role: 'OFFICER', joined_at: new Date().toISOString() };
    }

    const res = await fetch(`${API_URL}/api/factions/change-role`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ user_id: userId, role: 'OFFICER' }),
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Change role failed: ${res.status} ${res.statusText} ${text}`);
    }
    return res.json();
}

// -------------------- New: Join faction --------------------

export interface JoinFactionResponse {
    success: boolean;
    message: string;
}

export interface LeaveFactionResponse {
    success: boolean;
    message: string;
}

export async function leaveFaction(signal?: AbortSignal): Promise<LeaveFactionResponse> {
    const currentToken = getCurrentToken();
    // console.log(`👋 Leaving faction with token: ${currentToken.name} (${currentToken.description})`);
    
    const url = `${API_URL}/api/factions/leave`;
    // console.log(`🌐 Making leave request to: ${url}`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    
    // console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
    
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        console.error(`❌ Leave faction request failed:`, {
            status: res.status,
            statusText: res.statusText,
            response: text,
            url: url
        });
        
        try {
            const errorData = JSON.parse(text);
            return {
                success: false,
                message: errorData.message || errorData.detail || `Leave failed: ${res.status} ${res.statusText}`
            };
        } catch {
            return {
                success: false,
                message: text || `Leave failed: ${res.status} ${res.statusText}`
            };
        }
    }
    
    // Успешный ответ сервера - пустой объект {}
    const data = await res.json();
    
    console.group('📊 LEAVE FACTION API RESPONSE');
    // console.log(`📦 Server response:`, data);
    console.groupEnd();
    
    // Преобразуем пустой ответ в ожидаемый формат
    const response: LeaveFactionResponse = {
        success: true,
        message: 'Successfully left faction'
    };
    
    // console.log(`✅ Transformed response:`, response);
    
    return response;
}

export async function joinFaction(factionId: string, signal?: AbortSignal): Promise<JoinFactionResponse> {
	const currentToken = getCurrentToken();
	// console.log(`🤝 Joining faction ${factionId} with token: ${currentToken.name} (${currentToken.description})`);
	
	const url = `${API_URL}/api/factions/${encodeURIComponent(factionId)}/join`;
	// console.log(`🌐 Making join request to: ${url}`);
	
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	
	// console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
	
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		console.error(`❌ Join faction request failed:`, {
			status: res.status,
			statusText: res.statusText,
			response: text,
			url: url,
			factionId: factionId
		});
		
		// Пытаемся распарсить JSON из ошибки
		try {
			const errorData = JSON.parse(text);
			return {
				success: false,
				message: errorData.message || errorData.detail || `Join failed: ${res.status} ${res.statusText}`
			};
		} catch {
			return {
				success: false,
				message: text || `Join failed: ${res.status} ${res.statusText}`
			};
		}
	}
	
	const data = await res.json();
	
	console.group('📊 JOIN FACTION API RESPONSE');
	// console.log(`🎯 Target faction: ${factionId}`);
	// console.log(`📦 Server response:`, data);
	console.groupEnd();
	
	// Сервер возвращает объект фракции, а не { success, message }
	// Преобразуем в ожидаемый формат
	const response: JoinFactionResponse = {
		success: true,
		message: `Successfully joined faction "${data.name}"`
	};
	
	// console.log(`✅ Transformed response:`, response);
	
	return response;
}

// -------------------- Set Capital --------------------

export interface SetCapitalRequest {
	tile_id: string;
}

export interface SetCapitalResponse {
	success: boolean;
	message?: string;
}

export async function setCapital(tileId: string, signal?: AbortSignal): Promise<SetCapitalResponse> {
	const currentToken = getCurrentToken();
	// console.log(`🏰 Setting capital on tile ${tileId} with token: ${currentToken.name} (${currentToken.description})`);
	
	const url = `${API_URL}/api/factions/set-capital`;
	// console.log(`🌐 Making set capital request to: ${url}`);
	
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({ tile_id: tileId }),
		signal,
	});
	
	// console.log(`📡 Server response status: ${res.status} ${res.statusText}`);
	
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		console.error(`❌ Set capital request failed:`, {
			status: res.status,
			statusText: res.statusText,
			response: text,
			url: url,
			tileId: tileId
		});
		
		// Попробовать распарсить JSON ответ
		try {
			const errorData = JSON.parse(text);
			// Приоритет: detail > message > statusText
			const errorMessage = errorData.detail || errorData.message || `Set capital failed: ${res.status} ${res.statusText}`;
			throw new Error(errorMessage);
		} catch (e) {
			// Если это ошибка которую мы только что бросили, пробросить её дальше
			if (e instanceof Error && !e.message.includes('JSON')) {
				throw e;
			}
			// Иначе использовать сырой текст ответа
			throw new Error(text || `Set capital failed: ${res.status} ${res.statusText}`);
		}
	}
	
	// Успешный ответ
	const data = await res.json().catch(() => ({}));
	
	console.group('📊 SET CAPITAL API RESPONSE');
	// console.log(`🎯 Tile ID: ${tileId}`);
	// console.log(`📦 Server response:`, data);
	console.groupEnd();
	
	return {
		success: true,
		message: 'Capital set successfully'
	};
}
