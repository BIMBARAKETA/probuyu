// Отрисовка цветов фракций на ячейках

/**
 * Отрисовывает цвет фракции на ячейке (круг в центре)
 * @param ctx - Контекст Canvas 2D
 * @param x - X координата центра ячейки
 * @param y - Y координата центра ячейки
 * @param width - Ширина ячейки
 * @param height - Высота ячейки
 * @param factionColor - Цвет фракции (например, '#9A82A2', '#E84A8D')
 * @param isCapital - Является ли ячейка столицей фракции
 */
export function drawFactionIcon(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	factionColor: string,
	isCapital: boolean = false
): void {
	ctx.save();

	// Размер круга зависит от того, столица это или обычная ячейка
	const circleRadius = isCapital ? Math.min(width, height) * 0.3 : Math.min(width, height) * 0.2;

	// Позиция круга
	const circleX = x;
	const circleY = y;

	// Рисуем основной круг с цветом фракции
	ctx.beginPath();
	ctx.arc(circleX, circleY, circleRadius, 0, 2 * Math.PI);
	ctx.fillStyle = factionColor;
	ctx.fill();

	// Рисуем границу
	ctx.lineWidth = isCapital ? 3 : 2;
	ctx.strokeStyle = isCapital ? '#FFD700' : 'rgba(255, 255, 255, 0.8)'; // Золотая граница для столиц
	ctx.stroke();

	// Дополнительный эффект для столиц - золотое свечение
	if (isCapital) {
		ctx.shadowColor = '#FFD700';
		ctx.shadowBlur = 10;
		ctx.shadowOffsetX = 0;
		ctx.shadowOffsetY = 0;
		
		// Повторная отрисовка с тенью
		ctx.beginPath();
		ctx.arc(circleX, circleY, circleRadius, 0, 2 * Math.PI);
		ctx.fillStyle = factionColor;
		ctx.fill();
		ctx.strokeStyle = '#FFD700';
		ctx.stroke();
		
		// Сброс тени
		ctx.shadowColor = 'transparent';
		ctx.shadowBlur = 0;
	}

	ctx.restore();
}

/**
 * Получает цвет фракции по ID фракции
 * Возвращает фиолетовый для 'Test Faction' (🎮) и розовый для 'Admin Test Faction' (👑)
 */
export function getFactionIcon(factionId: string, factionName?: string): string {
	// Простая логика для определения цвета по имени фракции или ID
	if (factionName) {
		const name = factionName.toLowerCase();
		
		// Сначала проверяем более специфичные названия
		if (name === 'test faction') return '#9A82A2'; // Фиолетовый (для 🎮)
		if (name === 'admin test faction') return '#E84A8D'; // Розовый (для 👑)
		
		// Затем общие паттерны
		if (name.includes('admin')) return '#E84A8D'; // Розовый
		if (name.includes('test')) return '#9A82A2'; // Фиолетовый
		if (name.includes('стрим') || name.includes('stream')) return '#9A82A2'; // Фиолетовый
		if (name.includes('война') || name.includes('war')) return '#FC2F27'; // Красный
		if (name.includes('мир') || name.includes('peace')) return '#84CB41'; // Зеленый
		if (name.includes('дракон') || name.includes('dragon')) return '#EB7B32'; // Оранжевый
		if (name.includes('лев') || name.includes('lion')) return '#F1C943'; // Желтый
		if (name.includes('орел') || name.includes('eagle')) return '#5AA09E'; // Бирюзовый
		if (name.includes('волк') || name.includes('wolf')) return '#666666'; // Серый
	}

	// Fallback: используем хеш от ID для консистентного цвета
	const colors = ['#9A82A2', '#E84A8D', '#FC2F27', '#84CB41', '#EB7B32', '#F1C943', '#5AA09E', '#70B1F9', '#666666', '#FFD700'];
	let hash = 0;
	for (let i = 0; i < factionId.length; i++) {
		hash = ((hash << 5) - hash + factionId.charCodeAt(i)) & 0xffffffff;
	}
	return colors[Math.abs(hash) % colors.length];
}
