import type { ApiTile, ApiEvent } from '../../../../api/map';
import { drawHPBar, drawHexBorder } from './HpBarDraw';
import { colors } from '../../../../core/app_colors';
import { HPBarText } from '../../../../core/text_styles';

export type BattleInteractionType = 'our_attack' | 'enemy_attack_our_tile' | 'other_battle' | null;

export interface EventRenderProps {
	ctx: CanvasRenderingContext2D;
	tile: {
		apiTile: ApiTile;
		x: number;
		y: number;
		apiCol: number;
		row: number;
	};
	tileWidth: number;
	tileHeight: number;
	clientFactionId?: string | null;
	getBattleEventForTile?: (tileId: string) => ApiEvent | null;
	getBattleInteractionType?: (tile: ApiTile, event: ApiEvent | null) => BattleInteractionType;
	getBattleTimeRemaining?: (event: ApiEvent) => number;
	isMediumDetail: boolean;
	isLowDetail: boolean;
}

/**
 * Отрисовывает события сражений для тайла
 * Возвращает true если событие было отрисовано, false если событий нет
 */
export function drawBattleEvent(props: EventRenderProps): boolean {
	const {
		ctx,
		tile,
		tileWidth,
		tileHeight,
		clientFactionId,
		getBattleEventForTile,
		getBattleInteractionType,
		getBattleTimeRemaining,
		isMediumDetail,
		isLowDetail,
	} = props;

	// Проверяем наличие функций для работы с событиями
	if (!getBattleEventForTile || !getBattleInteractionType) {
		return false;
	}

	// Ищем событие BATTLE для этого тайла
	const battleEvent = getBattleEventForTile(tile.apiTile.id);
	if (!battleEvent || battleEvent.type !== 'BATTLE') {
		return false;
	}

	// ВРЕМЕННОЕ ЛОГИРОВАНИЕ для отладки
	if (Math.random() < 0.01) { // Логируем 1% случаев чтобы не забивать консоль
		console.log(`🎯 Drawing battle event for tile ${tile.apiTile.id} at (${tile.apiTile.x}, ${tile.apiTile.y}):`, battleEvent);
	}

	// Определяем тип взаимодействия
	let battleType: BattleInteractionType = null;
	if (clientFactionId) {
		battleType = getBattleInteractionType(tile.apiTile, battleEvent);
	}

	// Вычисляем прогресс атаки (сколько урона нанесено)
	// progress = нанесенный урон, goal = максимальное HP
	const damagePercent = battleEvent.progress / battleEvent.goal; // 0.0 - 1.0
	
	// Определяем цвета в зависимости от типа события
	let hpColor = '#FC2F27'; // Красный по умолчанию для сражений
	const borderColor = '#FC2F27'; // Красная граница для всех сражений
	
	if (battleType) {
		switch (battleType) {
			case 'our_attack':
				hpColor = '#FC2F27'; // Красный HP бар для наших атак
				break;
			case 'enemy_attack_our_tile':
				hpColor = '#B3FD09'; // Зеленый HP бар для защиты нашего тайла
				break;
			case 'other_battle':
				hpColor = '#FC2F27'; // Красный HP бар для сражений, к которым можем присоединиться
				break;
		}
	}
	
	// 🔴 ОТРИСОВКА 1: Красная граница вокруг тайла
	drawHexBorder(ctx, tile.x, tile.y, tileWidth, tileHeight, borderColor);
	
	// 🔴 ОТРИСОВКА 2: HP бар заполняется пропорционально нанесенному урону
	drawHPBar(ctx, tile.x, tile.y, tileHeight, damagePercent, hpColor);
	
	// ⏰ ОТРИСОВКА 3: Таймер обратного отсчета (только на высоком уровне детализации)
	if (!isMediumDetail && !isLowDetail && getBattleTimeRemaining) {
		drawBattleTimer(ctx, tile, battleEvent, tileHeight, getBattleTimeRemaining);
	}

	return true; // Событие было отрисовано
}

/**
 * Отрисовывает таймер обратного отсчета для события сражения
 * Использует тот же стиль, что и в моковой карте (с красивыми тенями)
 */
