import * as PIXI from 'pixi.js';

/**
 * Вспомогательные функции для рисования hex элементов в PixiJS
 */

/**
 * Создать HP/Progress бар точно как в Canvas 2D
 * Точная копия из HpBarDraw.tsx
 */
export function createHPBar(
	_width: number,
	_height: number,
	progress: number, // 0.0 - 1.0
	color: number, // Hex color: 0xRRGGBB
	tileHeight: number
): PIXI.Container {
	const container = new PIXI.Container();
	
	// HP bar dimensions - увеличено в 2 раза (88x12)
	const hpBarWidth = 64;
	const hpBarHeight = 8;
	const radius = 6; // Увеличен в 2 раза
	
	// Позиция HP бара относительно центра тайла (как в Canvas 2D)
	const hpX = -hpBarWidth / 2 - 2 // Сдвинут на 5px влево
	const hpY = -hpBarHeight - tileHeight / 2 + 42; // Опущен на 8px ниже (27 + 8 = 35)
	
	// 1. Background HP bar (black with opacity) - заполняет область под обводкой
	const background = new PIXI.Graphics();
	background.beginFill(0x000000, 0.4);
	// Рисуем с учетом толщины обводки (0.5px), чтобы не было зазоров
	background.drawRoundedRect(hpX + 0.5, hpY + 0.5, hpBarWidth + 1, hpBarHeight + 1, radius + 0.5);
	background.endFill();
	
	container.addChild(background);
	
	// 3. Current HP bar (colored part) - как в Canvas 2D
	const currentWidth = Math.max(0, (hpBarWidth - 2) * progress); // Canvas 2D: (hpBarWidth - 2) * hpPercent
	if (currentWidth > 0) {
		// HP fill with specified color (БЕЗ маски - добавляется напрямую)
		const hpFill = new PIXI.Graphics();
		hpFill.beginFill(color, 1.0);
		hpFill.drawRoundedRect(hpX + 1, hpY + 1, currentWidth + 2, hpBarHeight, radius);
		hpFill.endFill();
		
		container.addChild(hpFill);
		
		// Блик БЕЗ МАСКИ - просто белый прямоугольник сверху
		// НЕ используем маски - они вызывают затемнение в PixiJS
		const hpShadow = new PIXI.Graphics();
		hpShadow.beginFill(0xffffff, 0.25); // Минимальная прозрачность для тонкого блика
		// Блик в САМОМ ВЕРХУ HP bar, немного уже чтобы не вылазил за скругленные края
		hpShadow.drawRoundedRect(hpX + 2, hpY + 1, currentWidth - 1, 3, radius - 1);
		hpShadow.endFill();
		
		container.addChild(hpShadow);
		
	}
	
	// ОБЩАЯ ОБВОДКА ВСЕГО HP BAR (рисуется ПОВЕРХ всего) - черная обводка 0.5px
	const outerBorder = new PIXI.Graphics();
	outerBorder.roundRect(hpX + 0.75, hpY + 0.75, hpBarWidth + 0.5, hpBarHeight + 0.5, radius + 0.25);
	outerBorder.stroke({ width: 0.5, color: 0x000000 });
	
	container.addChild(outerBorder);
	
	return container;
}

/**
 * Создать границу вокруг hex тайла
 * Аналог drawHexBorder из Canvas 2D
 * ВАЖНО: Масштабируем так же, как текстура тайла (x1.5)
 */
export function createHexBorder(
	tileWidth: number,
	tileHeight: number,
	color: number, // Hex color: 0xRRGGBB
	thickness: number = 4
): PIXI.Graphics {
	const graphics = new PIXI.Graphics();
	
	// Hex shape path из CompiledPaths (правильные координаты)
	// M40.076,1.40635 L10.1693,6.71555 L2.12401,26.7077 L22.1833,40.1804 L52.09,34.8712 L60.1354,14.879 Z
	const svgWidth = 62;
	const svgHeight = 42;
	
	// ВАЖНО: Используем тот же масштаб, что и для текстуры тайла (x1.5)
	// Тайлы рисуются с масштабом Math.max(tileWidth / textureWidth, tileHeight / textureHeight) * 1.5
	// Граница должна быть в 1.5 раза больше, чтобы соответствовать масштабированной текстуре
	const scaleX = (tileWidth / svgWidth) * 1.5;
	const scaleY = (tileHeight / svgHeight) * 1.5;
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;
	
	// Hex точки из CompiledPaths
	const hexPoints = [
		{ x: 40.076, y: 1.40635 },
		{ x: 10.1693, y: 6.71555 },
		{ x: 2.12401, y: 26.7077 },
		{ x: 22.1833, y: 40.1804 },
		{ x: 52.09, y: 34.8712 },
		{ x: 60.1354, y: 14.879 }
	];
	
	// Рисуем outline заданной толщины
	graphics.beginPath();
	
	hexPoints.forEach((point, i) => {
		const hexX = (point.x - centerX) * scaleX;
		const hexY = (point.y - centerY) * scaleY;
		if (i === 0) {
			graphics.moveTo(hexX, hexY);
		} else {
			graphics.lineTo(hexX, hexY);
		}
	});
	
	graphics.closePath();
	graphics.stroke({ width: thickness, color: color, join: 'round', cap: 'round' });
	
	return graphics;
}

