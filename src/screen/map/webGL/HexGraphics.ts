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

/**
 * Тип для направления стороны гексагона
 */
export type HexSide = 'N' | 'S' | 'E' | 'W' | 'SE' | 'NW';

/**
 * Получить координаты вершин гексагона для конкретной стороны
 * @param side - сторона гексагона (N, S, E, W, SE, NW)
 * @returns массив из двух индексов вершин (начало и конец стороны)
 */
export function getHexSideVertices(side: HexSide): [number, number] {
	// Hex точки из CompiledPaths (в порядке по часовой стрелке):
	// Координаты (x, y):
	// 0: (40.076, 1.40635)  - Верх (TOP)
	// 1: (10.1693, 6.71555) - Верх-Лево (TOP-LEFT) 
	// 2: (2.12401, 26.7077) - Лево (LEFT)
	// 3: (22.1833, 40.1804) - Низ (BOTTOM)
	// 4: (52.09, 34.8712)   - Низ-Право (BOTTOM-RIGHT)
	// 5: (60.1354, 14.879)  - Право (RIGHT)
	
	// Стороны в pointy-top hex (по часовой стрелке от верха):
	const sideToVertices: Record<HexSide, [number, number]> = {
		'NW': [0, 1],  // Северо-запад: от верха к верх-лево
		'W': [1, 2],   // Запад: от верх-лево к лево
		'S': [2, 3],   // Юг: от лево к низу
		'SE': [3, 4],  // Юго-восток: от низа к низ-право
		'E': [4, 5],   // Восток: от низ-право к право
		'N': [5, 0],   // Север: от право к верху
	};
	
	return sideToVertices[side];
}

/**
 * Создать текстуру маски границы для одной стороны гексагона
 * @param side - сторона гексагона
 * @param tileWidth - ширина тайла
 * @param tileHeight - высота тайла
 * @param thickness - толщина границы
 * @param color - цвет границы
 * @returns PIXI.Graphics с нарисованной стороной границы
 */
export function createBorderMask(
	side: HexSide,
	tileWidth: number,
	tileHeight: number,
	thickness: number = 6,
	color: number = 0xFFFFFF
): PIXI.Graphics {
	const graphics = new PIXI.Graphics();
	
	const svgWidth = 62;
	const svgHeight = 42;
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;
	
	// Масштаб (такой же как для тайлов)
	const scaleX = (tileWidth / svgWidth) * 1.5;
	const scaleY = (tileHeight / svgHeight) * 1.5;
	
	// Получаем вершины для этой стороны
	const [startIdx, endIdx] = getHexSideVertices(side);
	
	// Hex точки из CompiledPaths
	const hexPoints = [
		{ x: 40.076, y: 1.40635 },   // 0 - North
		{ x: 10.1693, y: 6.71555 },  // 1 - NorthWest  
		{ x: 2.12401, y: 26.7077 },  // 2 - SouthWest
		{ x: 22.1833, y: 40.1804 },  // 3 - South
		{ x: 52.09, y: 34.8712 },    // 4 - SouthEast
		{ x: 60.1354, y: 14.879 }    // 5 - NorthEast
	];
	
	const start = hexPoints[startIdx];
	const end = hexPoints[endIdx];
	
	// Преобразуем в локальные координаты
	const startX = (start.x - centerX) * scaleX;
	const startY = (start.y - centerY) * scaleY;
	const endX = (end.x - centerX) * scaleX;
	const endY = (end.y - centerY) * scaleY;
	
	// Рисуем линию для этой стороны
	graphics.moveTo(startX, startY);
	graphics.lineTo(endX, endY);
	graphics.stroke({
		width: thickness,
		color: color,
		cap: 'round',
		join: 'round'
	});
	
	return graphics;
}

/**
 * Граничный сегмент (ребро гексагона)
 */
interface BorderSegment {
	hexX: number;
	hexY: number;
	side: HexSide;
	startVertex: number;
	endVertex: number;
	startWorld: { x: number; y: number };
	endWorld: { x: number; y: number };
}

/**
 * Извлечь внешние граничные сегменты и построить контур
 * @param items - массив тайлов и/или шахт с информацией о borders
 * @param hexToWorld - функция для преобразования hex координат в world координаты
 * @returns массив точек контура в правильном порядке
 */
