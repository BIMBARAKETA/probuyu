/**
 * Высота layout-приложения: 100 × CSS `--vh` (задаётся в main.tsx и не проседает при клавиатуре).
 * Использовать вместо window.innerHeight / visualViewport.height для размеров модалок и блоков.
 */
export function getStableLayoutHeightPx(): number {
	if (typeof document === 'undefined') {
		return typeof window !== 'undefined' ? window.innerHeight : 0;
	}
	const raw = getComputedStyle(document.documentElement).getPropertyValue('--vh').trim();
	const vhUnit = parseFloat(raw);
	if (Number.isFinite(vhUnit) && vhUnit > 0) {
		return vhUnit * 100;
	}
	return typeof window !== 'undefined' ? window.innerHeight : 0;
}
