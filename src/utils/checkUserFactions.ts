/**
 * Утилита для проверки фракций всех тестовых пользователей
 */

import { MOCK_TOKENS, type MockToken } from '../mock/tokens';
import { type MyFactionResponse } from '../api/fractions';
import { API_URL } from '../config';

interface UserFactionInfo {
  user: MockToken;
  faction: MyFactionResponse | null;
  error?: string;
}

/**
 * Получает фракцию пользователя напрямую используя его токен
 */
async function getMyFactionWithToken(token: string): Promise<MyFactionResponse | null> {
  const res = await fetch(`${API_URL}/api/factions/my`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Fetch my faction failed: ${res.status} ${res.statusText} ${text}`);
  }

  const apiResponse = await res.json();
  return apiResponse.faction;
}

/**
 * Проверяет фракцию для конкретного пользователя
 */
async function checkUserFaction(token: MockToken): Promise<UserFactionInfo> {
  try {
    // Специальная обработка для test и neutral токенов
    if (token.token === 'test' || token.token === 'neutral_mock') {
      return {
        user: token,
        faction: null,
        error: 'Mock token, skipping'
      };
    }

    const faction = await getMyFactionWithToken(token.token);
    return {
      user: token,
      faction: faction
    };
  } catch (error) {
    return {
      user: token,
      faction: null,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

/**
 * Проверяет фракции всех тестовых пользователей
 */
export async function checkAllUserFactions(): Promise<UserFactionInfo[]> {
  
  const results: UserFactionInfo[] = [];
  
  for (const token of MOCK_TOKENS) {
    const result = await checkUserFaction(token);
    results.push(result);
    
    if (result.error) {
    } else if (result.faction) {
    } else {
    }
  }
  
  
  // Группируем по фракциям
  const factionGroups = new Map<string, UserFactionInfo[]>();
  const noFaction: UserFactionInfo[] = [];
  const errors: UserFactionInfo[] = [];
  
  results.forEach(result => {
    if (result.error) {
      errors.push(result);
    } else if (result.faction) {
      const factionName = result.faction.name;
      if (!factionGroups.has(factionName)) {
        factionGroups.set(factionName, []);
      }
      factionGroups.get(factionName)!.push(result);
    } else {
      noFaction.push(result);
    }
  });
  
  // Выводим по фракциям
  factionGroups.forEach((users) => {
    users.forEach(() => {
    });
  });
  
  if (noFaction.length > 0) {
    noFaction.forEach(() => {
    });
  }
  
  if (errors.length > 0) {
    errors.forEach(() => {
    });
  }
  
  
  return results;
}

// Экспортируем в window для использования в консоли браузера
if (typeof window !== 'undefined') {
  (window as any).checkUserFactions = checkAllUserFactions;
}

