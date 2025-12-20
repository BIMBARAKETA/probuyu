import { API_URL } from '../config';
import { getAuthHeader } from '../mock/tokens';

export interface ProposeTruceRequest {
  target_coalition_id: string; // UUID
}

export interface DeclareWarRequest {
  target_coalition_id: string; // UUID
}

export interface BaseResponse {
  message: string;
}

export async function proposeTruce(body: ProposeTruceRequest, signal?: AbortSignal): Promise<BaseResponse> {
  // console.log("body: ", body);
  const res = await fetch(`${API_URL}/api/coalitions/diplomacy/propose-truce`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      Authorization: getAuthHeader(),
    },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`propose-truce failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export async function declareWar(body: DeclareWarRequest, signal?: AbortSignal): Promise<BaseResponse> {
  const res = await fetch(`${API_URL}/api/coalitions/diplomacy/declare-war`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      Authorization: getAuthHeader(),
    },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`declare-war failed: ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}




