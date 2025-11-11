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
 * Конвертирует HSL в HEX
 */
function hslToHex(h: number, s: number, l: number): string {
	s /= 100;
	l /= 100;

	const c = (1 - Math.abs(2 * l - 1)) * s;
	const x = c * (1 - Math.abs((h / 60) % 2 - 1));
	const m = l - c / 2;

	let r = 0, g = 0, b = 0;

	if (h >= 0 && h < 60) {
		r = c; g = x; b = 0;
	} else if (h >= 60 && h < 120) {
		r = x; g = c; b = 0;
	} else if (h >= 120 && h < 180) {
		r = 0; g = c; b = x;
	} else if (h >= 180 && h < 240) {
		r = 0; g = x; b = c;
	} else if (h >= 240 && h < 300) {
		r = x; g = 0; b = c;
	} else {
		r = c; g = 0; b = x;
	}

	const toHex = (val: number) => {
		const hex = Math.round((val + m) * 255).toString(16);
		return hex.length === 1 ? '0' + hex : hex;
	};

	return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * Получает цвет фракции по ID фракции с масштабируемым HSL-генератором
 * Возвращает визуально различимые цвета для любого количества фракций
 */
export function getFactionIcon(factionId: string, factionName?: string): string {
	// Специальные фракции (для обратной совместимости)
	if (factionName) {
		const name = factionName.toLowerCase();
		
		// Сначала проверяем более специфичные названия
		if (name === 'test faction') return '#9A82A2'; // Фиолетовый (для 🎮)
		if (name === 'admin test faction') return '#E84A8D'; // Розовый (для 👑)
	}

	// HSL-генератор для масштабируемой генерации цветов
	// Генерация хеша из ID
	let hash = 0;
	for (let i = 0; i < factionId.length; i++) {
		hash = ((hash << 5) - hash + factionId.charCodeAt(i)) & 0xffffffff;
	}
	hash = Math.abs(hash);

	// HSL параметры для генерации красивых, визуально различимых цветов
	const hue = (hash % 360); // 0-360 градусов, равномерное распределение по спектру
	const saturation = 65 + (hash % 20); // 65-85% насыщенность (не слишком бледные)
	const lightness = 50 + (hash % 15); // 50-65% яркость (хорошо видны на карте)

	return hslToHex(hue, saturation, lightness);
}
