import { API_URL } from '../config';
import { getAuthHeader } from '../mock/tokens';

export interface CoalitionByFactionResponse {
	id: string;
	name?: string;
	owner_faction_id?: string;
	factions?: string[];
	created_at?: string | number;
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


