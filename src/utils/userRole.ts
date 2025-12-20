/**
 * Утилиты для определения роли пользователя в системе фракций и коалиций
 */

import { getMyFaction } from '../api/fractions';
import { fetchMyCoalition } from '../api/coalitions';
import { tokenManager } from '../mock/tokens';
import { useEffect, useState } from 'react';

/**
 * Типы ролей пользователя в системе коалиций
 */
export type UserRoleMode = 
	| 'owner_no_coalition'    // Владелец фракции без коалиции
	| 'owner_with_coalition'  // Владелец фракции, владелец коалиции
	| 'owner_member'          // Владелец фракции, член чужой коалиции
	| 'member_in_coalition'   // Обычный член фракции (с коалицией или без)
	| 'mimocrocodile';        // Не состоит во фракции

/**
 * Получить user_id из JWT токена
 * @returns user_id или null если не удалось извлечь
 */
export function getUserIdFromToken(): string | null {
	try {
		const raw = localStorage.getItem('jwt') || tokenManager.getCurrentToken().token;
		const parts = (raw || '').split('.');
		
		if (parts.length < 2) {
			console.warn('[userRole] JWT token has invalid format');
			return null;
		}
		
		const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
		const uid: string | undefined = payload?.id;
		
		if (!uid) {
			console.warn('[userRole] JWT payload does not contain user id');
			return null;
		}
		
		return uid;
	} catch (error) {
		console.error('[userRole] Failed to extract user_id from JWT:', error);
		return null;
	}
}

/**
 * Определить роль пользователя на основе данных из API
 * @returns Роль пользователя
 */
export async function determineUserRole(): Promise<UserRoleMode> {
	try {
		// 1. Получить user_id из токена
		const userId = getUserIdFromToken();
		if (!userId) {
			console.warn('[userRole] No user_id found, returning mimocrocodile');
			return 'mimocrocodile';
		}
		
		// 2. Получить фракцию пользователя
		const faction = await getMyFaction();
		if (!faction) {
			// console.log('[userRole] User has no faction, returning mimocrocodile');
			return 'mimocrocodile';
		}
		
		// 3. Определить, является ли пользователь владельцем фракции
		const isOwner = userId === faction.owner_id;
		// console.log('[userRole] User is faction owner:', isOwner);
		
		// 4. Получить коалицию фракции
		const coalition = await fetchMyCoalition();
		
		// 5. Определить роль на основе владения фракцией и коалицией
		if (!coalition) {
			// Нет коалиции
			if (isOwner) {
				// console.log('[userRole] Owner without coalition');
				return 'owner_no_coalition';
			} else {
				// console.log('[userRole] Member without coalition');
				return 'member_in_coalition';
			}
		} else {
			// Есть коалиция
			if (isOwner) {
				const isCoalitionOwner = faction.id === coalition.owner_faction_id;
				if (isCoalitionOwner) {
					// console.log('[userRole] Owner with coalition (coalition owner)');
					return 'owner_with_coalition';
				} else {
					// console.log('[userRole] Owner member (member of another coalition)');
					return 'owner_member';
				}
			} else {
				// console.log('[userRole] Member in coalition');
				return 'member_in_coalition';
			}
		}
	} catch (error) {
		console.error('[userRole] Failed to determine user role:', error);
		return 'mimocrocodile';
	}
}

/**
 * React хук для определения роли пользователя
 * @returns Объект с ролью пользователя, статусом загрузки и функцией обновления
 */
export function useUserRole() {
	const [role, setRole] = useState<UserRoleMode>('mimocrocodile');
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<Error | null>(null);
	
	const loadRole = async () => {
		try {
			setLoading(true);
			setError(null);
			const newRole = await determineUserRole();
			setRole(newRole);
		} catch (err) {
			const error = err instanceof Error ? err : new Error('Unknown error');
			console.error('[userRole] Error in useUserRole:', error);
			setError(error);
			setRole('mimocrocodile'); // Fallback
		} finally {
			setLoading(false);
		}
	};
	
	useEffect(() => {
		loadRole();
	}, []);
	
	return {
		role,
		loading,
		error,
		refetch: loadRole,
	};
}

