import type { ReactElement } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import '../../../../core/fonts';
import { colors } from '../../../../core/app_colors';
import { BoldTitle } from '../../../../core/text_styles';
import AnimatedCard, { type AnimatedCardRef } from '../../../../shared/widgets/AnimatedCard';
import LightEffect from '../../../../shared/widgets/LightEffect';
import basicChestImage from '../../../../assets/chests/basic_chest.png';
import coinIcon from '../../../../assets/common/coin.png';
import defenceIcon from '../../../../assets/common/defend.png';
import attackIcon from '../../../../assets/common/attack.png';
import warChestImage from '../../../../assets/chests/war_chest.png';
import eliteChestIcon from '../../../../assets/chests/elite_chest.svg';
import type { PurchaseLootboxResponse, LootboxRewardGift } from '../../../../api/game';
import skillsIcon from '../../../../assets/chests/book.svg';
import energyIcon from '../../../../assets/chests/lightning.svg';
import gerbIcon from '../../../../assets/main_menu/faction_screen/gerb.png';
import starIcon from '../../../../assets/main_menu/star.svg';

interface ChestOpeningProps {
	onClose?: () => void; // Функция для закрытия модалки
	purchaseResult?: PurchaseLootboxResponse; // Результат покупки с сервера (опционально для тестов)
}

type Color = 'red' | 'blue' | 'gold' | 'white';
type ConfigType = 'coins' | 'attack' | 'defence' | 'talent points' | 'xp points' | 'fraction points' | 'stars' | 'attack boost' | 'defence boost' | 'gold production boost' | 'xp production boost';

interface CardState {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	key: number;
}

// Функция для конвертации selected_gift в CardState
function convertGiftToCardState(gift: LootboxRewardGift): CardState {
	let configType: ConfigType;
	let amount: string;
	
	if (gift.kind === 'boost') {
		if (gift.boost_id === 1) {
			configType = 'defence boost';
			amount = '10%';
		} else if (gift.boost_id === 2) {
			configType = 'attack boost';
			amount = '15%';
		} else {
			// Для других бустов используем соответствующие типы
			configType = 'gold production boost';
			amount = '10%';
		}
	} else if (gift.kind === 'drop') {
		if (gift.drop_type === 'gold') {
			configType = 'coins';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'essence') {
			configType = 'xp points';
			amount = `x${gift.amount}`;
		} else if (gift.drop_type === 'talent_points') {
			configType = 'talent points';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'experience') {
			configType = 'xp points';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'stars') {
			configType = 'stars';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'faction_points') {
			configType = 'fraction points';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'attack') {
			configType = 'attack';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'defense') {
			configType = 'defence';
			amount = `+${gift.amount}`;
		} else {
			configType = 'coins';
			amount = `+${gift.amount || 0}`;
		}
	} else if (gift.kind === 'bundle') {
		configType = 'coins';
		amount = 'BUNDLE';
	} else {
		configType = 'coins';
		amount = '+0';
	}
	
	// Случайный цвет
	const colors: Color[] = ['red', 'blue', 'gold', 'white'];
	const finalColor = colors[Math.floor(Math.random() * colors.length)];
	
	return {
		configType,
		finalColor,
		amount,
		key: Date.now()
	};
}

