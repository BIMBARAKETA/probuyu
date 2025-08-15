export interface CreateFractionResponse {
	fraction_id: string;
	name: string;
}

export async function createFraction(name: string, signal?: AbortSignal): Promise<CreateFractionResponse> {
	const token = (localStorage.getItem('jwt') || 'mock').trim();
	const res = await fetch('https://pxl-api.ru.tuna.am/api/fractions/create', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${token}`,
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
	const token = (localStorage.getItem('jwt') || 'mock').trim();
	const url = new URL('https://pxl-api.ru.tuna.am/api/fractions/list');
	url.searchParams.set('limit', String(limit));
	url.searchParams.set('offset', String(offset));
	const res = await fetch(url.toString(), {
		headers: {
			Accept: 'application/json',
			Authorization: `Bearer ${token}`,
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch fractions failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
} 