export function extractBorderContour(
	items: Array<{ x: number; y: number; borders?: Array<HexSide> }>,
	hexToWorld: (hexX: number, hexY: number, vertexIndex: number) => { x: number; y: number }
): Array<{ x: number; y: number }> {
	// Собираем все граничные сегменты
	const segments: BorderSegment[] = [];
	
	for (const item of items) {
		if (!item.borders || item.borders.length === 0) continue;
		
		for (const side of item.borders) {
			const [startIdx, endIdx] = getHexSideVertices(side);
			
			const startWorld = hexToWorld(item.x, item.y, startIdx);
			const endWorld = hexToWorld(item.x, item.y, endIdx);
			
			segments.push({
				hexX: item.x,
				hexY: item.y,
				side,
				startVertex: startIdx,
				endVertex: endIdx,
				startWorld,
				endWorld
			});
		}
	}
	
	if (segments.length === 0) {
		return [];
	}
	
	console.log(`🔍 [CONTOUR] Total segments from borders: ${segments.length}`);
	
	// КЛЮЧЕВАЯ ЛОГИКА: считаем сколько раз встречается каждый сегмент
	// Сегмент встречается 2 раза = внутренняя граница (между двумя тайлами фракции) → УДАЛЯЕМ
	// Сегмент встречается 1 раз = внешняя граница → ОСТАВЛЯЕМ
	const segmentCount = new Map<string, { segment: BorderSegment; count: number }>();
	
	for (const seg of segments) {
		// Создаем нормализованный ключ (порядок координат не важен)
		const x1 = Math.round(seg.startWorld.x * 10);
		const y1 = Math.round(seg.startWorld.y * 10);
		const x2 = Math.round(seg.endWorld.x * 10);
		const y2 = Math.round(seg.endWorld.y * 10);
		const segKey = x1 < x2 || (x1 === x2 && y1 < y2) 
			? `${x1},${y1}-${x2},${y2}` 
			: `${x2},${y2}-${x1},${y1}`;
		
		if (segmentCount.has(segKey)) {
			segmentCount.get(segKey)!.count++;
		} else {
			segmentCount.set(segKey, { segment: seg, count: 1 });
		}
	}
	
	// Оставляем только внешние сегменты (count === 1)
	const externalSegments = Array.from(segmentCount.values())
		.filter(item => item.count === 1)
		.map(item => item.segment);
	
	console.log(`🔍 [CONTOUR] External segments (count=1): ${externalSegments.length}, Internal segments (count=2): ${segments.length - externalSegments.length}`);
	
	if (externalSegments.length === 0) {
		return [];
	}
	
	// Строим связный путь из сегментов методом "ближайшего соседа"
	const orderedPoints: Array<{ x: number; y: number }> = [];
	const usedSegments = new Set<BorderSegment>();
	
	// Начинаем с первого сегмента
	let currentSegment = externalSegments[0];
	usedSegments.add(currentSegment);
	
	// Добавляем начальную точку
	orderedPoints.push({
		x: currentSegment.startWorld.x,
		y: currentSegment.startWorld.y
	});
	
	// Текущий конец пути
	let currentEnd = {
		x: currentSegment.endWorld.x,
		y: currentSegment.endWorld.y
	};
	
	// Порог для определения "близости" вершин (в пикселях)
	const PROXIMITY_THRESHOLD = 5;
	
	let iterations = 0;
	const maxIterations = externalSegments.length * 2;
	
	while (usedSegments.size < externalSegments.length && iterations < maxIterations) {
		iterations++;
		
		let nextSegment: BorderSegment | null = null;
		let minDist = Infinity;
		let useReversed = false;
		
		// Ищем следующий сегмент который соединяется с текущим концом
		for (const seg of externalSegments) {
			if (usedSegments.has(seg)) continue;
			
			const distToStart = Math.hypot(seg.startWorld.x - currentEnd.x, seg.startWorld.y - currentEnd.y);
			const distToEnd = Math.hypot(seg.endWorld.x - currentEnd.x, seg.endWorld.y - currentEnd.y);
			
			if (distToStart < minDist) {
				minDist = distToStart;
				nextSegment = seg;
				useReversed = false;
			}
			
			if (distToEnd < minDist) {
				minDist = distToEnd;
				nextSegment = seg;
				useReversed = true;
			}
		}
		
		if (!nextSegment || minDist > PROXIMITY_THRESHOLD) {
			console.warn(`⚠️ [CONTOUR] Path building stopped: minDist=${minDist.toFixed(2)}, used=${usedSegments.size}/${externalSegments.length}`);
			break;
		}
		
		usedSegments.add(nextSegment);
		
		// Добавляем конечную точку текущего сегмента (если не совпадает с последней)
		const lastPoint = orderedPoints[orderedPoints.length - 1];
		if (Math.hypot(lastPoint.x - currentEnd.x, lastPoint.y - currentEnd.y) > 1) {
			orderedPoints.push({ x: currentEnd.x, y: currentEnd.y });
		}
		
		// Обновляем текущий конец
		currentSegment = nextSegment;
		currentEnd = useReversed 
			? { x: nextSegment.startWorld.x, y: nextSegment.startWorld.y }
			: { x: nextSegment.endWorld.x, y: nextSegment.endWorld.y };
	}
	
	// Добавляем последнюю точку
	if (orderedPoints.length > 0 && currentEnd) {
		const lastPoint = orderedPoints[orderedPoints.length - 1];
		if (Math.hypot(lastPoint.x - currentEnd.x, lastPoint.y - currentEnd.y) > 1) {
			orderedPoints.push({ x: currentEnd.x, y: currentEnd.y });
		}
	}
	
	console.log(`✅ [CONTOUR] Built contour: ${orderedPoints.length} points, ${usedSegments.size}/${externalSegments.length} segments used`);
	
	return orderedPoints;
}

