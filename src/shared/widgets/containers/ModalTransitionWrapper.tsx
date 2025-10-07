import type { CSSProperties } from 'react';

// Имя keyframes для всплывающей анимации модалки
const ANIMATION_NAME = 'pxl-modal-pop-seq';
let styleInjected = false;

function ensureKeyframesInjected(): void {
	if (styleInjected || typeof document === 'undefined') return;
	const style = document.createElement('style');
	style.id = 'pxl-modal-pop-style';
	style.textContent = `@keyframes ${ANIMATION_NAME} {` +
		'0% { transform: scale(0.5); } ' +
		'60% { transform: scale(1.25); } ' +
		'100% { transform: scale(1.0); }' +
	`}`;
	document.head.appendChild(style);
	styleInjected = true;
}

// Возвращает style-объект для применения анимации к контейнеру модалки
export function modalPopStyle(durationMs = 350): CSSProperties {
	ensureKeyframesInjected();
	return {
		animation: `${ANIMATION_NAME} ${durationMs}ms ease-in-out forwards`,
		transformOrigin: 'center center',
		willChange: 'transform',
	};
}