function drawBattleTimer(
	ctx: CanvasRenderingContext2D,
	tile: { x: number; y: number },
	battleEvent: ApiEvent,
	tileHeight: number,
	getBattleTimeRemaining: (event: ApiEvent) => number
): void {
	const remainingTime = getBattleTimeRemaining(battleEvent);
	
	// Форматируем время как в моковой карте
	const hours = Math.floor(remainingTime / 3600);
	const minutes = Math.floor((remainingTime % 3600) / 60);
	const seconds = remainingTime % 60;
	
	let timeText = '';
	if (hours > 0) {
		timeText = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
	} else {
		timeText = `${minutes}:${seconds.toString().padStart(2, '0')}`;
	}
	
	// Используем тот же стиль текста, что и в моковой карте
	ctx.save();
	const hpBarTextStyle = HPBarText();
	ctx.font = `${hpBarTextStyle.fontSize}px ${hpBarTextStyle.fontFamily}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	
	// Позиция текста - чуть выше центра тайла (как в моковой карте)
	const textX = tile.x;
	const textY = tile.y - tileHeight * 0.2; // Чуть выше чем раньше
	
	// Отрисовка теней (тот же код, что в HpBarDraw.tsx)
	ctx.fillStyle = colors.black;
	const shadowOffsets = [
		[-1, -1], [1, -1], [-1, 1], [1, 1],
		[0, -1], [0, 1], [-1, 0], [1, 0]
	];
	shadowOffsets.forEach(([dx, dy]) => {
		ctx.fillText(timeText, textX + dx, textY + dy);
	});
	
	// Отрисовка основного текста (белый)
	ctx.fillStyle = colors.white;
	ctx.fillText(timeText, textX, textY);
	
	ctx.restore();
}

/**
 * Отрисовывает события апгрейда для тайла
 * Возвращает true если событие было отрисовано, false если событий нет
 */
export function drawUpgradeEvent(props: EventRenderProps): boolean {
	const {
		ctx,
		tile,
		tileWidth,
		tileHeight,
		clientFactionId,
		getBattleEventForTile,
		getBattleTimeRemaining,
		isMediumDetail,
		isLowDetail,
	} = props;

	// Проверяем наличие функций для работы с событиями
	if (!getBattleEventForTile) {
		return false;
	}

	// Ищем событие TILE_UPGRADE для этого тайла
	const upgradeEvent = getBattleEventForTile(tile.apiTile.id);
	if (!upgradeEvent || upgradeEvent.type !== 'TILE_UPGRADE') {
		return false;
	}

	// Рисуем ТОЛЬКО если апгрейд происходит у нашей фракции
	if (!clientFactionId || upgradeEvent.initiator_faction_id !== clientFactionId) {
		return false;
	}

	// Вычисляем прогресс апгрейда (сколько золота собрано)
	// progress = собранное золото, goal = необходимое количество
	const upgradePercent = upgradeEvent.progress / upgradeEvent.goal; // 0.0 - 1.0
	
	// Зелёные цвета для апгрейда
	const borderColor = '#B3FD09'; // Зелёная граница
	const progressColor = '#B3FD09'; // Зелёный прогресс-бар
	
	// 🟢 ОТРИСОВКА 1: Зелёная граница вокруг тайла
	drawHexBorder(ctx, tile.x, tile.y, tileWidth, tileHeight, borderColor);
	
	// 🟢 ОТРИСОВКА 2: Зелёный прогресс-бар (заполняется пропорционально собранному золоту)
	drawHPBar(ctx, tile.x, tile.y, tileHeight, upgradePercent, progressColor);
	
	// ⏰ ОТРИСОВКА 3: Таймер обратного отсчета (только на высоком уровне детализации)
	if (!isMediumDetail && !isLowDetail && getBattleTimeRemaining) {
		drawUpgradeTimer(ctx, tile, upgradeEvent, tileHeight, getBattleTimeRemaining);
	}

	return true; // Событие было отрисовано
}

/**
 * Отрисовывает таймер обратного отсчета для события апгрейда
 */
function drawUpgradeTimer(
	ctx: CanvasRenderingContext2D,
	tile: { x: number; y: number },
	upgradeEvent: ApiEvent,
	tileHeight: number,
	getBattleTimeRemaining: (event: ApiEvent) => number
): void {
	const remainingTime = getBattleTimeRemaining(upgradeEvent);
	
	// Форматируем время
	const hours = Math.floor(remainingTime / 3600);
	const minutes = Math.floor((remainingTime % 3600) / 60);
	const seconds = remainingTime % 60;
	
	let timeText = '';
	if (hours > 0) {
		timeText = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
	} else {
		timeText = `${minutes}:${seconds.toString().padStart(2, '0')}`;
	}
	
	ctx.save();
	const hpBarTextStyle = HPBarText();
	ctx.font = `${hpBarTextStyle.fontSize}px ${hpBarTextStyle.fontFamily}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	
	// Позиция текста - чуть выше центра тайла
	const textX = tile.x;
	const textY = tile.y - tileHeight * 0.2;
	
	// Отрисовка теней
	ctx.fillStyle = colors.black;
	const shadowOffsets = [
		[-1, -1], [1, -1], [-1, 1], [1, 1],
		[0, -1], [0, 1], [-1, 0], [1, 0]
	];
	shadowOffsets.forEach(([dx, dy]) => {
		ctx.fillText(timeText, textX + dx, textY + dy);
	});
	
	// Отрисовка основного текста (белый)
	ctx.fillStyle = colors.white;
	ctx.fillText(timeText, textX, textY);
	
	ctx.restore();
}

// Функция shouldDrawRegularHPBar удалена - моковые HP бары отключены
// HP бары показываются ТОЛЬКО для реальных событий битвы через drawBattleEvent