/**
 * Создать границу территории фракции (единая линия из отдельных сегментов)
 * ПОДХОД: рисуем каждый внешний сегмент отдельно в одном Graphics объекте
 * Это позволяет использовать точные координаты из createBorderMask без искажений
 * @param items - массив тайлов и/или шахт с информацией о borders
 * @param getTileCenter - функция получения центра тайла в world координатах
 * @param tileWidth - ширина тайла
 * @param tileHeight - высота тайла
 * @param color - цвет границы (hex: 0xRRGGBB)
 * @param thickness - толщина линии границы
 * @param alpha - прозрачность границы (0.0 - 1.0)
 * @returns PIXI.Graphics объект с нарисованными сегментами или null если нет границ
 */
export function createFactionContourBorder(
	items: Array<{ x: number; y: number; borders?: Array<HexSide> }>,
	getTileCenter: (hexX: number, hexY: number) => { x: number; y: number },
	tileWidth: number,
	tileHeight: number,
	color: number = 0xFFFFFF,
	thickness: number = 6,
	alpha: number = 0.9
): PIXI.Graphics | null {
	// Собираем все граничные сегменты
	const segments: Array<{ hexX: number; hexY: number; side: HexSide }> = [];
	
	for (const item of items) {
		if (!item.borders || item.borders.length === 0) continue;
		
		for (const side of item.borders) {
			segments.push({
				hexX: item.x,
				hexY: item.y,
				side
			});
		}
	}
	
	if (segments.length === 0) {
		return null;
	}
	
	console.log(`🔍 [CONTOUR] Total segments from server: ${segments.length}`);
	
	// ВАЖНО: Сервер УЖЕ отправляет корректные borders!
	// НЕ нужно дополнительно фильтровать - просто используем их!
	
	// Подготовка данных для построения пути
	const svgWidth = 62;
	const svgHeight = 42;
	const centerX = svgWidth / 2;
	const centerY = svgHeight / 2;
	const scaleX = (tileWidth / svgWidth) * 1.5;
	const scaleY = (tileHeight / svgHeight) * 1.5;
	
	const hexPoints = [
		{ x: 40.076, y: 1.40635 },   // 0
		{ x: 10.1693, y: 6.71555 },  // 1
		{ x: 2.12401, y: 26.7077 },  // 2
		{ x: 22.1833, y: 40.1804 },  // 3
		{ x: 52.09, y: 34.8712 },    // 4
		{ x: 60.1354, y: 14.879 }    // 5
	];
	
	// Преобразуем сегменты в world координаты с ОКРУГЛЕНИЕМ
	// Округление до целого пикселя для борьбы с погрешностями тайловой сетки
	const roundCoord = (val: number) => Math.round(val);
	
	const worldSegments = segments.map(seg => {
		const center = getTileCenter(seg.hexX, seg.hexY);
		const [startIdx, endIdx] = getHexSideVertices(seg.side);
		
		const start = hexPoints[startIdx];
		const end = hexPoints[endIdx];
		
		return {
			startX: roundCoord(center.x + (start.x - centerX) * scaleX),
			startY: roundCoord(center.y + (start.y - centerY) * scaleY),
			endX: roundCoord(center.x + (end.x - centerX) * scaleX),
			endY: roundCoord(center.y + (end.y - centerY) * scaleY),
			originalSeg: seg
		};
	});
	
	// КРИТИЧЕСКИ ВАЖНО: Нормализуем все вершины!
	// Создаем словарь уникальных вершин - близкие вершины станут одинаковыми
	const vertexMap = new Map<string, { x: number; y: number }>();
	const SNAP_THRESHOLD = 5; // Увеличено! Вершины ближе 5px считаются одинаковыми
	
	const getCanonicalVertex = (x: number, y: number): { x: number; y: number } => {
		// Ищем существующую близкую вершину
		for (const [key, vertex] of vertexMap) {
			const dist = Math.hypot(vertex.x - x, vertex.y - y);
			if (dist <= SNAP_THRESHOLD) {
				return vertex; // Используем существующую
			}
		}
		// Создаем новую каноническую вершину
		const canonical = { x, y };
		vertexMap.set(`${x},${y}`, canonical);
		return canonical;
	};
	
	// Нормализуем все сегменты - заменяем координаты на канонические
	// И добавляем микроудлинение для гарантированного перекрытия
	const MICRO_EXTEND = thickness * 0.0; // 30% от толщины линии
	
	const normalizedSegments = worldSegments.map(seg => {
		const start = getCanonicalVertex(seg.startX, seg.startY);
		const end = getCanonicalVertex(seg.endX, seg.endY);
		
		// Вычисляем направление для микроудлинения
		const dx = end.x - start.x;
		const dy = end.y - start.y;
		const length = Math.sqrt(dx * dx + dy * dy);
		
		if (length === 0) {
			return {
				startX: start.x,
				startY: start.y,
				endX: end.x,
				endY: end.y,
				originalSeg: seg.originalSeg
			};
		}
		
		const dirX = dx / length;
		const dirY = dy / length;
		
		return {
			startX: start.x - dirX * MICRO_EXTEND,
			startY: start.y - dirY * MICRO_EXTEND,
			endX: end.x + dirX * MICRO_EXTEND,
			endY: end.y + dirY * MICRO_EXTEND,
			originalSeg: seg.originalSeg
		};
	});
	
	console.log(`🔍 [VERTEX] Normalized ${worldSegments.length} segments with ${MICRO_EXTEND}px extension, found ${vertexMap.size} unique vertices`);
	
	// Строим единый непрерывный контур из НОРМАЛИЗОВАННЫХ сегментов
	// Благодаря нормализации вершин, сегменты идеально стыкуются!
	const unusedSegments = new Set(normalizedSegments);
	const contours: Array<typeof normalizedSegments> = [];
	const THRESHOLD = 2; // Увеличено до 2px для надёжного соединения нормализованных сегментов
	
	while (unusedSegments.size > 0) {
		const contour: typeof worldSegments = [];
		let current = Array.from(unusedSegments)[0];
		unusedSegments.delete(current);
		contour.push(current);
		
		let currentEnd = { x: current.endX, y: current.endY };
		
		// Строим контур пока есть соседи
		while (unusedSegments.size > 0) {
			let nextSeg: typeof worldSegments[0] | null = null;
			let minDist = Infinity;
			let needsReverse = false;
			
			for (const seg of unusedSegments) {
				const distToStart = Math.hypot(seg.startX - currentEnd.x, seg.startY - currentEnd.y);
				const distToEnd = Math.hypot(seg.endX - currentEnd.x, seg.endY - currentEnd.y);
				
				if (distToStart < minDist) {
					minDist = distToStart;
					nextSeg = seg;
					needsReverse = false;
				}
				
				if (distToEnd < minDist) {
					minDist = distToEnd;
					nextSeg = seg;
					needsReverse = true;
				}
			}
			
			if (!nextSeg || minDist > THRESHOLD) break;
			
			unusedSegments.delete(nextSeg);
			
			if (needsReverse) {
				contour.push({
					startX: nextSeg.endX,
					startY: nextSeg.endY,
					endX: nextSeg.startX,
					endY: nextSeg.startY,
					originalSeg: nextSeg.originalSeg
				});
				currentEnd = { x: nextSeg.startX, y: nextSeg.startY };
			} else {
				contour.push(nextSeg);
				currentEnd = { x: nextSeg.endX, y: nextSeg.endY };
			}
		}
		
		contours.push(contour);
	}
	
	console.log(`✅ [CONTOUR] Built ${contours.length} contour(s) from ${normalizedSegments.length} segments`);
	
	if (contours.length === 0) return null;
	
	// Рисуем все контуры единой линией
	const graphics = new PIXI.Graphics();
	
	for (const contour of contours) {
		if (contour.length === 0) continue;
		
		// Начинаем путь
		graphics.moveTo(contour[0].startX, contour[0].startY);
		
		// Рисуем через все точки
		for (const seg of contour) {
			graphics.lineTo(seg.endX, seg.endY);
		}
		
		// Проверяем замкнутость
		const firstPoint = { x: contour[0].startX, y: contour[0].startY };
		const lastPoint = { x: contour[contour.length - 1].endX, y: contour[contour.length - 1].endY };
		const distToStart = Math.hypot(lastPoint.x - firstPoint.x, lastPoint.y - firstPoint.y);
		
		if (distToStart <= THRESHOLD) {
			graphics.lineTo(firstPoint.x, firstPoint.y);
		}
	}
	
	// ФИНАЛЬНЫЙ ПРОХОД: Добавляем "мостики" между близкими незамкнутыми концами
	// Это закрывает зазоры на стыках тайлов
	const BRIDGE_THRESHOLD = 7; // Увеличено до 5px для надёжности
	const openEnds: Array<{ x: number; y: number; contourIdx: number }> = [];
	
	contours.forEach((contour, idx) => {
		if (contour.length === 0) return;
		
		const firstPoint = { x: contour[0].startX, y: contour[0].startY };
		const lastPoint = { x: contour[contour.length - 1].endX, y: contour[contour.length - 1].endY };
		const distToStart = Math.hypot(lastPoint.x - firstPoint.x, lastPoint.y - firstPoint.y);
		
		// Если контур не замкнут - запоминаем концы
		if (distToStart > THRESHOLD) {
			openEnds.push({ x: firstPoint.x, y: firstPoint.y, contourIdx: idx });
			openEnds.push({ x: lastPoint.x, y: lastPoint.y, contourIdx: idx });
		}
	});
	
	// Ищем близкие концы и добавляем мостики
	let bridgesAdded = 0;
	const connected = new Set<string>();
	const skippedGaps: Array<{ dist: number; reason: string }> = [];
	
	for (let i = 0; i < openEnds.length; i++) {
		for (let j = i + 1; j < openEnds.length; j++) {
			const end1 = openEnds[i];
			const end2 = openEnds[j];
			
			// Не соединяем концы одного контура
			if (end1.contourIdx === end2.contourIdx) continue;
			
			const dist = Math.hypot(end2.x - end1.x, end2.y - end1.y);
			
			if (dist > 0 && dist < BRIDGE_THRESHOLD) {
				const key = `${Math.min(i, j)}-${Math.max(i, j)}`;
				if (!connected.has(key)) {
					// Добавляем мостик
					graphics.moveTo(end1.x, end1.y);
					graphics.lineTo(end2.x, end2.y);
					connected.add(key);
					bridgesAdded++;
				}
			} else if (dist > 0 && dist < BRIDGE_THRESHOLD * 2) {
				// Логируем пропущенные близкие зазоры для отладки
				skippedGaps.push({ dist, reason: 'too far' });
			}
		}
	}
	
	if (bridgesAdded > 0) {
		console.log(`🌉 [BRIDGE] Added ${bridgesAdded} bridges to close gaps`);
	}
	
	if (skippedGaps.length > 0 && skippedGaps.length <= 5) {
		console.log(`⚠️ [BRIDGE] Skipped ${skippedGaps.length} potential gaps:`, skippedGaps.map(g => `${g.dist.toFixed(2)}px`).join(', '));
	}
	
	// Один stroke для всех контуров И мостиков
	graphics.stroke({ 
		width: thickness,
		color: color,
		alpha: alpha,
		join: 'round',  // Плавные углы
		cap: 'round',   // Плавные концы
	});
	
	console.log(`✅ [BORDER] Drew unified border with ${contours.length} contour(s)`);
	
	return graphics;
}

/**
 * Создать границы для тайла/шахты используя битовые маски (запасной вариант)
 * @param item - тайл или шахта с информацией о borders
 * @param screenX - экранная координата X
 * @param screenY - экранная координата Y  
 * @param tileWidth - ширина тайла
 * @param tileHeight - высота тайла
 * @param color - цвет границы
 * @param thickness - толщина линии
 * @returns массив PIXI.Graphics для каждой стороны границы
 */
export function createTileBorderMasks(
	item: { x: number; y: number; borders?: Array<HexSide> },
	screenX: number,
	screenY: number,
	tileWidth: number,
	tileHeight: number,
	color: number = 0xFFFFFF,
	thickness: number = 6
): PIXI.Graphics[] {
	if (!item.borders || item.borders.length === 0) {
		return [];
	}
	
	const borderGraphics: PIXI.Graphics[] = [];
	
	// Создаем маску для каждой стороны из массива borders
	for (const side of item.borders) {
		const mask = createBorderMask(side, tileWidth, tileHeight, thickness, color);
		mask.position.set(screenX, screenY);
		borderGraphics.push(mask);
	}
	
	return borderGraphics;
}

