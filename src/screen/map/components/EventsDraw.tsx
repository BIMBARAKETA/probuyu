import type { ApiTile, ApiEvent } from '../../../api/map';
import { drawHPBar, drawHexBorder } from './HpBarDraw';
import { colors } from '../../../core/app_colors';
import { HPBarText } from '../../../core/text_styles';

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

	// Ищем событие для этого тайла
	const battleEvent = getBattleEventForTile(tile.apiTile.id);
	if (!battleEvent) {
		return false;
	}

	// Удалено избыточное логирование, которое вызывало цикл
	// console.log(`🎯 Drawing battle event for tile ${tile.apiTile.id} at (${tile.apiTile.x}, ${tile.apiTile.y})`);

	// Определяем тип взаимодействия
	let battleType: BattleInteractionType = null;
	if (clientFactionId) {
		battleType = getBattleInteractionType(tile.apiTile, battleEvent);
	}

	// Определяем цвета в зависимости от типа события
	const hpPercent = tile.apiTile.hp / 1000;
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
	
	// 🔴 ОТРИСОВКА 2: HP бар с цветом в зависимости от типа события
	drawHPBar(ctx, tile.x, tile.y, tileHeight, hpPercent, hpColor);
	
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
 * Определяет, нужно ли показывать обычный HP бар для тайла
 * Возвращает true если нужно показать обычный HP бар (нет событий и HP < 1000)
 */
export function shouldDrawRegularHPBar(
	tile: { apiTile: ApiTile },
	getBattleEventForTile?: (tileId: string) => ApiEvent | null
): boolean {
	// Если есть событие - обычный HP бар не нужен
	if (getBattleEventForTile) {
		const battleEvent = getBattleEventForTile(tile.apiTile.id);
		if (battleEvent) {
			return false;
		}
	}
	
	// Обычный HP бар показываем только для поврежденных тайлов
	return tile.apiTile.hp < 1000;
}
