import { useState, useEffect } from 'react';
import { fetchMyFaction } from '../api/fractions';

/**
 * Хук для проверки, состоит ли пользователь во фракции
 * @returns {boolean} true если пользователь во фракции, false если нет
 */
export function useIsUserInFaction(): boolean {
	const [isUserInFaction, setIsUserInFaction] = useState(false);
	
	useEffect(() => {
		const abort = new AbortController();
		
		fetchMyFaction(abort.signal)
			.then(() => {
				if (!abort.signal.aborted) {
					setIsUserInFaction(true);
				}
			})
			.catch(() => {
				// Если ошибка (401, 404 и т.д.) - пользователь не в фракции
				if (!abort.signal.aborted) {
					setIsUserInFaction(false);
				}
			});
		
		return () => abort.abort();
	}, []);
	
	return isUserInFaction;
}
