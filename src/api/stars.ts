import { API_URL } from '../config';
import { getAuthHeader } from '../mock/tokens';

export interface Pack {
	code: string;
	xtr_amount: number;
	app_stars_amount: number;
}

export interface PacksResponse {
	packs: Pack[];
}

export interface CreateInvoiceResponse {
	invoice_url: string;
	invoice_payload: string;
}

export async function fetchPacks(signal?: AbortSignal): Promise<Pack[]> {
	const url = `${API_URL}/api/billing/packs`;
	const res = await fetch(url, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Packs fetch failed: ${res.status} ${res.statusText} ${text}`);
	}
	const data: PacksResponse = await res.json();
	return data.packs || [];
}

export async function createInvoice(packCode: string, signal?: AbortSignal): Promise<CreateInvoiceResponse> {
	const url = `${API_URL}/api/billing/create_invoice`;
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({ pack_code: packCode }),
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Create invoice failed: ${res.status} ${res.statusText} ${text}`);
	}
	return res.json();
}



