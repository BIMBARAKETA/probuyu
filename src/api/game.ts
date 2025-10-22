import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';

const USE_MOCKS = false;

export async function setTileCapital(tileId: string, fractionId: string, signal?: AbortSignal): Promise<void> {
    const currentToken = getCurrentToken();
    console.log(`🏛️ Setting tile capital for tile ${tileId}, fraction ${fractionId} with token: ${currentToken.name} (${currentToken.description})`);
    
    if (USE_MOCKS) {
        // simulate success
        await new Promise(r => setTimeout(r, 120));
        return;
    }
	const url = `${API_URL}/api/game/tile/${encodeURIComponent(tileId)}/set-capital`;
	const res = await fetch(url, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Authorization: getAuthHeader(),
		},
		body: JSON.stringify({ fraction_id: fractionId }),
		signal,
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Set capital failed: ${res.status} ${res.statusText} ${text}`);
	}
} 