/**
 * Создать маску в форме границы гексагона
 */
export function createHexBorderMask(
	tileWidth: number,
	tileHeight: number,
	thickness: number = 12
): PIXI.Graphics {
	const graphics = new PIXI.Graphics();
	
	const svgWidth = 62;
	const svgHeight = 42;
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;
	
	// ВРУЧНУЮ ПОПРАВИТЬ ЗДЕСЬ:
	const manualOffsetX = 0; // Положительное число сдвинет вырез ВПРАВО
	const manualOffsetY = 4; // Положительное число сдвинет вырез ВНИЗ (установлено -1 для компенсации)
	
	const hexPoints = [
		{ x: 40.076, y: 1.40635 },
		{ x: 10.1693, y: 6.71555 },
		{ x: 2.12401, y: 26.7077 },
		{ x: 22.1833, y: 40.1804 },
		{ x: 52.09, y: 34.8712 },
		{ x: 60.1354, y: 14.879 }
	];

	graphics.beginPath();
	hexPoints.forEach((point, i) => {
		const x = (point.x - centerX + manualOffsetX) * (tileWidth / svgWidth) * 1.5;
		const y = (point.y - centerY + manualOffsetY) * (tileHeight / svgHeight) * 1.5;
		if (i === 0) graphics.moveTo(x, y);
		else graphics.lineTo(x, y);
	});
	graphics.closePath();
	
	graphics.stroke({ width: thickness, color: 0xFFFFFF });
	
	return graphics;
}

/**
 * Создать сплошную маску гексагона для выреза центра
 */
export function createInnerHexFillMask(
	tileWidth: number,
	tileHeight: number,
	inset: number = 5
): PIXI.Graphics {
	const graphics = new PIXI.Graphics();
	const svgWidth = 62;
	const svgHeight = 42;
	const centerX = 31;
	const centerY = 21;
	
	const manualOffsetX = 0; 
	const manualOffsetY = 4; 

	const hexPoints = [
		{ x: 40.076, y: 1.40635 },
		{ x: 10.1693, y: 6.71555 },
		{ x: 2.12401, y: 26.7077 },
		{ x: 22.1833, y: 40.1804 },
		{ x: 52.09, y: 34.8712 },
		{ x: 60.1354, y: 14.879 }
	];

	graphics.beginPath();
	hexPoints.forEach((point, i) => {
		const x = (point.x - centerX + manualOffsetX) * (tileWidth / svgWidth) * 1.5;
		const y = (point.y - centerY + manualOffsetY) * (tileHeight / svgHeight) * 1.5;
		
		// Вычисляем направление от центра для инсета
		const dirX = (point.x - centerX) / 31.0;
		const dirY = (point.y - centerY) / 21.0;
		
		// Сдвигаем точку внутрь на inset пикселей
		const finalX = x - dirX * inset;
		const finalY = y - dirY * inset;

		if (i === 0) graphics.moveTo(finalX, finalY);
		else graphics.lineTo(finalX, finalY);
	});
	graphics.closePath();
	graphics.fill(0xFFFFFF);
	
	return graphics;
}

/**
 * Создать текст с тенью (для таймера)
 * Аналог drawText с тенью из Canvas 2D
 */
export function createTextWithShadow(
	text: string,
	fontSize: number,
	fontFamily: string
): PIXI.Container {
	const container = new PIXI.Container();
	
	// PixiJS v8: используем правильный формат TextStyle с улучшенным качеством
	const textStyle = {
		fontFamily: fontFamily,
		fontSize: fontSize,
		fill: 0xffffff,
		align: 'center' as const,
		fontWeight: 'bold' as const, // Жирный шрифт для лучшей читаемости
	};
	
	const shadowStyle = {
		fontFamily: fontFamily,
		fontSize: fontSize,
		fill: 0x000000,
		align: 'center' as const,
		fontWeight: 'bold' as const,
	};
	
	// Тени (8 направлений)
	const shadowOffsets = [
		[-1, -1], [1, -1], [-1, 1], [1, 1],
		[0, -1], [0, 1], [-1, 0], [1, 0]
	];
	
	shadowOffsets.forEach(([dx, dy]) => {
		const shadow = new PIXI.Text({
			text: text,
			style: shadowStyle,
			resolution: 4, // Увеличено разрешение с 2 до 4 для максимальной четкости
		});
		shadow.anchor.set(0.5, 0.5);
		shadow.x = dx;
		shadow.y = dy;
		container.addChild(shadow);
	});
	
	// Основной текст
	const mainText = new PIXI.Text({
		text: text,
		style: textStyle,
		resolution: 4, // Увеличено разрешение с 2 до 4 для максимальной четкости
	});
	mainText.anchor.set(0.5, 0.5);
	container.addChild(mainText);
	
	return container;
}

/**
 * Форматировать время в формате MM:SS
 */
export function formatTime(seconds: number): string {
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}

