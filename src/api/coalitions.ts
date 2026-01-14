import { API_URL } from '../config';
import { getAuthHeader } from '../mock/tokens';

export interface CoalitionListItemResponse {
    id: string;
    owner_faction_id: string;
    owner_name: string;
    name: string;
    created_at: string;
    members_count: number;
}

export interface ListCoalitionsResponse {
    coalitions: CoalitionListItemResponse[];
    total: number;
}

export interface CoalitionStatsResponse {
    id: string;
    season: number;
    name: string;
    owner_name: string;
    total_hp: number;
    total_cells: number;
    gold_balance: number;
    rank: number;
    players: number;
}

export interface CoalitionsStatsResponse {
    coalitions_stats: CoalitionStatsResponse[];
}

export interface CoalitionByFactionResponse {
	id: string;
	name?: string;
	owner_faction_id?: string;
	factions?: string[];
	created_at?: string | number;
}

export interface CoalitionFactionInfo {
	id: string;
	name: string;
	owner_name: string;
	members_count: number;
}

export interface MyCoalitionResponse {
	id: string;
	owner_faction_id: string;
	owner_name: string;
	name: string;
	created_at: string;
	factions: CoalitionFactionInfo[];
}

export async function fetchMyCoalition(signal?: AbortSignal): Promise<MyCoalitionResponse | null> {
	const url = `${API_URL}/api/coalitions/my`;
	const res = await fetch(url, {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (res.status === 404 || res.status === 400) return null;
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch my coalition failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function fetchCoalitionByFactionId(factionId: string, signal?: AbortSignal): Promise<CoalitionByFactionResponse | null> {
	const url = `${API_URL}/api/coalitions/by-faction/${encodeURIComponent(factionId)}`;
	const res = await fetch(url, {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (res.status === 404 || res.status === 400) return null;
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch coalition by faction failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export interface DiplomacyStatusItem {
	coalition_id: string;
	coalition_name: string;
	status: string;
	created_at: string;
	updated_at: string;
}

export interface DiplomacyStatusesResponse {
	statuses: DiplomacyStatusItem[];
}

export async function fetchDiplomacyStatuses(signal?: AbortSignal): Promise<DiplomacyStatusesResponse> {
	const url = `${API_URL}/api/coalitions/diplomacy/statuses`;
	const res = await fetch(url, {
		headers: {
			Accept: 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch diplomacy statuses failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}

export async function fetchCoalitionsList(limit = 50, offset = 0, signal?: AbortSignal): Promise<ListCoalitionsResponse> {
    const url = `${API_URL}/api/coalitions/list?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
    const res = await fetch(url, {
        headers: {
            Accept: 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Fetch coalitions list failed: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    // console.log('🔍 Raw API response from /api/coalitions/list:', data);
    if (data.coalitions && data.coalitions.length > 0) {
        // console.log('🔍 First coalition sample:', data.coalitions[0]);
    }
    return data;
}

// NOTE: Backend routing currently makes `/api/coalitions/list` unreliable (can be parsed as `{coalition_id}`),
// so we load the public leaderboard list from season statistics.
export async function fetchCoalitionsStatsCurrent(limit = 50, offset = 0, signal?: AbortSignal): Promise<CoalitionsStatsResponse> {
    const url = `${API_URL}/api/seasons/coalition-statistics/current?limit=${encodeURIComponent(limit)}&offset=${encodeURIComponent(offset)}`;
    const res = await fetch(url, {
        headers: {
            Accept: 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Fetch coalitions stats failed: ${res.status} ${res.statusText} ${text}`);
    }
    return res.json();
}

export interface CreateCoalitionRequest {
    name: string;
}

export interface CoalitionResponse {
    id: string;
    owner_faction_id: string;
    name: string;
    created_at: string;
}

export async function createCoalition(name: string, signal?: AbortSignal): Promise<CoalitionResponse> {
    const url = `${API_URL}/api/coalitions`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        body: JSON.stringify({ name } as CreateCoalitionRequest),
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Create coalition failed: ${res.status} ${res.statusText} ${text}`);
    }
    return res.json();
}

export async function joinCoalition(coalitionId: string, signal?: AbortSignal): Promise<void> {
    const url = `${API_URL}/api/coalitions/${encodeURIComponent(coalitionId)}/join`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Join coalition failed: ${res.status} ${res.statusText} ${text}`);
    }
}

export async function leaveCoalition(signal?: AbortSignal): Promise<void> {
    const url = `${API_URL}/api/coalitions/leave`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Leave coalition failed: ${res.status} ${res.statusText} ${text}`);
    }
}

export async function deleteCoalition(signal?: AbortSignal): Promise<void> {
    const url = `${API_URL}/api/coalitions`;
    const res = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Delete coalition failed: ${res.status} ${res.statusText} ${text}`);
    }
}

export async function excludeFactionFromCoalition(factionId: string, signal?: AbortSignal): Promise<void> {
    const url = `${API_URL}/api/coalitions/members/${encodeURIComponent(factionId)}`;
    const res = await fetch(url, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Exclude faction failed: ${res.status} ${res.statusText} ${text}`);
    }
}

export async function fetchCoalitionDetails(coalitionId: string, signal?: AbortSignal): Promise<MyCoalitionResponse | null> {
    const url = `${API_URL}/api/coalitions/${encodeURIComponent(coalitionId)}`;
    const res = await fetch(url, {
        headers: {
            Accept: 'application/json',
            Authorization: getAuthHeader(),
        },
        signal,
    });
    if (res.status === 404 || res.status === 400) return null;
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Fetch coalition details failed: ${res.status} ${res.statusText} ${text}`);
    }
    return res.json();
}