export default function ChestOpening({ onClose, purchaseResult }: ChestOpeningProps): ReactElement {
	// Дефолтный результат для тестирования, если не передан
	const defaultPurchaseResult: PurchaseLootboxResponse = {
		code: 'recruit',
		charged_price: 250,
		selected_gift: {
			kind: 'drop',
			drop_type: 'gold',
			amount: 50
		},
		updated_balance: 1000
	};
	
    const actualPurchaseResult = purchaseResult || defaultPurchaseResult;
    const realGifts = React.useMemo(() => {
        const arr = actualPurchaseResult?.dropped_rewards && actualPurchaseResult.dropped_rewards.length > 0
            ? actualPurchaseResult.dropped_rewards
            : (actualPurchaseResult?.selected_gift ? [actualPurchaseResult.selected_gift] : []);
        return arr;
    }, [actualPurchaseResult]);
    const [realGiftIndex, setRealGiftIndex] = useState(0);

    const getChestImage = (code?: string): string => {
        if (!code) return basicChestImage;
        const lc = code.toLowerCase();
        if (lc.includes('war')) return warChestImage;
        if (lc.includes('elite')) return eliteChestIcon as unknown as string;
        return basicChestImage;
    };
	const [cardState, setCardState] = useState<CardState | null>(null);
	const [collectedCards, setCollectedCards] = useState<CardState[]>([]); // Массив всех собранных карточек
	const [chestOffset, setChestOffset] = useState(-250); // Начинаем выше на 250px
	const [chestRotation, setChestRotation] = useState(0);
	const [chestScale, setChestScale] = useState(1);
	const [chestTransition, setChestTransition] = useState('none');
	const [showLightEffect, setShowLightEffect] = useState(false);
	const [triggerFade, setTriggerFade] = useState(false);
	const [topBadgeAnimate, setTopBadgeAnimate] = useState(false);
	const [bottomBadgeAnimate, setBottomBadgeAnimate] = useState(false);
	const [animationStep, setAnimationStep] = useState(0); // 0 - начало, 1 - выравнивание, 2 - вправо, 3 - финал
const [topBadgeZIndex, setTopBadgeZIndex] = useState(4);
const [bottomBadgeZIndex, setBottomBadgeZIndex] = useState(3);
const [topBadgeNumber, setTopBadgeNumber] = useState<number>(Math.max(realGifts.length, 0));
const [bottomBadgeNumber, setBottomBadgeNumber] = useState<number>(Math.max(realGifts.length - 1, 0));
	const [isTopBadgeOnTop, setIsTopBadgeOnTop] = useState(true); // true если topBadge имеет больший z-index
	const [isAnimating, setIsAnimating] = useState(false); // Флаг для отслеживания анимации
	const [shouldSkipCardAnimation, setShouldSkipCardAnimation] = useState(false); // Флаг для создания карточки сразу в финальном состоянии
	const [hideBadges, setHideBadges] = useState(false); // Скрыть карточки с цифрами
	const [hideCards, setHideCards] = useState(false); // Скрыть карточки с контентом
	const [chestTopPosition, setChestTopPosition] = useState(270); // Позиция сундука по вертикали (начальная 270)
	const [isFinalStage, setIsFinalStage] = useState(false); // Финальная стадия - сундук поднят, следующий клик закрывает
	const [showFinalCards, setShowFinalCards] = useState(false); // Показывать финальные карточки с анимацией
	const [cardMoveLeft, setCardMoveLeft] = useState(false); // Флаг для сдвига карточки влево после появления контента
	const [cardTransition, setCardTransition] = useState('transform 500ms ease-in'); // Transition для карточки
	const [showCardInfo, setShowCardInfo] = useState(false); // Показывать информацию о карточке справа
	const isShakingRef = useRef(true);
	const clickAnimationRef = useRef(false);
const allTimersRef = useRef<number[]>([]); // Храним все таймеры для очистки
const stepTokenRef = useRef<number>(0); // Токен шага для защиты от быстрых кликов
	const animatedCardRef = useRef<AnimatedCardRef>(null); // Ref для AnimatedCard


	// Функция для создания карточки с определенным типом контента
	const createCardWithType = (configType: ConfigType, amount: string): CardState => {
		const colors: Color[] = ['red', 'blue', 'gold', 'white'];
		const finalColor = colors[Math.floor(Math.random() * colors.length)];
		
		return {
			configType,
			finalColor,
			amount,
			key: Date.now()
		};
	};

	// Типы контента для карточек - разделены на обычные и бусты
	const regularTypes: ConfigType[] = ['coins', 'attack', 'defence', 'talent points', 'xp points', 'fraction points', 'stars'];
	const boostTypes: ConfigType[] = ['attack boost', 'defence boost', 'gold production boost', 'xp production boost'];
	const amounts: { [key in ConfigType]: string } = {
    coins: '+0',
    attack: '+0',
    defence: '+0',
    'talent points': '+0',
    'xp points': '+0',
    'fraction points': '+0',
    stars: '+0',
    'attack boost': '0%',
    'defence boost': '0%',
    'gold production boost': '0%',
    'xp production boost': '0%',
	};

	const handleStartAnimation = () => {
		// Если сервер прислал реальные дропы — показываем ИХ и только их
		if (realGifts.length > 0) {
			// Все реальные награды уже показаны → переходим к финалу, не создавая плейсхолдеры
			if (realGiftIndex >= realGifts.length) {
				handleFinalRise();
				return;
			}

			const gift = realGifts[realGiftIndex] as LootboxRewardGift;
			const realCard = convertGiftToCardState(gift);
			const newCard = createCardWithType(realCard.configType, realCard.amount);

			setCardTransition('none');
			setCardMoveLeft(false);
			setShowCardInfo(false);
			setCardState(newCard);
			setCollectedCards(prev => [...prev, newCard]);

            const enableTransitionTimer = window.setTimeout(() => {
                setCardTransition('transform 500ms ease-in');
            }, 50);
			allTimersRef.current.push(enableTransitionTimer);

            // Момент переворота карточек (z-index swap): меняем, какая карточка сверху
            const flipCountTimer = window.setTimeout(() => {
                setIsTopBadgeOnTop(prev => !prev);
            }, 1900);
            allTimersRef.current.push(flipCountTimer);

            const moveLeftTimer = window.setTimeout(() => {
                setCardMoveLeft(true);
            }, 3500);
			allTimersRef.current.push(moveLeftTimer);

            const showInfoTimer = window.setTimeout(() => {
                setShowCardInfo(true);
                // Теперь, когда шаг визуально завершён, фиксируем переход к следующему дропу
                setRealGiftIndex(prev => prev + 1);
            }, 4000);
			allTimersRef.current.push(showInfoTimer);
			return;
		}
		// Определяем, какую карточку создать на основе уже собранных
		const existingTypes = collectedCards.map(card => card.configType);
		const existingRegularCount = collectedCards.filter(card => regularTypes.includes(card.configType)).length;
		const existingBoostCount = collectedCards.filter(card => boostTypes.includes(card.configType)).length;
		
		let nextType: ConfigType;
		let availableTypes: ConfigType[];
		
		// Сначала показываем 2 буста, потом 2 обычных
		if (existingBoostCount < 2) {
			// Если бустов меньше 2, выбираем из бустов
			availableTypes = boostTypes;
		} else if (existingRegularCount < 2) {
			// Если бустов уже 2, переключаемся на обычные
			availableTypes = regularTypes;
        } else {
            // Если уже есть 2 буста и 2 обычных, используем реальную(ые) награду(ы) из покупки
            const gift = (realGifts[realGiftIndex] as LootboxRewardGift | undefined) || undefined;
            const realCard = gift 
                ? convertGiftToCardState(gift) 
                : convertGiftToCardState({ kind: 'drop', drop_type: 'gold', amount: 0 } as any);
            nextType = realCard.configType;
            
            // Создаем карточку с реальным количеством из ответа
            const newCard = createCardWithType(nextType, realCard.amount);
			
			// МОМЕНТАЛЬНО возвращаем карточку в центр БЕЗ анимации
			setCardTransition('none');
			setCardMoveLeft(false);
			setShowCardInfo(false);
			
            // Создаем карточку
			setCardState(newCard);
			
			// Добавляем карточку в массив собранных карточек
			setCollectedCards(prev => [...prev, newCard]);
            // Переходим к следующему реальному дропу, если он есть
            setRealGiftIndex(prev => Math.min(prev + 1, Math.max(0, realGifts.length - 1)));
			
			// Включаем transition обратно через небольшую задержку
			const enableTransitionTimer = window.setTimeout(() => {
				setCardTransition('transform 500ms ease-in');
			}, 50);
			allTimersRef.current.push(enableTransitionTimer);
			
			// Запускаем таймер для сдвига карточки влево после появления контента (3.5s)
			const moveLeftTimer = window.setTimeout(() => {
				setCardMoveLeft(true);
			}, 3500);
			allTimersRef.current.push(moveLeftTimer);
			
			// Показываем информацию о карточке после завершения сдвига влево (3.5s + 500ms анимации = 4s)
			const showInfoTimer = window.setTimeout(() => {
				setShowCardInfo(true);
			}, 4000);
			allTimersRef.current.push(showInfoTimer);
			return;
		}
		
		// Находим первый тип из доступных, которого еще нет в собранных карточках
		const missingType = availableTypes.find(type => !existingTypes.includes(type));
		
		if (missingType) {
			// Если есть еще не собранный тип - используем его
			nextType = missingType;
		} else {
			// Если все типы из текущей категории уже собраны, используем другую категорию
			const otherCategory = availableTypes === regularTypes ? boostTypes : regularTypes;
			const missingFromOther = otherCategory.find(type => !existingTypes.includes(type));
			
			if (missingFromOther) {
				nextType = missingFromOther;
            } else {
                // Если все типы уже собраны - используем реальную(ые) награды из покупки
                const gift = (realGifts[realGiftIndex] as LootboxRewardGift | undefined) || undefined;
                const realCard = gift 
                    ? convertGiftToCardState(gift) 
                    : convertGiftToCardState({ kind: 'drop', drop_type: 'gold', amount: 0 } as any);
                nextType = realCard.configType;
            }
		}
		
        // Создаем карточку с реальным количеством, если дошли до реального дропа
        let newCard: CardState;
        if (realGifts.length > 0 && (existingBoostCount >= 2 && existingRegularCount >= 2)) {
            const gift = (realGifts[realGiftIndex] as LootboxRewardGift | undefined) || undefined;
            const realCard = gift 
                ? convertGiftToCardState(gift) 
                : convertGiftToCardState({ kind: 'drop', drop_type: 'gold', amount: 0 } as any);
            newCard = createCardWithType(nextType, realCard.amount);
        } else {
            newCard = createCardWithType(nextType, amounts[nextType]);
        }
		
		// МОМЕНТАЛЬНО возвращаем карточку в центр БЕЗ анимации
		setCardTransition('none');
		setCardMoveLeft(false);
		setShowCardInfo(false);
		
		// Создаем карточку
		setCardState(newCard);
		
        // Добавляем карточку в массив собранных карточек
        setCollectedCards(prev => [...prev, newCard]);
        if (realGifts.length > 0 && (existingBoostCount >= 2 && existingRegularCount >= 2)) {
            setRealGiftIndex(prev => Math.min(prev + 1, Math.max(0, realGifts.length - 1)));
        }
		
		// Включаем transition обратно через небольшую задержку
		const enableTransitionTimer = window.setTimeout(() => {
			setCardTransition('transform 500ms ease-in');
		}, 50);
		allTimersRef.current.push(enableTransitionTimer);
		
		// Запускаем таймер для сдвига карточки влево после появления контента (3.5s)
		const moveLeftTimer = window.setTimeout(() => {
			setCardMoveLeft(true);
		}, 3500);
		allTimersRef.current.push(moveLeftTimer);
		
		// Показываем информацию о карточке после завершения сдвига влево (3.5s + 500ms анимации = 4s)
		const showInfoTimer = window.setTimeout(() => {
			setShowCardInfo(true);
		}, 4000);
		allTimersRef.current.push(showInfoTimer);
	};

// Синхронизация цифр бейджей с оставшимся количеством (не меняем моментально при клике)
useEffect(() => {
    // Передняя карточка показывает текущее N, задняя — N-1
    const front = Math.max(realGifts.length - realGiftIndex, 0);
    const back = Math.max(front - 1, 0);
    if (isTopBadgeOnTop) {
        setTopBadgeNumber(front);
        setBottomBadgeNumber(back);
    } else {
        setTopBadgeNumber(back);
        setBottomBadgeNumber(front);
    }
}, [realGiftIndex, realGifts.length, isTopBadgeOnTop]);

// Сбрасываем количество оставшихся дропов при новом результате
// no-op: считаем цифры из realGiftIndex

	// Функция для принудительного завершения всех анимаций
	const skipAllAnimations = () => {
		console.log('*** SKIP ALL ANIMATIONS ***');
		console.log('Таймеров для очистки:', allTimersRef.current.length);
		
		// Очищаем все таймеры
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
		// При skip: мгновенно показываем текущий реальный дроп в финальном виде
		const gift = (realGifts[realGiftIndex] as LootboxRewardGift | undefined) || undefined;
		if (gift) {
			const realCard = convertGiftToCardState(gift);
			const newCard = createCardWithType(realCard.configType, realCard.amount);
			setCardTransition('none');
			setShowCardInfo(false);
			setCardState(newCard);
			setCollectedCards(prev => [...prev, newCard]);
			// Шаг завершён мгновенно — теперь безопасно перейти к следующему дропу
			setRealGiftIndex(prev => prev + 1);
			// Показать финальное состояние шага, ожидать следующего клика
			setCardMoveLeft(true);
			setShowCardInfo(true);
			setIsAnimating(false);
			clickAnimationRef.current = false;
		}
		
		// При skip карточка сразу сдвинута влево и информация показана
		setCardMoveLeft(true);
		setShowCardInfo(true);
		
		// Устанавливаем финальные состояния сундука
		setChestScale(1.0);
		setChestRotation(0);
		setChestOffset(0);
		
		// При skip: меняем карточки местами МГНОВЕННО (как в обычной анимации)
		// Уменьшаем цифру на 2 у карточки, которая окажется снизу (ДО смены флага)
        // Числа на бейджах считаются глобально в useEffect по realGiftIndex, тут не трогаем
		
        // Вычисляем новое значение флага
        const newIsTopBadgeOnTop = !isTopBadgeOnTop;
        console.log('Меняем isTopBadgeOnTop:', isTopBadgeOnTop, '->', newIsTopBadgeOnTop);
        
        // Устанавливаем финальные z-index на основе НОВОГО значения флага
        if (newIsTopBadgeOnTop) {
			// topBadge теперь сверху
			console.log('topBadge сверху: topZ=5, bottomZ=4');
			setTopBadgeZIndex(5);
			setBottomBadgeZIndex(4);
		} else {
			// bottomBadge теперь сверху
			console.log('bottomBadge сверху: bottomZ=5, topZ=4');
			setBottomBadgeZIndex(5);
			setTopBadgeZIndex(4);
		}
		
        // Флаг isTopBadgeOnTop уже переключается в момент flip; здесь не трогаем
		
		// Завершаем анимации значков и сбрасываем шаг в 0
		setTopBadgeAnimate(false);
		setBottomBadgeAnimate(false);
		setAnimationStep(0);
		
		// Сбрасываем флаги чтобы можно было кликнуть снова
		setIsAnimating(false);
		clickAnimationRef.current = false;
		isShakingRef.current = false;
		setTriggerFade(true);
		
		console.log('*** SKIP ЗАВЕРШЕН ***');
	};

	// Функция для шагов 7-9 (повторяемая часть)
	const playFinalAnimation = () => {
		console.log('>>> PLAY FINAL ANIMATION <<<');
		console.log('isTopBadgeOnTop:', isTopBadgeOnTop);
		
		// Сбрасываем анимации
		setTopBadgeAnimate(false);
		setBottomBadgeAnimate(false);
		setAnimationStep(0);
		
		// Убеждаемся, что isAnimating = true (может быть уже установлен в handleChestClick)
		setIsAnimating(true);
		
		// 7. Уменьшается до 80%
		setChestTransition('transform 200ms ease-in-out');
		setChestScale(0.8);
		
		const t1 = window.setTimeout(() => {
			// 8. Задержка 0.2 сек
		}, 200);
		allTimersRef.current.push(t1);
		
		// 9. Увеличивается до 130% + запуск анимации карточки
		const t2 = window.setTimeout(() => {
			setChestScale(1.3);
			handleStartAnimation();
			
			// Запускаем анимацию для карточки, которая сейчас сверху (простое перемещение)
			if (isTopBadgeOnTop) {
				setTopBadgeAnimate(true);
			} else {
				setBottomBadgeAnimate(true);
			}
		}, 400); // 200 + 200 = 400
		allTimersRef.current.push(t2);
		
		// Возврат к 100% после увеличения
		const t3 = window.setTimeout(() => {
			setChestScale(1.0);
			// Разрешаем повторный клик
			clickAnimationRef.current = false;
		}, 600); // 400 + 200 = 600
		allTimersRef.current.push(t3);
		
		// Анимация для карточки снизу (вылет вправо)
		// Шаг 1: Выравнивается (rotate 0, top 5)
		const t4 = window.setTimeout(() => {
			setAnimationStep(1);
		}, 900); // 400 + 500 = 900
		allTimersRef.current.push(t4);
		
		// Шаг 2: Двигается вправо на 34px
		const t5 = window.setTimeout(() => {
			setAnimationStep(2);
		}, 1400); // 900 + 500 = 1400
		allTimersRef.current.push(t5);
		
		// Шаг 2.5: Пауза 100ms с изменением z-index
		const t6 = window.setTimeout(() => {
			// Меняем z-index: карточка снизу получает больший z-index
			if (isTopBadgeOnTop) {
				setBottomBadgeZIndex(5);
				setTopBadgeZIndex(4);
			} else {
				setTopBadgeZIndex(5);
				setBottomBadgeZIndex(4);
			}
		}, 1900); // 1400 + 500 = 1900
		allTimersRef.current.push(t6);
		
		// Шаг 3: Встает на место верхней карточки
		const t7 = window.setTimeout(() => {
			setAnimationStep(3);
		}, 2000); // 1900 + 100 = 2000
		allTimersRef.current.push(t7);
		
		// В конце анимации
		const t8 = window.setTimeout(() => {
			console.log('=== КОНЕЦ АНИМАЦИИ ===');
			// Уменьшаем цифру на 2 у карточки, которая оказалась снизу
            // Числа на бейджах считаются глобально в useEffect по realGiftIndex, тут не трогаем
			
            // Флаг isTopBadgeOnTop уже переключился на flip, не меняем повторно
			setIsAnimating(false);
			console.log('Установлен isAnimating = false');
			console.log('=== АНИМАЦИЯ ЗАВЕРШЕНА ===');
		}, 2500); // 2000 + 500 = 2500 (после завершения всей анимации)
		allTimersRef.current.push(t8);
	};

	// Функция для финальной анимации - поднятие сундука
	const handleFinalRise = () => {
		// Очищаем все таймеры, чтобы они не мешали финальной анимации
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
		// Скрываем карточки
		setHideBadges(true);
		setHideCards(true);
		
		// Поднимаем сундук
		setChestTopPosition(53);
		
		// Устанавливаем финальную стадию и сбрасываем флаги
		setIsFinalStage(true);
		setIsAnimating(false);
		clickAnimationRef.current = false;
		
		// Запускаем анимацию появления карточек после поднятия сундука (500ms - время transition)
		const showCardsTimer = window.setTimeout(() => {
			setShowFinalCards(true);
		}, 500);
		allTimersRef.current.push(showCardsTimer);
	};

	// Функция для сброса всех состояний перед закрытием
	const resetAllStates = () => {
		// Сбрасываем массив собранных карточек
		setCollectedCards([]);
		
		// Сбрасываем текущую карточку
		setCardState(null);
		
		// Сбрасываем состояния сундука
		setChestOffset(-250);
		setChestRotation(0);
		setChestScale(1);
		setChestTopPosition(270);
		
		// Сбрасываем цифры на карточках
        // На сброс выставляем цифры по количеству реальных наград (если есть)
        if (realGifts.length > 0) {
            setTopBadgeNumber(realGifts.length);
            setBottomBadgeNumber(realGifts.length);
        } else {
            setTopBadgeNumber(4);
            setBottomBadgeNumber(4);
        }
		setIsTopBadgeOnTop(true);
		setTopBadgeZIndex(4);
		setBottomBadgeZIndex(3);
		
		// Сбрасываем флаги
		setHideBadges(false);
		setHideCards(false);
		setIsFinalStage(false);
		setShowFinalCards(false);
		setCardMoveLeft(false);
		setCardTransition('transform 500ms ease-in');
		setShowCardInfo(false);
		setIsAnimating(false);
		setAnimationStep(0);
		setShowLightEffect(false);
		setTriggerFade(false);
		setShouldSkipCardAnimation(false);
		
		// Сбрасываем refs
		clickAnimationRef.current = false;
		isShakingRef.current = true;
		
		console.log('Все состояния сброшены');
	};

	// Обработчик клика по модалке
	const handleModalClick = () => {
		console.log('=== КЛИК ПО МОДАЛКЕ ===');
		console.log('isFinalStage:', isFinalStage);
		console.log('isAnimating:', isAnimating);
		console.log('clickAnimationRef.current:', clickAnimationRef.current);
		console.log('isShakingRef.current:', isShakingRef.current);
		console.log('isTopBadgeOnTop:', isTopBadgeOnTop);
		console.log('topBadgeNumber:', topBadgeNumber);
		console.log('bottomBadgeNumber:', bottomBadgeNumber);
		console.log('cardState:', cardState ? 'существует' : 'null');
		
		// Если финальная стадия - закрываем модалку
		if (isFinalStage) {
			console.log('-> Закрываем модалку');
			
			// Сбрасываем все состояния перед закрытием
			resetAllStates();
			
			// Закрываем модалку
			if (onClose) {
				onClose();
			}
			return;
		}
		
		// Если идет анимация - скипаем её
		if (isAnimating) {
			console.log('-> Скипаем анимацию');
			skipAllAnimations();
			return; // После skip НЕ запускаем новую анимацию в этом клике
		}
		
		// Определяем видимую цифру (та, что сверху)
		const visibleNumber = isTopBadgeOnTop ? topBadgeNumber : bottomBadgeNumber;
		console.log('Видимая цифра:', visibleNumber);
		
		// Если видимая цифра = 0, запускаем финальную анимацию
		if (visibleNumber === 0) {
			console.log('-> Запускаем финальную анимацию (поднятие сундука)');
			handleFinalRise();
			return;
		}
		
		// Если ещё не было клика - запускаем анимацию
		if (!clickAnimationRef.current) {
			console.log('-> Запускаем анимацию сундука');
			handleChestClick();
		} else {
			console.log('-> Клик игнорируется (clickAnimationRef.current = true)');
		}
	};

	// Обработчик клика на сундук
	const handleChestClick = () => {
		console.log('+++ HANDLE CHEST CLICK +++');
		if (clickAnimationRef.current) {
			console.log('Клик игнорируется в handleChestClick (clickAnimationRef.current = true)');
			return; // Предотвращаем повторные клики
		}
		
		clickAnimationRef.current = true;
		setIsAnimating(true); // Устанавливаем сразу, чтобы skip мог работать на любом этапе
		console.log('Установлен clickAnimationRef.current = true и isAnimating = true');
		
        // Если это первый клик (сундук еще качается)
        stepTokenRef.current = (stepTokenRef.current || 0) + 1;
        const myToken = stepTokenRef.current;
		if (isShakingRef.current) {
			isShakingRef.current = false;
			setTriggerFade(true);
			
			// Возвращаем rotation в 0 если нужно
			setChestRotation(0);
			setChestTransition('transform 100ms ease-in-out');
			
			// Последовательность анимаций
            const t1 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				// 1. Увеличиваться до 110%
				setChestTransition('transform 200ms ease-in-out');
				setChestScale(1.1);
			}, 100);
			allTimersRef.current.push(t1);
			
            const t2 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				// 2. Уменьшается до 90%
				setChestScale(0.9);
			}, 300);
			allTimersRef.current.push(t2);
			
            const t3 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				// 3. Увеличивается до 120%
				setChestScale(1.2);
			}, 500);
			allTimersRef.current.push(t3);
			
            const t4 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				// 4. Уменьшается до 100%
				setChestScale(1.0);
			}, 700);
			allTimersRef.current.push(t4);
			
			// 5. Покачивается из стороны в сторону (6 раз по 50мс = 300мс)
            const t5 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				setChestTransition('transform 50ms ease-in-out');
				setChestRotation(-15);
			}, 900);
			allTimersRef.current.push(t5);
			
            const t6 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				setChestRotation(0);
			}, 950);
			allTimersRef.current.push(t6);
			
            const t7 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				setChestRotation(15);
			}, 1000);
			allTimersRef.current.push(t7);
			
            const t8 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				setChestRotation(0);
			}, 1050);
			allTimersRef.current.push(t8);
			
            const t9 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				setChestRotation(-15);
			}, 1100);
			allTimersRef.current.push(t9);
			
            const t10 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				setChestRotation(0);
			}, 1150);
			allTimersRef.current.push(t10);
			
			// 6-9. Финальная часть анимации
            const t11 = window.setTimeout(() => {
                if (stepTokenRef.current !== myToken) return;
				playFinalAnimation();
			}, 1200);
			allTimersRef.current.push(t11);
		} else {
			// Если это повторный клик - играем только финальную часть
			playFinalAnimation();
		}
	};

	// Очистка состояния при монтировании компонента
	useEffect(() => {
		// Сбрасываем массив собранных карточек при каждом открытии
		setCollectedCards([]);
		setCardState(null);
		
		// Очищаем все старые таймеры если они есть
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
		console.log('ChestOpening: Состояние очищено при монтировании');
	}, []); // Пустой массив зависимостей = выполняется только при монтировании

	// Анимация появления сундука и покачивания
	useEffect(() => {
		// Явно устанавливаем флаг в true
		isShakingRef.current = true;
		let shakeTimers: number[] = [];
		
		// Функция для одного цикла покачивания
		const shakeChest = () => {
			if (!isShakingRef.current) return;
			
			// Очищаем предыдущие таймеры
			shakeTimers.forEach(t => clearTimeout(t));
			shakeTimers = [];
			
			// Устанавливаем transition для покачивания
			setChestTransition('transform 100ms ease-in-out');
			
			// 0 -> -15
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(-15);
			}, 50));
			
			// -15 -> 0
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 150));
			
			// 0 -> 15
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(15);
			}, 250));
			
			// 15 -> 0
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 350));
			
			// 0 -> -15
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(-15);
			}, 450));
			
			// -15 -> 0
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 550));
			
			// Планируем следующий цикл после паузы 0.5 сек
			shakeTimers.push(window.setTimeout(() => {
				if (isShakingRef.current) {
					shakeChest();
				}
			}, 1150)); // 600ms анимации + 500ms паузы
		};

		// Фаза 1: Падение с ускорением на место (0px)
		const timer1 = setTimeout(() => {
			setChestTransition('transform 400ms ease-in');
			setChestOffset(0);
		}, 100);

		// Запуск LightEffect когда сундук начинает качаться
		const timerLight = setTimeout(() => {
			setShowLightEffect(true);
		}, 850); // Когда начинается покачивание

		// Фаза 2: Подъем на 40px
		const timer2 = setTimeout(() => {
			setChestTransition('transform 150ms ease-in-out');
			setChestOffset(-40);
		}, 500); // 100 + 400 = 500

		// Фаза 3: Опускание на 40px (в изначальную позицию)
		const timer3 = setTimeout(() => {
			setChestOffset(0);
		}, 650); // 500 + 150 = 650

		// Начало покачивания после окончательного опускания
		const timer4 = setTimeout(() => {
			shakeChest();
		}, 850); // 650 + 150 + 50 = 850 (даем время на завершение transition)

		return () => {
			isShakingRef.current = false;
			shakeTimers.forEach(t => clearTimeout(t));
			clearTimeout(timer1);
			clearTimeout(timerLight);
			clearTimeout(timer2);
			clearTimeout(timer3);
			clearTimeout(timer4);
		};
	}, []);

	return (
		<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			width: '100%',
			height: '100%',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			zIndex: 9999,
			pointerEvents: 'none',
		}}>
			{/* Контейнер модалки */}
			<div 
				onClick={handleModalClick}
				style={{
					position: 'relative',
					width: 390,
					height: 658,
					background: colors.blue_dark_container,
					borderRadius: 12,
					zIndex: 10001,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					pointerEvents: 'auto',
					overflow: 'hidden',
					cursor: 'pointer',
				}}>
				<div style={{ position: 'relative', height: '100%', width: '100%' }}>
					{/* Карточка */}
					<div style={{ 
						position: 'absolute',
						left: '50%', 
						transform: cardMoveLeft ? 'translateX(-130px)' : 'translateX(-50%)',
						top: '310px',
						display: hideCards ? 'none' : 'flex', 
						justifyContent: 'center',
						transition: cardTransition,
						zIndex: 1
					}}>
					{cardState && (
						<AnimatedCard
							ref={animatedCardRef}
							key={cardState.key}
							configType={cardState.configType}
							finalColor={cardState.finalColor}
							amount={cardState.amount}
							startImmediatelySkipped={shouldSkipCardAnimation}
						/>
					)}
					</div>
					
					{/* Невидимый квадрат для скрытия карточки */}
					<div style={{
						position: 'absolute',
						left: '50%',
						top: '302px',
						width: '180px',
						height: '180px',
						transform: 'translateX(-50%)',
						background: colors.blue_dark_container,
						zIndex: 2,
						pointerEvents: 'none'
					}} />
					
					{/* Контейнер с информацией о карточке */}
					{showCardInfo && !hideCards && cardState && (
						<div style={{
							position: 'absolute',
							right: 65,
							top: 68,
							width: 130,
							height: 114,
							zIndex: 1,
							pointerEvents: 'none'
						}}>
							{/* Функция для получения названия типа карточки */}
							{(() => {
								const getCardTypeLabel = (): string => {
									switch (cardState.configType) {
										case 'coins': return 'gold';
										case 'attack': return 'attack';
										case 'defence': return 'defend';
										case 'talent points': return 'talent points';
										case 'xp points': return 'xp points';
										case 'fraction points': return 'fraction points';
										case 'stars': return 'stars';
										case 'attack boost': return 'attack boost';
										case 'defence boost': return 'defence boost';
										case 'gold production boost': return 'gold production boost';
										case 'xp production boost': return 'xp production boost';
										default: return '';
									}
								};

								const getYourValueLabel = (): string => {
									switch (cardState.configType) {
										case 'coins': return 'your gold:';
										case 'attack': return 'your attack:';
										case 'defence': return 'your defence:';
										case 'talent points': return 'your talent points:';
										case 'xp points': return 'your xp points:';
										case 'fraction points': return 'your fraction points:';
										case 'stars': return 'your stars:';
										case 'attack boost': return 'your attack boost:';
										case 'defence boost': return 'your defence boost:';
										case 'gold production boost': return 'your gold production boost:';
										case 'xp production boost': return 'your xp production boost:';
										default: return 'your value:';
									}
								};

								// Функция для получения иконки в зависимости от типа карточки
								const getCardIcon = (): string => {
									switch (cardState.configType) {
										case 'coins': return coinIcon;
										case 'attack': return attackIcon;
										case 'defence': return defenceIcon;
										case 'talent points': return skillsIcon;
										case 'xp points': return energyIcon;
										case 'fraction points': return gerbIcon;
										case 'stars': return starIcon;
										case 'attack boost': return attackIcon;
										case 'defence boost': return defenceIcon;
										case 'gold production boost': return coinIcon;
										case 'xp production boost': return energyIcon;
										default: return coinIcon;
									}
								};

								// Функция для получения названия для верхнего текста
								const getTopTextLabel = (): { main: string; boost?: string } => {
									switch (cardState.configType) {
										case 'coins': return { main: 'Gold' };
										case 'attack': return { main: 'Attack' };
										case 'defence': return { main: 'Defence' };
										case 'talent points': return { main: 'Talent points' };
										case 'xp points': return { main: 'XP points' };
										case 'fraction points': return { main: 'Fraction points' };
										case 'stars': return { main: 'Stars' };
										case 'attack boost': return { main: 'Attack', boost: 'boost' };
										case 'defence boost': return { main: 'Defence', boost: 'boost' };
										case 'gold production boost': return { main: 'Gold production', boost: 'boost' };
										case 'xp production boost': return { main: 'XP production', boost: 'boost' };
										default: return { main: '' };
									}
								};

								const typeLabel = `${cardState.amount} ${getCardTypeLabel()}`;
								const isBoost = cardState.configType.includes('boost');
								const topTextLabel = getTopTextLabel();
								const topTextTop = isBoost ? 0 : 0; // Для не-boost поднят на 8px (было 8)
								const middleTextTop = isBoost ? 52 : 36; // Для не-boost поднят на 8px (было 44)
								const bottomTextTop = isBoost ? 74 : 70; // Для не-boost опущен на 4px (было 66)
								const rectangleTop = isBoost ? (bottomTextTop + 12 + 6) : (bottomTextTop + 12 + 6 + 4); // Для не-boost опущен на 4px

								return (
									<>
										{/* Верхний текст - название типа, размер 24px, двуслойный белый */}
										<div style={{
											position: 'absolute',
											top: topTextTop,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 24,
											letterSpacing: '0px',
											color: 'transparent',
											WebkitTextStroke: `3px ${colors.black}`,
											textStroke: `3px ${colors.black}`,
											lineHeight: isBoost ? '24px' : 'normal',
										} as React.CSSProperties}>
											{topTextLabel.main}
											{isBoost && topTextLabel.boost && (
												<>
													<br />
													{topTextLabel.boost}
												</>
											)}
										</div>
										<div style={{
											position: 'absolute',
											top: topTextTop,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 24,
											letterSpacing: '0px',
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: 'none',
											lineHeight: isBoost ? '24px' : 'normal',
										} as React.CSSProperties}>
											{topTextLabel.main}
											{isBoost && topTextLabel.boost && (
												<>
													<br />
													{topTextLabel.boost}
												</>
											)}
										</div>
										
										{/* Первый синий текст - тип карточки, размер 14px, двуслойный синий */}
										<div style={{
											position: 'absolute',
											top: middleTextTop,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 14,
											letterSpacing: 0,
											color: 'transparent',
											WebkitTextStroke: `1.5px ${colors.blue_font}`,
											textStroke: `1.5px ${colors.blue_font}`,
											whiteSpace: 'nowrap' as const,
										} as React.CSSProperties}>
											{typeLabel}
										</div>
										<div style={{
											position: 'absolute',
											top: middleTextTop,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 14,
											letterSpacing: 0,
											color: colors.blue_font_outline,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: `0px 1px 0px ${colors.blue_font}`,
											whiteSpace: 'nowrap' as const,
										} as React.CSSProperties}>
											{typeLabel}
										</div>
										
										{/* Второй синий текст - "your value", размер 12px, двуслойный синий */}
										<div style={{
											position: 'absolute',
											top: bottomTextTop,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 12,
											letterSpacing: 0,
											color: 'transparent',
											WebkitTextStroke: `1.5px ${colors.blue_font}`,
											textStroke: `1.5px ${colors.blue_font}`,
											whiteSpace: 'nowrap' as const,
										} as React.CSSProperties}>
											{getYourValueLabel()}
										</div>
										<div style={{
											position: 'absolute',
											top: bottomTextTop,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 12,
											letterSpacing: 0,
											color: colors.blue_font_outline,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: `0px 1px 0px ${colors.blue_font}`,
											whiteSpace: 'nowrap' as const,
										} as React.CSSProperties}>
											{getYourValueLabel()}
										</div>
										
										{/* Прямоугольник под вторым синим текстом - стиль пустого прогрессбара */}
										<div style={{
											position: 'absolute',
											top: rectangleTop,
											left: 9,
											width: 123,
											height: 20,
											border: `1px solid ${colors.black}`,
											borderRadius: 10,
											overflow: 'hidden',
											zIndex: 1,
										}}>
											{/* Основной фон */}
											<div style={{
												position: 'absolute',
												top: 0,
												left: 0,
												width: '100%',
												height: '100%',
												background: colors.blue_panel,
												borderRadius: 10,
											}} />
											{/* Внутренняя тень - нижняя половина */}
											<div style={{
												position: 'absolute',
												top: '50%',
												left: 2,
												width: 'calc(100% - 4px)',
												height: '50%',
												background: colors.blue_panel_shadow,
												borderRadius: '4px 4px 0 0',
											}} />
										</div>
										{/* Картинка - такая же как на карточке (вне прямоугольника, чтобы не обрезалась) */}
										<img 
											src={getCardIcon()} 
											alt="card icon" 
											style={{ 
												position: 'absolute',
												width: '22px', 
												height: '22px',
												top: rectangleTop - 1,
												left: 0,
												zIndex: 2,
												objectFit: 'contain',
												transform: (cardState.configType === 'attack' || cardState.configType === 'attack boost') ? 'scaleX(-1)' : (cardState.configType === 'coins' || cardState.configType === 'gold production boost') ? 'scaleX(-1)' : 'none',
											}} 
										/>
									</>
								);
							})()}
						</div>
					)}
					
					{/* Сундук */}
					<div 
						style={{ 
							position: 'absolute', 
							left: '50%', 
							top: `${chestTopPosition}px`,
							width: '180px', 
							height: '180px',
							transform: `translateX(-50%) translateY(${chestOffset}px)`,
							transition: `${chestTransition}, top 500ms ease-out`,
							cursor: 'pointer',
							zIndex: 3
						}}
						onClick={handleChestClick}
					>
						{showLightEffect && (
							<LightEffect
								size={250}
								top={-35}
								left={-35}
								animate={true}
								triggerFade={triggerFade}
							/>
						)}
						<div style={{
							width: '100%',
							height: '100%',
							transform: `rotate(${chestRotation}deg) scale(${chestScale})`,
							transition: chestTransition,
							position: 'relative',
						}}>
						<img 
							src={getChestImage(actualPurchaseResult.code)} 
							alt="Chest" 
								style={{ width: '100%', height: '100%', position: 'relative', zIndex: 1 }}
							/>
							{/* bottomBadge */}
							{!hideBadges && (
							<div style={{
								position: 'absolute',
								// Когда bottomBadge сверху (not isTopBadgeOnTop) - она на позиции (5, -7)
								// Когда bottomBadge снизу (isTopBadgeOnTop) - она анимируется через animationStep
								top: !isTopBadgeOnTop ? 5 : (animationStep === 0 ? 6 : 5),
								right: !isTopBadgeOnTop ? -7 : 
								       (animationStep === 0 ? -2.5 : 
								        animationStep === 1 ? -2.5 : 
								        animationStep === 2 ? -36.5 : -7),
								width: 28,
								height: 36,
								backgroundColor: colors.red,
								border: `1px solid ${colors.black}`,
								boxShadow: `inset 0 0 1px 1px rgba(255, 255, 255, 0.25)`,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								borderRadius: 6,
								zIndex: bottomBadgeZIndex,
								// Если bottomBadge снизу и НЕ анимируется - rotate(-15deg)
								// Если bottomBadge сверху и анимируется - простое перемещение
								transform: bottomBadgeAnimate ? 'translate(-4.5px, 1px) rotate(-15deg)' : 
								          (isTopBadgeOnTop && animationStep === 0 ? 'rotate(-15deg)' : 'rotate(0deg)'),
								transition: (bottomBadgeAnimate || animationStep > 0) ? 'all 500ms ease-out' : 'none',
							}}>
								<div style={{
									...BoldTitle(),
									fontSize: 16,
									color: colors.white,
									WebkitTextStroke: `0.5px ${colors.black}`,
									textStroke: `0.5px ${colors.black}`,
									lineHeight: 1,
								} as React.CSSProperties}>
									{bottomBadgeNumber}
								</div>
							</div>
							)}
							
							{/* topBadge */}
							{!hideBadges && (
							<div style={{
								position: 'absolute',
								// Когда topBadge сверху (isTopBadgeOnTop) - она на позиции (5, -7)
								// Когда topBadge снизу (!isTopBadgeOnTop) - она анимируется через animationStep
								top: isTopBadgeOnTop ? 5 : (animationStep === 0 ? 6 : 5),
								right: isTopBadgeOnTop ? -7 : 
								       (animationStep === 0 ? -2.5 : 
								        animationStep === 1 ? -2.5 : 
								        animationStep === 2 ? -36.5 : -7),
								width: 28,
								height: 36,
								backgroundColor: colors.red,
								border: `1px solid ${colors.black}`,
								boxShadow: `inset 0 0 1px 1px rgba(255, 255, 255, 0.25)`,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								borderRadius: 6,
								zIndex: topBadgeZIndex,
								// Если topBadge снизу и НЕ анимируется - rotate(-15deg)
								// Если topBadge сверху и анимируется - простое перемещение
								transform: topBadgeAnimate ? 'translate(-4.5px, 1px) rotate(-15deg)' : 
								          (!isTopBadgeOnTop && animationStep === 0 ? 'rotate(-15deg)' : 'rotate(0deg)'),
								transition: (topBadgeAnimate || animationStep > 0) ? 'all 500ms ease-out' : 'none',
							}}>
								<div style={{
									...BoldTitle(),
									fontSize: 16,
									color: colors.white,
									WebkitTextStroke: `0.5px ${colors.black}`,
									textStroke: `0.5px ${colors.black}`,
									lineHeight: 1,
								} as React.CSSProperties}>
									{topBadgeNumber}
								</div>
							</div>
							)}
						</div>
					</div>
					
					{/* Контейнер для отображения всех собранных карточек после поднятия сундука */}
					{isFinalStage && (
						<div style={{
							position: 'absolute',
							top: 257,
							left: '50%',
							transform: `translateX(-50%) scale(${showFinalCards ? 1 : 0})`,
							width: 354,
							height: 272,
							display: 'flex',
							flexWrap: 'wrap',
							gap: 10,
							justifyContent: 'center',
							alignItems: 'flex-start',
							transition: 'transform 400ms ease-out',
							// border: '1px solid red', // Для отладки
							zIndex: 10,
						}}>
							{collectedCards.map((card) => (
								<div key={card.key} style={{
									width: '110px',
									height: '130px',
								}}>
									<AnimatedCard
										configType={card.configType}
										finalColor={card.finalColor}
										amount={card.amount}
										startImmediatelySkipped={true}
										disableVerticalOffset={true}
									/>
								</div>
							))}
						</div>
					)}
					
					{/* Текст "Tap on the screen to continue" */}
					{isFinalStage && (
						<>
							<style>
								{`
								@keyframes textPulse {
									0%, 100% {
										transform: translateX(-50%) scale(1);
									}
									50% {
										transform: translateX(-50%) scale(1.1);
									}
								}
								`}
							</style>
							<div style={{
								position: 'absolute',
								top: 561,
								left: '50%',
								transform: `translateX(-50%) scale(${showFinalCards ? 1 : 0})`,
								transition: showFinalCards ? 'none' : 'transform 400ms ease-out',
								animation: showFinalCards ? 'textPulse 2s ease-in-out infinite' : 'none',
								zIndex: 10,
								...BoldTitle(),
								fontSize: 20,
								color: colors.white,
								textAlign: 'center',
								whiteSpace: 'nowrap',
							} as React.CSSProperties}>
								Tap on the screen to continue
							</div>
						</>
					)}
				</div>
			</div>
		</div>
	);
}

