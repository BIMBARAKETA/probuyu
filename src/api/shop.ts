import { API_URL } from '../config';
import { getAuthHeader } from '../mock/tokens';

export type ShopItemType = 'USER_GOLD' | 'USER_TALENT' | 'USER_FACTION_TALENT';

export interface ShopItem {
  code: string;
  title: string;
  star_cost: number;
  item_type: ShopItemType;
  amount: number;
}

export interface CatalogResponse {
  items: ShopItem[];
}

export async function fetchCatalog(signal?: AbortSignal): Promise<ShopItem[]> {
  const url = `${API_URL}/api/shop/catalog`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: getAuthHeader(),
    },
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Fetch shop catalog failed: ${res.status} ${res.statusText} ${text}`);
  }
  const data: CatalogResponse = await res.json();
  return data.items || [];
}

export async function purchaseItem(code: string, signal?: AbortSignal): Promise<void> {
  const url = `${API_URL}/api/shop/purchase`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: getAuthHeader(),
    },
    body: JSON.stringify({ code }),
    signal,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Shop purchase failed: ${res.status} ${res.statusText} ${text}`);
  }
}


