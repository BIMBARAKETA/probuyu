// Отрисовка иконок фракций на ячейках
import { colors } from '../../../core/app_colors';

/**
 * Отрисовывает иконку фракции на ячейке
 * @param ctx - Контекст Canvas 2D
 * @param x - X координата центра ячейки
 * @param y - Y координата центра ячейки
 * @param width - Ширина ячейки
 * @param height - Высота ячейки
 * @param icon - Эмодзи иконка фракции (например, '🎮', '🧪')
 * @param isCapital - Является ли ячейка столицей фракции
 */
export function drawFactionIcon(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	icon: string,
	isCapital: boolean = false
): void {
	ctx.save();

	// Размер иконки зависит от того, столица это или обычная ячейка
	const iconSize = isCapital ? Math.min(width, height) * 0.6 : Math.min(width, height) * 0.4;
	const fontSize = iconSize * 0.8;

	// Позиция иконки
	const iconX = x;
	const iconY = isCapital ? y - height * 0.15 : y; // Столицы чуть выше центра

	// Фон для иконки (полупрозрачный круг)
	const backgroundRadius = iconSize / 2;
	const backgroundColor = isCapital ? 'rgba(255, 215, 0, 0.9)' : 'rgba(255, 255, 255, 0.8)'; // Золотой для столиц
	const borderColor = isCapital ? '#FFD700' : '#FFFFFF';

	// Рисуем фон
	ctx.beginPath();
	ctx.arc(iconX, iconY, backgroundRadius, 0, 2 * Math.PI);
	ctx.fillStyle = backgroundColor;
	ctx.fill();

	// Рисуем границу
	ctx.lineWidth = isCapital ? 3 : 2;
	ctx.strokeStyle = borderColor;
	ctx.stroke();

	// Рисуем тень для иконки
	ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
	ctx.font = `${fontSize}px Arial, sans-serif`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText(icon, iconX + 1, iconY + 1);

	// Рисуем саму иконку
	ctx.fillStyle = colors.black;
	ctx.fillText(icon, iconX, iconY);

	// Дополнительный эффект для столиц - золотое свечение
	if (isCapital) {
		ctx.shadowColor = '#FFD700';
		ctx.shadowBlur = 8;
		ctx.shadowOffsetX = 0;
		ctx.shadowOffsetY = 0;
		
		ctx.fillStyle = '#FFD700';
		ctx.fillText(icon, iconX, iconY);
		
		// Сброс тени
		ctx.shadowColor = 'transparent';
		ctx.shadowBlur = 0;
	}

	ctx.restore();
}

/**
 * Получает иконку фракции по ID фракции
 * Пока используем простое сопоставление, в будущем можно расширить
 */
export function getFactionIcon(factionId: string, factionName?: string): string {
	// Простая логика для определения иконки по имени фракции или ID
	if (factionName) {
		const name = factionName.toLowerCase();
		
		// Сначала проверяем более специфичные названия
		if (name === 'test faction') return '🎮';
		if (name === 'admin test faction') return '👑';
		
		// Затем общие паттерны
		if (name.includes('admin')) return '👑';
		if (name.includes('test')) return '🧪';
		if (name.includes('стрим') || name.includes('stream')) return '🎮';
		if (name.includes('война') || name.includes('war')) return '⚔️';
		if (name.includes('мир') || name.includes('peace')) return '🕊️';
		if (name.includes('дракон') || name.includes('dragon')) return '🐉';
		if (name.includes('лев') || name.includes('lion')) return '🦁';
		if (name.includes('орел') || name.includes('eagle')) return '🦅';
		if (name.includes('волк') || name.includes('wolf')) return '🐺';
	}

	// Fallback: используем хеш от ID для консистентной иконки
	const icons = ['⚡', '🔥', '💎', '🌟', '🚀', '🎯', '🏆', '👑', '🛡️', '⚔️'];
	let hash = 0;
	for (let i = 0; i < factionId.length; i++) {
		hash = ((hash << 5) - hash + factionId.charCodeAt(i)) & 0xffffffff;
	}
	return icons[Math.abs(hash) % icons.length];
}
