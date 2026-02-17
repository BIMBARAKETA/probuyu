import { useEffect, useState } from 'react';

/**
 * Возвращает сколько секунд осталось до unix-time (в секундах).
 * Обновляется раз в секунду.
 */
export function useSecondsRemaining(untilSec?: number | null): number {
	const calc = () => {
		if (!untilSec) return 0;
		const now = Math.floor(Date.now() / 1000);
		return Math.max(0, untilSec - now);
	};

	const [remaining, setRemaining] = useState<number>(calc);

	useEffect(() => {
		setRemaining(calc());
		if (!untilSec) return;

		const id = window.setInterval(() => setRemaining(calc()), 1000);
		return () => window.clearInterval(id);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [untilSec]);

	return remaining;
}



