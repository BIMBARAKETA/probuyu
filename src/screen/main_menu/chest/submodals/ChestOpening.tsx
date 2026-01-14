import type { ReactElement } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import '../../../../core/fonts';
import { colors } from '../../../../core/app_colors';
import { BoldTitle } from '../../../../core/text_styles';
import AnimatedCard, { type AnimatedCardRef } from '../../../../shared/widgets/AnimatedCard';
import LightEffect from '../../../../shared/widgets/LightEffect';
import BundleCards, { type BundleCardState } from './BundleCards';
import basicChestImage from '../../../../assets/chests/basic_chest.png';
import warChestImage from '../../../../assets/chests/war_chest.png';
import eliteChestIcon from '../../../../assets/chests/elite_chest.png';
import type { PurchaseLootboxResponse, LootboxRewardGift, UserProfile } from '../../../../api/game';
import { fetchUserProfile } from '../../../../api/game';
import { UserProfileHeader, currencyIcons } from '../../../../shared/widgets';
import background from '../../../../assets/main_menu/menu_background.png';
import coinIcon from '../../../../assets/common/coin.png';
import defenceIcon from '../../../../assets/common/defend.png';
import attackIcon from '../../../../assets/common/attack.png';
import skillsIcon from '../../../../assets/chests/book.svg';
import energyIcon from '../../../../assets/common/lightning.png';
import gerbIcon from '../../../../assets/tile-info/gerb_with_flag.png';
import starIcon from '../../../../assets/common/star.png';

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
	isBundleLevel1?: boolean; // Флаг, что это bundle карточка 1 уровня (попадается в сундуке)
	isBundleLevel2?: boolean; // Флаг, что это bundle карточка 2 уровня (попадается в bundle карточке 1 уровня)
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

// Функция для конвертации CardState в BundleCardState
function convertCardStateToBundleCardState(card: CardState): BundleCardState {
	return {
		configType: card.configType,
		finalColor: card.finalColor,
		amount: card.amount,
		key: card.key,
		isBundleLevel1: card.isBundleLevel1,
		isBundleLevel2: card.isBundleLevel2,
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
    
    // Состояние для профиля пользователя
    const [profile, setProfile] = useState<UserProfile | null>(null);
    
    // Загрузка профиля при монтировании
    useEffect(() => {
        const controller = new AbortController();
        
        const loadData = async () => {
            try {
                const userProfile = await fetchUserProfile(controller.signal);
                setProfile(userProfile);
            } catch (error) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    console.error('❌ ChestOpening: Failed to load profile', error);
                }
            }
        };
        
        loadData();
        
        return () => {
            controller.abort();
        };
    }, []);
    // ЛОГИКА: Bundle добавляется только для элитного сундука
    // ВАЖНО: Индексы идут в обратном порядке! realGiftIndex начинается с length и уменьшается
    // Первая отображаемая карточка = последний элемент массива (индекс length - 1)
    const realGifts = React.useMemo(() => {
        const arr = actualPurchaseResult?.dropped_rewards && actualPurchaseResult.dropped_rewards.length > 0
            ? actualPurchaseResult.dropped_rewards
            : (actualPurchaseResult?.selected_gift ? [actualPurchaseResult.selected_gift] : []);
        
        // Для всех сундуков: если есть bundle, перемещаем его в конец (чтобы отображался первым)
        const bundleIndex = arr.findIndex(gift => (gift as any).kind === 'bundle');
        
        if (bundleIndex !== -1 && bundleIndex !== arr.length - 1) {
            // Если bundle есть, но не в конце - перемещаем его в конец
            const bundle = arr[bundleIndex];
            const newArr = [...arr];
            newArr.splice(bundleIndex, 1);
            newArr.push(bundle);
            return newArr;
        }
        
        // Возвращаем массив как есть (bundle либо нет, либо уже в конце)
        return arr;
    }, [actualPurchaseResult]);
    const [realGiftIndex, setRealGiftIndex] = useState(0);
    
    // Инициализируем realGiftIndex значением realGifts.length при загрузке
    React.useEffect(() => {
        if (realGifts.length > 0) {
            setRealGiftIndex(realGifts.length);
        }
    }, [realGifts.length]);

    const getChestImage = (code?: string): string => {
        if (!code) return basicChestImage;
        const lc = code.toLowerCase();
        if (lc.includes('war')) return warChestImage;
        if (lc.includes('elite')) return eliteChestIcon as unknown as string;
        return basicChestImage;
    };
	const [cardState, setCardState] = useState<CardState | null>(null);
	const [collectedCards, setCollectedCards] = useState<CardState[]>([]); // Массив всех собранных карточек (только реальные карточки)
	const [chestOffset, setChestOffset] = useState(-250); // Начинаем выше на 250px
	const [chestRotation, setChestRotation] = useState(0);
	const [chestScale, setChestScale] = useState(1);
	const [chestTransition, setChestTransition] = useState('none');
	const [showLightEffect, setShowLightEffect] = useState(false);
	const [triggerFade, setTriggerFade] = useState(false);
	const [animationStep, setAnimationStep] = useState(0); // 0 - начало, 1 - выравнивание, 2 - вправо, 3 - финал
	const [badgeTransitionDisabled, setBadgeTransitionDisabled] = useState(false); // Флаг для отключения transition при скипе
	// Инициализируем z-index на основе начального состояния: если isTopBadgeOnTop = true, то topBadge имеет z-index 5
	const [topBadgeZIndex, setTopBadgeZIndex] = useState(5);
	const [bottomBadgeZIndex, setBottomBadgeZIndex] = useState(4);
const [topBadgeNumber, setTopBadgeNumber] = useState<number>(Math.max(realGifts.length, 0));
const [bottomBadgeNumber, setBottomBadgeNumber] = useState<number>(Math.max(realGifts.length - 1, 0));
	const [isTopBadgeOnTop, setIsTopBadgeOnTop] = useState(true); // true если topBadge имеет больший z-index
	const [skipFinalIsTopBadgeOnTop, setSkipFinalIsTopBadgeOnTop] = useState<boolean | null>(null); // Финальное значение isTopBadgeOnTop при скипе (null = не скип)
	const [isAnimating, setIsAnimating] = useState(false); // Флаг для отслеживания анимации
	const [shouldSkipCardAnimation, setShouldSkipCardAnimation] = useState(false); // Флаг для создания карточки сразу в финальном состоянии
	const [skipClickBlocked, setSkipClickBlocked] = useState(false); // Блокировка клика после скипа анимации
	const [skipCardNeedsFinalState, setSkipCardNeedsFinalState] = useState(false); // Флаг для установки финального состояния карточки после скипа
	const [hideBadges, setHideBadges] = useState(false); // Скрыть карточки с цифрами
	const [hideCards, setHideCards] = useState(false); // Скрыть карточки с контентом
	const [chestTopPosition, setChestTopPosition] = useState(270); // Позиция сундука по вертикали (начальная 270)
	const [isFinalStage, setIsFinalStage] = useState(false); // Финальная стадия - сундук поднят, следующий клик закрывает
	const [showFinalCards, setShowFinalCards] = useState(false); // Показывать финальные карточки с анимацией
	const [finalCardsOpacity, setFinalCardsOpacity] = useState(0); // Opacity для финальных карточек (для плавного появления)
	const [cardMoveLeft, setCardMoveLeft] = useState(false); // Флаг для сдвига карточки влево после появления контента
	const [cardTransition, setCardTransition] = useState('transform 500ms ease-in'); // Transition для карточки
	const [showCardInfo, setShowCardInfo] = useState(false); // Показывать информацию о карточке справа
	const [whiteTextHeight, setWhiteTextHeight] = useState(24); // Реальная высота белого текста с учетом переносов
	const [middleTextHeight, setMiddleTextHeight] = useState(14); // Реальная высота первого синего текста с учетом переносов
	const [bottomTextHeight, setBottomTextHeight] = useState(12); // Реальная высота второго синего текста с учетом переносов
	const whiteTextRef = useRef<HTMLDivElement>(null); // Ref для измерения высоты белого текста
	const middleTextRef = useRef<HTMLDivElement>(null); // Ref для измерения высоты первого синего текста
	const bottomTextRef = useRef<HTMLDivElement>(null); // Ref для измерения высоты второго синего текста
	const isShakingRef = useRef(true);
	const clickAnimationRef = useRef(false);
const allTimersRef = useRef<number[]>([]); // Храним все таймеры для очистки
const stepTokenRef = useRef<number>(0); // Токен шага для защиты от быстрых кликов
const initialIsTopBadgeOnTopRef = useRef<boolean>(true); // Сохраняем начальное состояние isTopBadgeOnTop
	const animatedCardRef = useRef<AnimatedCardRef>(null); // Ref для AnimatedCard
	// Состояния для bundle анимации
	const [isBundleCard, setIsBundleCard] = useState(false); // Флаг, что текущая карточка - bundle
	const [bundleCards, setBundleCards] = useState<CardState[]>([]); // Массив из 4 карточек для bundle
	const [bundleLevel2Cards, setBundleLevel2Cards] = useState<CardState[]>([]); // Массив из 4 карточек для bundle карточки 2 уровня
	const moveBundleLevel2CardRef = useRef<(() => void) | null>(null); // Ref для функции перемещения bundle карточки 2 уровня
	const hasBundleLevel2CardNotMovedRef = useRef<(() => boolean) | null>(null); // Ref для функции проверки, есть ли bundle карточка 2 уровня и не перемещена ли она
	const bundleLevel2CardMovedRef = useRef(false); // Флаг, что bundle карточка 2 уровня была перемещена
	const skipBundleAnimationRef = useRef<(() => void) | null>(null); // Ref для функции скипа bundle анимации
	const isBundleLevel2AnimatingRef = useRef<(() => boolean) | null>(null); // Ref для функции проверки, идет ли анимация bundle 2 уровня
	const bundleCardsClearedRef = useRef(false); // Флаг, что bundle карточки были очищены (для синхронной проверки)
	const shouldStartAnimationAfterBundleClearRef = useRef(false); // Флаг, что нужно запустить анимацию после очистки bundle карточек

	// Вспомогательная функция для установки z-index карточек
	// ВАЖНО: Карточка с наклоном (rotate(-15deg)) должна иметь МЕНЬШИЙ z-index
	// Карточка без наклона (rotate(0deg)) должна иметь БОЛЬШИЙ z-index
	const setBadgeZIndices = (topBadgeOnTop: boolean) => {
		if (topBadgeOnTop) {
			// topBadge сверху (без наклона) - больший z-index
			// bottomBadge снизу (с наклоном) - меньший z-index
			setTopBadgeZIndex(5);
			setBottomBadgeZIndex(4);
		} else {
			// bottomBadge сверху (без наклона) - больший z-index
			// topBadge снизу (с наклоном) - меньший z-index
			setBottomBadgeZIndex(5);
			setTopBadgeZIndex(4);
		}
	};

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


	const handleStartAnimation = () => {
		// Если сервер прислал реальные дропы — показываем ИХ и только их
		if (realGifts.length > 0) {
			// Если realGiftIndex = 0, следующий клик вызывает финальную анимацию
			if (realGiftIndex === 0) {
				handleFinalRise();
				return;
			}

		// Используем индекс realGiftIndex - 1 для получения текущей карточки
		const currentIndex = realGiftIndex - 1;
		const gift = realGifts[currentIndex] as LootboxRewardGift;
		const realCard = convertGiftToCardState(gift);
		const newCard = createCardWithType(realCard.configType, realCard.amount);

		// Проверяем, является ли карточка bundle
		const isBundle = (gift as any).kind === 'bundle';
		
		// Очищаем bundle состояния перед открытием новой карточки (как у обычных карточек)
		// Это работает и для перехода от bundle к обычной, и от bundle к bundle
		// Проверяем isBundleCard, так как bundleCards может быть уже очищен в handleModalClick
		if (isBundleCard || bundleCards.length > 0) {
			setIsBundleCard(false);
			setBundleCards([]);
			setBundleLevel2Cards([]);
			setShowCardInfo(false);
			// НЕ устанавливаем cardState в null здесь - он будет установлен ниже при создании новой карточки
		}
		
		setIsBundleCard(isBundle);

		setCardTransition('none');
		setCardMoveLeft(false);
		setShowCardInfo(false);
		setShouldSkipCardAnimation(false); // Убеждаемся, что карточка будет анимироваться
		setHideCards(false); // Показываем карточки для новой анимации
		setCardState(newCard);
		// Карточки добавляются в collectedCards только при клике, который запускает анимацию (в handleChestClick)

		// Если это bundle карточка 1 уровня, создаем 4 дополнительные карточки
		if (isBundle) {
			const baseTime = Date.now();
			
			// Читаем items из gift (если есть) или используем хардкод как fallback
			const bundleItems = gift.items && gift.items.length > 0 ? gift.items : null;
			
			if (bundleItems) {
				// НОВАЯ ЛОГИКА: используем items с сервера
				console.log('📦 Создаем bundle карточки из gift.items:', bundleItems);
				
				// Ищем вложенный bundle (это будет bundle 2 уровня)
				const bundleLevel2Index = bundleItems.findIndex(item => item.kind === 'bundle');
				
				// Создаем карточки из items
				const cards: CardState[] = bundleItems.map((item, index) => {
					if (item.kind === 'bundle') {
						// Это bundle 2 уровня - показываем пустую карточку с "?"
						return { ...createCardWithType('coins', ''), isBundleLevel2: true, key: baseTime + index + 1 };
					} else {
						// Обычная награда - конвертируем в карточку
						const itemCard = convertGiftToCardState(item);
						return { ...createCardWithType(itemCard.configType, itemCard.amount), key: baseTime + index + 1 };
					}
				});
				
				// Дополняем до 4 карточек, если items меньше 4
				while (cards.length < 4) {
					cards.push({ ...createCardWithType('coins', '+50'), key: baseTime + cards.length + 1 });
				}
				
				setBundleCards(cards.slice(0, 4)); // Берем только первые 4
				
				// Если есть bundle 2 уровня, читаем его items
				if (bundleLevel2Index !== -1 && bundleItems[bundleLevel2Index].kind === 'bundle') {
					const bundle2Items = bundleItems[bundleLevel2Index].items;
					if (bundle2Items && bundle2Items.length > 0) {
						console.log('🎁 Создаем bundle 2 уровня из gift.items:', bundle2Items);
						const bundleLevel2BaseTime = Date.now() + 10000;
						const bundle2Cards: CardState[] = bundle2Items.map((item, index) => {
							const itemCard = convertGiftToCardState(item);
							return { ...createCardWithType(itemCard.configType, itemCard.amount), key: bundleLevel2BaseTime + index + 1 };
						});
						
						// Дополняем до 4 карточек
						while (bundle2Cards.length < 4) {
							bundle2Cards.push({ ...createCardWithType('coins', '+100'), key: bundleLevel2BaseTime + bundle2Cards.length + 1 });
						}
						
						setBundleLevel2Cards(bundle2Cards.slice(0, 4));
					} else {
						// Fallback: если bundle 2 без items
						console.warn('⚠️ Bundle 2 уровня не содержит items, используем хардкод');
						setBundleLevel2Cards([
							{ ...createCardWithType('coins', '+200'), key: baseTime + 10001 },
							{ ...createCardWithType('attack', '+100'), key: baseTime + 10002 },
							{ ...createCardWithType('defence', '+100'), key: baseTime + 10003 },
							{ ...createCardWithType('stars', '+50'), key: baseTime + 10004 },
						]);
					}
				}
			} else {
				// СТАРАЯ ЛОГИКА: хардкод (fallback для обратной совместимости)
				console.warn('⚠️ Bundle не содержит items, используем хардкод');
				const bundleLevel2Index: number = 0;
				const bundleBoostIndex: number = bundleLevel2Index === 0 ? 1 : 0;
				const bundleCard1 = bundleLevel2Index === 0 
					? { ...createCardWithType('coins', ''), isBundleLevel2: true, key: baseTime + 1 }
					: bundleBoostIndex === 0
						? { ...createCardWithType('attack boost', '15%'), key: baseTime + 1 }
						: { ...createCardWithType('coins', '+100'), key: baseTime + 1 };
				const bundleCard2 = bundleLevel2Index === 1 
					? { ...createCardWithType('attack', ''), isBundleLevel2: true, key: baseTime + 2 }
					: bundleBoostIndex === 1
						? { ...createCardWithType('attack boost', '15%'), key: baseTime + 2 }
						: { ...createCardWithType('attack', '+50'), key: baseTime + 2 };
				const bundleCard3 = bundleLevel2Index === 2 
					? { ...createCardWithType('defence', ''), isBundleLevel2: true, key: baseTime + 3 }
					: bundleBoostIndex === 2
						? { ...createCardWithType('defence boost', '10%'), key: baseTime + 3 }
						: { ...createCardWithType('defence', '+50'), key: baseTime + 3 };
				const bundleCard4 = bundleLevel2Index === 3 
					? { ...createCardWithType('stars', ''), isBundleLevel2: true, key: baseTime + 4 }
					: bundleBoostIndex === 3
						? { ...createCardWithType('gold production boost', '10%'), key: baseTime + 4 }
						: { ...createCardWithType('stars', '+25'), key: baseTime + 4 };
				setBundleCards([bundleCard1, bundleCard2, bundleCard3, bundleCard4]);
				
				// Хардкод для bundle 2 уровня
				const bundleLevel2BaseTime = Date.now() + 10000;
				setBundleLevel2Cards([
					{ ...createCardWithType('coins', '+200'), key: bundleLevel2BaseTime + 1 },
					{ ...createCardWithType('attack', '+100'), key: bundleLevel2BaseTime + 2 },
					{ ...createCardWithType('defence', '+100'), key: bundleLevel2BaseTime + 3 },
					{ ...createCardWithType('stars', '+50'), key: bundleLevel2BaseTime + 4 },
				]);
			}
			
			// Добавляем содержимое bundle карточек в collectedCards
			// Получаем текущие bundle карточки (они уже установлены выше)
			// Используем setTimeout чтобы дождаться обновления состояния
			setTimeout(() => {
				const currentBundleCards = bundleCards.length > 0 ? bundleCards : [];
				const currentBundleLevel2Cards = bundleLevel2Cards.length > 0 ? bundleLevel2Cards : [];
				
				// Добавляем bundle карточки 1 уровня (кроме bundle 2 уровня)
				const bundleCardsToAdd = currentBundleCards.filter(card => !card.isBundleLevel2);
				if (bundleCardsToAdd.length > 0) {
					const bundleCardsExist = bundleCardsToAdd.every(card => 
						collectedCards.some(collected => 
							collected.configType === card.configType && collected.amount === card.amount
						)
					);
					if (!bundleCardsExist) {
						setCollectedCards(prev => [...prev, ...bundleCardsToAdd]);
						console.log('-> Добавлены bundle карточки 1 уровня в финальный список:', bundleCardsToAdd.map(card => ({ configType: card.configType, amount: card.amount })));
					}
				}
				
				// Добавляем bundle карточки 2 уровня
				if (currentBundleLevel2Cards.length > 0) {
					const bundleLevel2CardsExist = currentBundleLevel2Cards.every(card => 
						collectedCards.some(collected => 
							collected.configType === card.configType && collected.amount === card.amount
						)
					);
					if (!bundleLevel2CardsExist) {
						setCollectedCards(prev => [...prev, ...currentBundleLevel2Cards]);
						console.log('-> Добавлены bundle карточки 2 уровня в финальный список:', currentBundleLevel2Cards.map(card => ({ configType: card.configType, amount: card.amount })));
					}
				}
			}, 0)
		}

            const enableTransitionTimer = window.setTimeout(() => {
                setCardTransition('transform 500ms ease-in');
            }, 50);
			allTimersRef.current.push(enableTransitionTimer);

			// Логика анимации bundle карточек теперь в компоненте BundleCards

            // НЕ меняем isTopBadgeOnTop здесь - это должно происходить только в конце анимации (в playFinalAnimation)
            // z-index меняются только во второй фазе анимации (в playFinalAnimation, таймер t6)

            // Для bundle карточек не делаем движение влево
            if (!isBundle) {
                const moveLeftTimer = window.setTimeout(() => {
                    setCardMoveLeft(true);
                }, 3500);
                allTimersRef.current.push(moveLeftTimer);
            }

            const showInfoTimer = window.setTimeout(() => {
                setShowCardInfo(true);
                // Для bundle карточек НЕ уменьшаем индекс здесь - это будет сделано только после завершения bundle 2 уровня
                // Для обычных карточек уменьшаем индекс для следующей карточки
                if (!isBundle) {
                    setRealGiftIndex(prev => Math.max(prev - 1, 0));
                }
            }, 4000);
			allTimersRef.current.push(showInfoTimer);
			return;
		}
		// Используем реальные карточки из ответа сервера
		// Используем индекс realGiftIndex - 1 для получения текущей карточки
		const currentIndex = realGiftIndex - 1;
		const gift = (realGifts[currentIndex] as LootboxRewardGift | undefined) || undefined;
		const realCard = gift 
			? convertGiftToCardState(gift) 
			: convertGiftToCardState({ kind: 'drop', drop_type: 'gold', amount: 0 } as any);
		const nextType = realCard.configType;
		
		// Создаем карточку с реальным количеством из ответа
		const newCard = createCardWithType(nextType, realCard.amount);
		
		// МОМЕНТАЛЬНО возвращаем карточку в центр БЕЗ анимации
		setCardTransition('none');
		setCardMoveLeft(false);
		setShowCardInfo(false);
		setShouldSkipCardAnimation(false); // Убеждаемся, что карточка будет анимироваться
		
		// Создаем карточку
		setCardState(newCard);
		
		// Карточки добавляются в collectedCards только при клике, который запускает анимацию (в handleChestClick)
		// Уменьшаем индекс для следующей карточки
		setRealGiftIndex(prev => Math.max(prev - 1, 0));
		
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

// Синхронизация цифр бейджей с оставшимся количеством
// Цифры меняются ТОЛЬКО при изменении realGiftIndex, а не при смене z-index
// Используем useRef для хранения актуальных z-index без триггера useEffect
const topBadgeZIndexRef = useRef(topBadgeZIndex);
const bottomBadgeZIndexRef = useRef(bottomBadgeZIndex);

// Обновляем refs при изменении z-index
useEffect(() => {
    topBadgeZIndexRef.current = topBadgeZIndex;
    bottomBadgeZIndexRef.current = bottomBadgeZIndex;
}, [topBadgeZIndex, bottomBadgeZIndex]);

// Обновляем цифры только при изменении realGiftIndex
useEffect(() => {
    // Передняя карточка показывает realGiftIndex, задняя — realGiftIndex - 1
    const front = Math.max(realGiftIndex, 0);
    const back = Math.max(front - 1, 0);
    
    // Определяем, какая карточка сверху на основе актуальных z-index из ref
    // Карточка с большим z-index получает front, с меньшим - back
    if (topBadgeZIndexRef.current > bottomBadgeZIndexRef.current) {
        setTopBadgeNumber(front);
        setBottomBadgeNumber(back);
    } else {
        setTopBadgeNumber(back);
        setBottomBadgeNumber(front);
    }
}, [realGiftIndex, realGifts.length]); // Цифры обновляются только при изменении realGiftIndex

// Сбрасываем количество оставшихся дропов при новом результате
// no-op: считаем цифры из realGiftIndex

	const skipAllAnimations = () => {
		
		// Проверяем, является ли текущий gift bundle карточкой
		const currentIndex = realGiftIndex - 1;
		const currentGift = (realGifts[currentIndex] as LootboxRewardGift | undefined);
		const isCurrentGiftBundle = currentGift && (currentGift as any).kind === 'bundle';
		
		// Если текущий gift - bundle, но карточки еще не созданы, создаем их
		if (isCurrentGiftBundle && bundleCards.length !== 4 && currentGift) {
			setIsBundleCard(true);
			
			// Создаем bundle карточки (та же логика, что и в handleStartAnimation)
			const baseTime = Date.now();
			const bundleItems = currentGift.items && currentGift.items.length > 0 ? currentGift.items : null;
			
			if (bundleItems) {
				// Используем items с сервера
				console.log('📦 [Skip] Создаем bundle карточки из gift.items:', bundleItems);
				
				const bundleLevel2Index = bundleItems.findIndex(item => item.kind === 'bundle');
				
				const cards: CardState[] = bundleItems.map((item, index) => {
					if (item.kind === 'bundle') {
						return { ...createCardWithType('coins', ''), isBundleLevel2: true, key: baseTime + index + 1 };
					} else {
						const itemCard = convertGiftToCardState(item);
						return { ...createCardWithType(itemCard.configType, itemCard.amount), key: baseTime + index + 1 };
					}
				});
				
				while (cards.length < 4) {
					cards.push({ ...createCardWithType('coins', '+50'), key: baseTime + cards.length + 1 });
				}
				
				setBundleCards(cards.slice(0, 4));
				
				// Bundle 2 уровня
				if (bundleLevel2Index !== -1 && bundleItems[bundleLevel2Index].kind === 'bundle') {
					const bundle2Items = bundleItems[bundleLevel2Index].items;
					if (bundle2Items && bundle2Items.length > 0) {
						const bundleLevel2BaseTime = Date.now() + 10000;
						const bundle2Cards: CardState[] = bundle2Items.map((item, index) => {
							const itemCard = convertGiftToCardState(item);
							return { ...createCardWithType(itemCard.configType, itemCard.amount), key: bundleLevel2BaseTime + index + 1 };
						});
						
						while (bundle2Cards.length < 4) {
							bundle2Cards.push({ ...createCardWithType('coins', '+100'), key: bundleLevel2BaseTime + bundle2Cards.length + 1 });
						}
						
						setBundleLevel2Cards(bundle2Cards.slice(0, 4));
					} else {
						// Fallback
						setBundleLevel2Cards([
							{ ...createCardWithType('coins', '+200'), key: baseTime + 10001 },
							{ ...createCardWithType('attack', '+100'), key: baseTime + 10002 },
							{ ...createCardWithType('defence', '+100'), key: baseTime + 10003 },
							{ ...createCardWithType('stars', '+50'), key: baseTime + 10004 },
						]);
					}
				}
			} else {
				// Fallback: хардкод
				console.warn('⚠️ [Skip] Bundle не содержит items, используем хардкод');
				const bundleLevel2Index: number = 0;
				const bundleBoostIndex: number = bundleLevel2Index === 0 ? 1 : 0;
				const bundleCard1 = bundleLevel2Index === 0 
					? { ...createCardWithType('coins', ''), isBundleLevel2: true, key: baseTime + 1 }
					: bundleBoostIndex === 0
						? { ...createCardWithType('attack boost', '15%'), key: baseTime + 1 }
						: { ...createCardWithType('coins', '+100'), key: baseTime + 1 };
				const bundleCard2 = bundleLevel2Index === 1 
					? { ...createCardWithType('attack', ''), isBundleLevel2: true, key: baseTime + 2 }
					: bundleBoostIndex === 1
						? { ...createCardWithType('attack boost', '15%'), key: baseTime + 2 }
						: { ...createCardWithType('attack', '+50'), key: baseTime + 2 };
				const bundleCard3 = bundleLevel2Index === 2 
					? { ...createCardWithType('defence', ''), isBundleLevel2: true, key: baseTime + 3 }
					: bundleBoostIndex === 2
						? { ...createCardWithType('defence boost', '10%'), key: baseTime + 3 }
						: { ...createCardWithType('defence', '+50'), key: baseTime + 3 };
				const bundleCard4 = bundleLevel2Index === 3 
					? { ...createCardWithType('stars', ''), isBundleLevel2: true, key: baseTime + 4 }
					: bundleBoostIndex === 3
						? { ...createCardWithType('gold production boost', '10%'), key: baseTime + 4 }
						: { ...createCardWithType('stars', '+25'), key: baseTime + 4 };
				setBundleCards([bundleCard1, bundleCard2, bundleCard3, bundleCard4]);
				
				const bundleLevel2BaseTime = Date.now() + 10000;
				setBundleLevel2Cards([
					{ ...createCardWithType('coins', '+200'), key: bundleLevel2BaseTime + 1 },
					{ ...createCardWithType('attack', '+100'), key: bundleLevel2BaseTime + 2 },
					{ ...createCardWithType('defence', '+100'), key: bundleLevel2BaseTime + 3 },
					{ ...createCardWithType('stars', '+50'), key: bundleLevel2BaseTime + 4 },
				]);
			}
			
			// Используем setTimeout, чтобы дать время React обновить состояние bundleCards
			setTimeout(() => {
				if (skipBundleAnimationRef.current) {
					// Сбрасываем состояние сундука в финальное положение (как у обычных карточек)
					setChestScale(1.0);
					setChestRotation(0);
					setChestOffset(0);
					setChestTransition('none'); // Отключаем transition для мгновенного перемещения
					skipBundleAnimationRef.current();
					// Включаем transition обратно после небольшой задержки
					setTimeout(() => {
						setChestTransition('transform 200ms ease-in-out');
					}, 0);
					setShowCardInfo(true);
					setIsAnimating(false);
					// Блокируем клики на 200ms после скипа (как у обычных карточек)
					setSkipClickBlocked(true);
					setTimeout(() => {
						setSkipClickBlocked(false);
					}, 200);
				}
			}, 0);
			return;
		}
		
		// Если идет анимация bundle карточек - скипаем её
		if (isBundleCard && bundleCards.length === 4 && skipBundleAnimationRef.current) {
			// Проверяем, идет ли анимация bundle 2 уровня
			const isBundleLevel2Animating = isBundleLevel2AnimatingRef.current && isBundleLevel2AnimatingRef.current();
			if (isBundleLevel2Animating) {
				// Скипаем bundle 2 уровня - callback сам сбросит все состояния
				// Сбрасываем состояние сундука в финальное положение (как у обычных карточек)
				setChestScale(1.0);
				setChestRotation(0);
				setChestOffset(0);
				setChestTransition('none'); // Отключаем transition для мгновенного перемещения
				skipBundleAnimationRef.current();
				// Включаем transition обратно после небольшой задержки
				setTimeout(() => {
					setChestTransition('transform 200ms ease-in-out');
				}, 0);
				setIsAnimating(false);
				// Блокируем клики на 200ms после скипа (как у обычных карточек)
				setSkipClickBlocked(true);
				setTimeout(() => {
					setSkipClickBlocked(false);
				}, 200);
				return;
			}
			// Скипаем bundle 1 уровня
			// Сбрасываем состояние сундука в финальное положение (как у обычных карточек)
			setChestScale(1.0);
			setChestRotation(0);
			setChestOffset(0);
			setChestTransition('none'); // Отключаем transition для мгновенного перемещения
			skipBundleAnimationRef.current();
			// Включаем transition обратно после небольшой задержки
			setTimeout(() => {
				setChestTransition('transform 200ms ease-in-out');
			}, 0);
			// Устанавливаем showCardInfo для отображения описаний bundle карточек
			setShowCardInfo(true);
			
			// Перемещаем badges в финальное положение (как у обычных карточек)
			// Сохраняем начальное состояние isTopBadgeOnTop для правильного расчета финальных позиций
			initialIsTopBadgeOnTopRef.current = isTopBadgeOnTop;
			
			// Определяем, какая карточка должна быть сверху после анимации
			let newIsTopBadgeOnTop: boolean;
			if (initialIsTopBadgeOnTopRef.current) {
				// topBadge была сверху, bottomBadge была снизу и двигалась бы вправо
				// После анимации: bottomBadge становится сверху (без наклона, z-index 5)
				// topBadge становится снизу (с наклоном, z-index 4)
				setBadgeZIndices(false); // bottomBadge сверху
				newIsTopBadgeOnTop = false; // bottomBadge сверху
			} else {
				// topBadge была снизу и двигалась бы вправо, bottomBadge была сверху
				// После анимации: topBadge становится сверху (без наклона, z-index 5)
				// bottomBadge становится снизу (с наклоном, z-index 4)
				setBadgeZIndices(true); // topBadge сверху
				newIsTopBadgeOnTop = true; // topBadge сверху
			}
			
			// Сохраняем финальное значение для использования в позиционировании при скипе
			setSkipFinalIsTopBadgeOnTop(newIsTopBadgeOnTop);
			
			// Устанавливаем isTopBadgeOnTop в соответствии с тем, какая карточка теперь сверху
			setIsTopBadgeOnTop(newIsTopBadgeOnTop);
			
			// Устанавливаем финальный шаг анимации (3 = конец анимации)
			// Это переместит карточки с цифрами в финальные позиции
			setBadgeTransitionDisabled(true); // Отключаем transition для мгновенного перемещения
			setAnimationStep(3);
			
			// Включаем transition обратно после небольшой задержки
			setTimeout(() => {
				setBadgeTransitionDisabled(false);
			}, 0);
			
			// Сбрасываем isAnimating, чтобы следующий клик мог обработаться правильно
			setIsAnimating(false);
			// Блокируем клики на 200ms после скипа (как у обычных карточек)
			setSkipClickBlocked(true);
			setTimeout(() => {
				setSkipClickBlocked(false);
			}, 200);
			// После скипа bundle анимации не продолжаем дальше, так как bundle анимация сама управляет состояниями
			return;
		}
		
		// Очищаем все таймеры
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
		// Останавливаем анимацию текущей карточки через ref (если она существует и анимируется)
		if (animatedCardRef.current && cardState) {
			animatedCardRef.current.skipAnimation();
		}
		
		// При skip: мгновенно показываем текущий реальный дроп в финальном виде
		// Если карточка еще не создана, создаем её (только если это не bundle)
		if (!cardState) {
			// Используем индекс realGiftIndex - 1 для получения текущей карточки
			const currentIndex = realGiftIndex - 1;
			const gift = (realGifts[currentIndex] as LootboxRewardGift | undefined) || undefined;
			if (gift) {
				// Проверяем, является ли это bundle карточкой
				const isGiftBundle = (gift as any).kind === 'bundle';
				// Если это bundle, не создаем обычную карточку (bundle карточки уже созданы выше)
				if (!isGiftBundle) {
					const realCard = convertGiftToCardState(gift);
					const newCard = createCardWithType(realCard.configType, realCard.amount);
					// Для новой карточки устанавливаем skip, чтобы она сразу показалась с контентом
					setShouldSkipCardAnimation(true);
					// Устанавливаем все состояния синхронно
					setCardTransition('none');
					setCardMoveLeft(false);
					setShowCardInfo(false);
					// Устанавливаем карточку
					setCardState(newCard);
					// Карточки добавляются в collectedCards только при клике, который запускает анимацию (в handleChestClick)
					// Устанавливаем флаг для установки финального состояния в useLayoutEffect
					setSkipCardNeedsFinalState(true);
					// Шаг завершён мгновенно — уменьшаем индекс для следующей карточки
					setRealGiftIndex(prev => Math.max(prev - 1, 0));
				}
			}
		} else {
			// Если карточка уже существует, убеждаемся, что она добавлена в collectedCards
			// Используем индекс realGiftIndex - 1 для получения текущей карточки
			const currentIndex = realGiftIndex - 1;
			const gift = (realGifts[currentIndex] as LootboxRewardGift | undefined) || undefined;
			if (gift) {
				// Карточки добавляются в collectedCards только при клике, который запускает анимацию (в handleChestClick)
			}
			// Уменьшаем индекс для следующей карточки
			const newIndex = Math.max(realGiftIndex - 1, 0);
			setRealGiftIndex(newIndex);
			
			// Создаем новую карточку для нового индекса (если есть еще карточки)
			let newCardState: CardState | null = null;
			if (newIndex > 0) {
				const nextGift = (realGifts[newIndex - 1] as LootboxRewardGift | undefined) || undefined;
				if (nextGift) {
					const nextRealCard = convertGiftToCardState(nextGift);
					newCardState = createCardWithType(nextRealCard.configType, nextRealCard.amount);
					// Карточки добавляются в collectedCards только при клике, который запускает анимацию (в handleChestClick)
				}
			} else if (newIndex === 0) {
				// Если это последняя карточка (newIndex === 0), показываем текущую карточку
				// Используем индекс newIndex (который равен 0), значит текущая карточка с индексом -1 не существует
				// Но мы должны показать карточку, которая была до уменьшения индекса
				// Текущая карточка уже существует в cardState, просто устанавливаем финальное состояние
				newCardState = cardState; // Используем текущую карточку
			}
			
			// Устанавливаем новую карточку или оставляем текущую
			if (newCardState) {
				setShouldSkipCardAnimation(true);
				// Устанавливаем все состояния синхронно, чтобы React применил их в одном батче
				// Сначала отключаем transition и сбрасываем позицию
				setCardTransition('none');
				setCardMoveLeft(false);
				setShowCardInfo(false);
				// Затем устанавливаем карточку
				setCardState(newCardState);
				// Устанавливаем флаг для установки финального состояния в useLayoutEffect
				setSkipCardNeedsFinalState(true);
			} else {
				setCardTransition('none');
				setCardMoveLeft(false);
				setShowCardInfo(false);
				setCardState(null);
			}
		}
		
		setCardTransition('none'); // Убираем transition для мгновенного перемещения
		
		// Сбрасываем shouldSkipCardAnimation после использования, чтобы следующие карточки анимировались нормально
		// Используем setTimeout чтобы сбросить после того, как текущая карточка обработает проп
		setTimeout(() => {
			setShouldSkipCardAnimation(false);
		}, 0);
		
		// Устанавливаем финальные состояния сундука
		setChestScale(1.0);
		setChestRotation(0);
		setChestOffset(0);
		
		// Карточки с цифрами: мгновенно перемещаем в конец фазы анимации
		// Сохраняем начальное состояние перед изменением
		initialIsTopBadgeOnTopRef.current = isTopBadgeOnTop;
		
        // При скипе мы пропускаем фазы 1 и 2, но z-index должны быть такими, как после фазы 2
        // Карточка, которая была снизу и двигалась бы вправо, становится сверху (без наклона, больший z-index)
        // Карточка, которая была сверху и наклонялась, становится снизу (с наклоном, меньший z-index)
        let newIsTopBadgeOnTop: boolean;
        if (initialIsTopBadgeOnTopRef.current) {
            // topBadge была сверху, bottomBadge была снизу и двигалась бы вправо
            // После анимации: bottomBadge становится сверху (без наклона, z-index 5)
            // topBadge становится снизу (с наклоном, z-index 4)
            setBadgeZIndices(false); // bottomBadge сверху
            newIsTopBadgeOnTop = false; // bottomBadge сверху
        } else {
            // topBadge была снизу и двигалась бы вправо, bottomBadge была сверху
            // После анимации: topBadge становится сверху (без наклона, z-index 5)
            // bottomBadge становится снизу (с наклоном, z-index 4)
            setBadgeZIndices(true); // topBadge сверху
            newIsTopBadgeOnTop = true; // topBadge сверху
        }
		
		// Сохраняем финальное значение для использования в позиционировании при скипе
		setSkipFinalIsTopBadgeOnTop(newIsTopBadgeOnTop);
		
		// Устанавливаем isTopBadgeOnTop в соответствии с тем, какая карточка теперь сверху
		setIsTopBadgeOnTop(newIsTopBadgeOnTop);
		
		// Устанавливаем финальный шаг анимации (3 = конец анимации)
		// Это переместит карточки с цифрами в финальные позиции
		setBadgeTransitionDisabled(true); // Отключаем transition для мгновенного перемещения
		setAnimationStep(3);
		
		// Завершаем анимации значков (состояния больше не используются)
		
		// Включаем transition обратно после небольшой задержки
		setTimeout(() => {
			setBadgeTransitionDisabled(false);
		}, 0);
		
		// Сбрасываем флаги чтобы можно было кликнуть снова
		setIsAnimating(false);
		clickAnimationRef.current = false;
		isShakingRef.current = false;
		setTriggerFade(true);
		
		// Блокируем клики на 0.2 секунды после скипа
		setSkipClickBlocked(true);
		setTimeout(() => {
			setSkipClickBlocked(false);
		}, 200);
		
		// Сбрасываем skipFinalIsTopBadgeOnTop и animationStep после небольшой задержки, чтобы позиции успели обновиться
		setTimeout(() => {
			setSkipFinalIsTopBadgeOnTop(null);
			setAnimationStep(0); // Сбрасываем в 0, чтобы позиции рассчитывались на основе текущего isTopBadgeOnTop
		}, 0);
		
	};

	// Функция для шагов 7-9 (повторяемая часть)
	const playFinalAnimation = () => {
		
		// Проверяем, идет ли анимация bundle карточек - если да, не запускаем анимацию badges
		// НО: если bundleCards.length === 0, значит bundle карточки уже очищены, продолжаем анимацию
		// Также проверяем isBundleCard - если false, значит bundle карточки уже очищены
		// ВАЖНО: проверяем isBundleCard и bundleCards.length ПЕРЕД проверкой isBundleLevel2Animating,
		// так как после очистки bundle карточек состояния в BundleCards могут все еще быть активными
		// Если bundle карточки уже очищены (isBundleCard === false или bundleCards.length !== 4),
		// то НЕ проверяем isBundleLevel2Animating, так как это может дать неправильный результат
		// Также проверяем bundleCardsClearedRef для синхронной проверки очистки bundle карточек
		if (isBundleCard && bundleCards.length === 4 && !bundleCardsClearedRef.current) {
			// Проверяем, идет ли анимация bundle 2 уровня
			// НО: только если bundle карточки действительно активны (isBundleCard === true и bundleCards.length === 4)
			const isBundleLevel2Animating = isBundleLevel2AnimatingRef.current && isBundleLevel2AnimatingRef.current();
			if (isBundleLevel2Animating) {
				// Во время анимации bundle 2 уровня не анимируем badges
				return;
			}
			// Для bundle 1 уровня: если showCardInfo еще false, значит анимация еще идет
			// Если showCardInfo уже true, значит bundle 1 уровня завершен
			if (!showCardInfo) {
				// Анимация bundle 1 уровня еще идет, не анимируем badges
				return;
			}
			// Если bundle 2 уровня завершен (анимация не идет, но карточки еще видимы)
			// НЕ запускаем анимацию badges - пользователь должен кликнуть, чтобы очистить bundle карточки
			// Проверяем, что bundleLevel2CardMovedRef.current === false (значит bundle 2 уровня завершен)
			// НО: если bundleLevel2CardMovedRef.current === true, значит анимация bundle 2 уровня еще идет или только началась
			if (!isBundleLevel2Animating && showCardInfo) {
				// Bundle карточки завершены, но еще видимы - не анимируем badges
				// Проверяем bundleLevel2CardMovedRef только если bundle 2 уровня действительно завершен
				if (!bundleLevel2CardMovedRef.current) {
					return;
				}
			}
		}
		
		// Если bundle карточки уже очищены (isBundleCard === false или bundleCards.length === 0), продолжаем анимацию
		
		// Проверяем, была ли перемещена bundle карточка 2 уровня - если да, не запускаем следующую анимацию
		// НО: если bundle карточки уже очищены (bundleCards.length === 0), значит это уже не bundle, продолжаем
		if (bundleLevel2CardMovedRef.current && bundleCards.length > 0) {
			return;
		}
		
		// Сохраняем начальное состояние isTopBadgeOnTop
		initialIsTopBadgeOnTopRef.current = isTopBadgeOnTop;
		
		// Сбрасываем анимации (состояния больше не используются)
		setAnimationStep(0);
		setBadgeTransitionDisabled(false); // Включаем transition для новой анимации
		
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
			// Проверяем еще раз перед запуском следующей анимации
			// НО: если bundle карточки уже очищены (bundleCards.length === 0), значит это уже не bundle, продолжаем
			if (bundleLevel2CardMovedRef.current && bundleCards.length > 0) {
				return;
			}
			setChestScale(1.3);
			handleStartAnimation();
		}, 400); // 200 + 200 = 400
		allTimersRef.current.push(t2);
		
		// Возврат к 100% после увеличения
		const t3 = window.setTimeout(() => {
			setChestScale(1.0);
			// Разрешаем повторный клик
			clickAnimationRef.current = false;
		}, 600); // 400 + 200 = 600
		allTimersRef.current.push(t3);
		
		// НОВАЯ ЛОГИКА АНИМАЦИИ
		// Фаза 1: Карточка сверху поворачивается и становится в положение нижней
		const t4 = window.setTimeout(() => {
			setAnimationStep(1);
		}, 900); // 400 + 500 = 900
		allTimersRef.current.push(t4);
		
		// Фаза 2: Карточка снизу поворачивается, поднимается и двигается вправо
		const t5 = window.setTimeout(() => {
			setAnimationStep(2);
		}, 1400); // 900 + 500 = 1400
		allTimersRef.current.push(t5);
		
		// В конце фазы 2: Меняем z-index
		const t6 = window.setTimeout(() => {
			// Карточка, которая была снизу и двигалась вправо, становится сверху (без наклона, больший z-index)
			// Карточка, которая была сверху и наклонялась, становится снизу (с наклоном, меньший z-index)
			if (initialIsTopBadgeOnTopRef.current) {
				// topBadge была сверху, bottomBadge была снизу и двигалась вправо
				// После анимации: bottomBadge становится сверху (без наклона, z-index 5)
				// topBadge становится снизу (с наклоном, z-index 4)
				setBadgeZIndices(false); // bottomBadge сверху
			} else {
				// topBadge была снизу и двигалась вправо, bottomBadge была сверху
				// После анимации: topBadge становится сверху (без наклона, z-index 5)
				// bottomBadge становится снизу (с наклоном, z-index 4)
				setBadgeZIndices(true); // topBadge сверху
			}
		}, 1900); // 1400 + 500 = 1900
		allTimersRef.current.push(t6);
		
		// Фаза 3: Карточка снизу становится в старое положение верхней
		const t7 = window.setTimeout(() => {
			setAnimationStep(3);
		}, 2000); // 1900 + 100 = 2000
		allTimersRef.current.push(t7);
		
		// В конце анимации: меняем цифру на карточке, которая оказалась снизу
		const t8 = window.setTimeout(() => {
			// Уменьшаем цифру на 2 у карточки, которая оказалась снизу
			// Если topBadge была сверху, то после анимации она стала снизу
			// Если topBadge была снизу, то после анимации bottomBadge стала снизу
			if (initialIsTopBadgeOnTopRef.current) {
				// topBadge была сверху, стала снизу
				setTopBadgeNumber(prev => Math.max(0, prev - 2));
			} else {
				// topBadge была снизу, bottomBadge стала снизу
				setBottomBadgeNumber(prev => Math.max(0, prev - 2));
			}
			
			// Устанавливаем isTopBadgeOnTop в соответствии с тем, какая карточка теперь сверху
			// После анимации карточка, которая была снизу и двигалась вправо, становится сверху
			if (initialIsTopBadgeOnTopRef.current) {
				// topBadge была сверху, после анимации bottomBadge стала сверху
				setIsTopBadgeOnTop(false); // bottomBadge сверху
			} else {
				// topBadge была снизу, после анимации topBadge стала сверху
				setIsTopBadgeOnTop(true); // topBadge сверху
			}
			
			// Сбрасываем animationStep в 0
			setAnimationStep(0);
			setIsAnimating(false);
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
			// Даем браузеру время рассчитать позиции с rotation, затем показываем карточки
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					setFinalCardsOpacity(1);
				});
			});
			// Блокируем клики на 1 секунду после отображения карточек
			setSkipClickBlocked(true);
			setTimeout(() => {
				setSkipClickBlocked(false);
			}, 1000);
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
		
		// Сбрасываем realGiftIndex
		if (realGifts.length > 0) {
			setRealGiftIndex(realGifts.length);
		} else {
			setRealGiftIndex(0);
		}
		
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
		// НЕ сбрасываем z-index - они должны сохраняться между анимациями
		// z-index будут правильными, так как они меняются только во второй фазе
		
		// Сбрасываем флаги
		setHideBadges(false);
		setHideCards(false);
		setIsFinalStage(false);
		setShowFinalCards(false);
		setFinalCardsOpacity(0);
		setCardMoveLeft(false);
		setCardTransition('transform 500ms ease-in');
		setShowCardInfo(false);
		setIsAnimating(false);
		setAnimationStep(0);
		setBadgeTransitionDisabled(false);
		setSkipFinalIsTopBadgeOnTop(null);
		setShowLightEffect(false);
		setTriggerFade(false);
		setShouldSkipCardAnimation(false);
		setSkipClickBlocked(false);
		setSkipCardNeedsFinalState(false);
		
		// Сбрасываем состояния bundle
		setIsBundleCard(false);
		setBundleCards([]);
		setBundleLevel2Cards([]);
		moveBundleLevel2CardRef.current = null;
		hasBundleLevel2CardNotMovedRef.current = null;
		bundleLevel2CardMovedRef.current = false;
		// Состояния bundle карточек теперь управляются в компоненте BundleCards
		
		// Сбрасываем refs
		clickAnimationRef.current = false;
		isShakingRef.current = true;
		
	};

	// Обработчик клика по модалке
	const handleModalClick = () => {
		// Если клик заблокирован - игнорируем (проверяем ПЕРЕД всеми остальными проверками)
		if (skipClickBlocked) {
			return;
		}
		
		// Если финальная стадия - закрываем модалку
		if (isFinalStage) {
			
			// Сбрасываем все состояния перед закрытием
			resetAllStates();
			
			// Закрываем модалку
			if (onClose) {
				onClose();
			}
			return;
		}
		
		// Если идет анимация - скипаем её (включая bundle 2 уровня)
		if (isAnimating) {
			skipAllAnimations();
			return; // После skip НЕ запускаем новую анимацию в этом клике
		}
		
		// Проверяем, идет ли анимация bundle 2 уровня - если да, скипаем её
		// НО: проверяем только если bundleLevel2CardMovedRef.current === true (значит анимация действительно идет)
		// Если bundleLevel2CardMovedRef.current === false, значит bundle 2 уровня уже завершен
		if (isBundleCard && bundleCards.length === 4 && bundleLevel2CardMovedRef.current && isBundleLevel2AnimatingRef.current && isBundleLevel2AnimatingRef.current()) {
			skipAllAnimations();
			return; // После skip НЕ запускаем новую анимацию в этом клике
		}
		
		// Проверяем, есть ли bundle карточка 2 уровня, которую нужно переместить
		// Проверяем только если isBundleCard все еще true (не был сброшен после завершения bundle 2 уровня)
		if (isBundleCard && bundleCards.length === 4 && hasBundleLevel2CardNotMovedRef.current && hasBundleLevel2CardNotMovedRef.current()) {
			if (moveBundleLevel2CardRef.current) {
				moveBundleLevel2CardRef.current();
				bundleLevel2CardMovedRef.current = true; // Отмечаем, что карточка была перемещена
				// Устанавливаем clickAnimationRef в true, чтобы следующий клик не запускал автоматически анимацию
				clickAnimationRef.current = true;
				return; // Не открываем следующую карточку
			}
		}
		
		// Если bundle карточка 2 уровня была перемещена, сбрасываем флаг и разрешаем открытие следующей карточки
		// Это нужно только если isBundleCard все еще true (если false, значит bundle 2 уровня уже завершен)
		// НО: если анимация bundle 2 уровня завершена (isBundleLevel2AnimatingRef возвращает false), то не сбрасываем здесь
		// так как это уже сделано в onBundleLevel2AnimationComplete
		if (bundleLevel2CardMovedRef.current && isBundleCard) {
			// Проверяем, идет ли еще анимация bundle 2 уровня
			const isStillAnimating = isBundleLevel2AnimatingRef.current && isBundleLevel2AnimatingRef.current();
			if (!isStillAnimating) {
				// Анимация завершена, флаги уже сброшены в callback
				// Сбрасываем bundleLevel2CardMovedRef, чтобы следующий клик мог обработаться
				bundleLevel2CardMovedRef.current = false;
			}
		}
		
		// Если bundle карточки завершены (карточки остаются видимыми), но пользователь кликает для перехода к следующей карточке
		// Очищаем bundle карточки и сразу открываем следующую карточку одним кликом
		// Логика как у обычных карточек: если showCardInfo === true, значит bundle завершен
		// НО: не очищаем, если bundleLevel2CardMovedRef.current === true (значит идет анимация bundle 2 уровня)
		if (isBundleCard && bundleCards.length === 4 && showCardInfo && !bundleLevel2CardMovedRef.current) {
			// Bundle завершен (showCardInfo === true), очищаем bundle карточки перед открытием следующей
			// Очищаем bundle состояния и cardState, чтобы не показывалась старая bundle карточка
			setIsBundleCard(false);
			setBundleCards([]);
			setBundleLevel2Cards([]);
			setShowCardInfo(false);
			setCardState(null); // Очищаем cardState, чтобы не показывалась старая bundle карточка
			setCardMoveLeft(false); // Сбрасываем движение карточки
			setCardTransition('none'); // Сбрасываем transition
			setHideCards(true); // Скрываем карточки перед запуском новой анимации
			// Устанавливаем флаг очистки bundle карточек для синхронной проверки
			bundleCardsClearedRef.current = true;
			// Устанавливаем флаг, что нужно запустить анимацию после обновления состояния
			shouldStartAnimationAfterBundleClearRef.current = true;
			// Сбрасываем флаги, чтобы следующая анимация могла запуститься
			setIsAnimating(false);
			clickAnimationRef.current = false;
			// Сбрасываем bundleLevel2CardMovedRef, чтобы playFinalAnimation не блокировал вызов handleStartAnimation
			bundleLevel2CardMovedRef.current = false;
			// НЕ уменьшаем realGiftIndex здесь - он уже должен быть уменьшен в onBundleLevel2AnimationStageComplete
			// (который вызывается сразу после установки финального состояния bundle 2 уровня)
			// Анимация будет запущена в useEffect после обновления состояния
			return; // Выходим из функции, обработка клика продолжится в useEffect
		}
		
		// Определяем видимую цифру (та, что сверху)
		const visibleNumber = isTopBadgeOnTop ? topBadgeNumber : bottomBadgeNumber;
		
		// Если видимая цифра = 0, запускаем финальную анимацию
		if (visibleNumber === 0) {
			handleFinalRise();
			return;
		}
		
		// Если ещё не было клика - запускаем анимацию
		if (!clickAnimationRef.current) {
			handleChestClick();
		}
	};

	// Обработчик клика на сундук
	const handleChestClick = () => {
		// Если клик заблокирован после скипа - игнорируем
		if (skipClickBlocked) {
			return;
		}
		
		if (clickAnimationRef.current) {
			return; // Предотвращаем повторные клики
		}
		
		// Добавляем текущую карточку в список перед запуском анимации (если она еще не добавлена)
		if (realGifts.length > 0 && realGiftIndex > 0) {
			const currentIndex = realGiftIndex - 1;
			const gift = (realGifts[currentIndex] as LootboxRewardGift | undefined) || undefined;
			if (gift) {
				const realCard = convertGiftToCardState(gift);
				const isBundle = (gift as any).kind === 'bundle';
				
				if (!isBundle) {
					// Для обычных карточек - проверяем, что карточка еще не добавлена
					const cardExists = collectedCards.some(card => 
						card.configType === realCard.configType && card.amount === realCard.amount
					);
					if (!cardExists) {
						const newCard = createCardWithType(realCard.configType, realCard.amount);
						setCollectedCards(prev => [...prev, newCard]);
						console.log('-> Добавлена карточка в финальный список:', { configType: newCard.configType, amount: newCard.amount });
					}
				} else {
					// Для bundle карточек - добавляем содержимое bundle карточек в handleStartAnimation
					// Здесь только отмечаем, что нужно добавить bundle карточки
				}
			}
		}
		
		clickAnimationRef.current = true;
		setIsAnimating(true); // Устанавливаем сразу, чтобы skip мог работать на любом этапе
		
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
			// НО: если мы только что очистили bundle карточки, это не повторный клик, а первый клик для новой карточки
			// Поэтому проверяем, не был ли это переход от bundle к обычной карточке
			// Если isAnimating === false и clickAnimationRef.current === false, значит это новый клик после очистки bundle
			if (!isAnimating && !clickAnimationRef.current) {
				// Это новый клик после очистки bundle - запускаем полную анимацию
				// Устанавливаем isShakingRef в true, чтобы запустилась полная анимация
				isShakingRef.current = true;
				// Запускаем полную анимацию сундука (как при первом клике)
				stepTokenRef.current = (stepTokenRef.current || 0) + 1;
				const myToken = stepTokenRef.current;
				isShakingRef.current = false;
				setTriggerFade(true);
				setChestRotation(0);
				setChestTransition('transform 100ms ease-in-out');
				
				// Последовательность анимаций (упрощенная версия для повторного клика)
				const t1 = window.setTimeout(() => {
					if (stepTokenRef.current !== myToken) return;
					setChestTransition('transform 200ms ease-in-out');
					setChestScale(1.1);
				}, 100);
				allTimersRef.current.push(t1);
				
				const t2 = window.setTimeout(() => {
					if (stepTokenRef.current !== myToken) return;
					setChestScale(0.9);
				}, 300);
				allTimersRef.current.push(t2);
				
				const t3 = window.setTimeout(() => {
					if (stepTokenRef.current !== myToken) return;
					setChestScale(1.2);
				}, 500);
				allTimersRef.current.push(t3);
				
				const t4 = window.setTimeout(() => {
					if (stepTokenRef.current !== myToken) return;
					setChestScale(1.0);
				}, 700);
				allTimersRef.current.push(t4);
				
				// Финальная часть анимации
				const t5 = window.setTimeout(() => {
					if (stepTokenRef.current !== myToken) return;
					playFinalAnimation();
				}, 1200);
				allTimersRef.current.push(t5);
			} else {
				// Это действительно повторный клик - играем только финальную часть
				playFinalAnimation();
			}
		}
	};

	// Очистка состояния при монтировании компонента
	useEffect(() => {
		// Сбрасываем массив собранных карточек при каждом открытии
		setCollectedCards([]);
		setCardState(null);
		
		// Сбрасываем состояния bundle
		setIsBundleCard(false);
		setBundleCards([]);
		setBundleLevel2Cards([]);
		moveBundleLevel2CardRef.current = null;
		hasBundleLevel2CardNotMovedRef.current = null;
		bundleLevel2CardMovedRef.current = false;
		// Состояния bundle карточек теперь управляются в компоненте BundleCards
		
		// Очищаем все старые таймеры если они есть
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
	}, []); // Пустой массив зависимостей = выполняется только при монтировании
	
	// useEffect для запуска анимации после очистки bundle карточек
	React.useEffect(() => {
		// Проверяем, нужно ли запустить анимацию после очистки bundle карточек
		if (shouldStartAnimationAfterBundleClearRef.current && !isBundleCard && bundleCards.length === 0) {
			// Состояния обновились, сбрасываем флаг и запускаем анимацию
			shouldStartAnimationAfterBundleClearRef.current = false;
			bundleCardsClearedRef.current = false;
			
			// Определяем видимую цифру (та, что сверху)
			const visibleNumber = isTopBadgeOnTop ? topBadgeNumber : bottomBadgeNumber;
			
			// Если видимая цифра = 0, запускаем финальную анимацию
			if (visibleNumber === 0) {
				handleFinalRise();
				return;
			}
			
			// Запускаем только финальную часть анимации (без тряски сундука)
			// так как bundle карточки уже очищены, и нам нужно сразу показать обычную карточку
			// Устанавливаем isAnimating в true для правильной работы playFinalAnimation
			setIsAnimating(true);
			// Вызываем playFinalAnimation напрямую, без handleChestClick
			playFinalAnimation();
		}
	}, [isBundleCard, bundleCards.length, isTopBadgeOnTop, topBadgeNumber, bottomBadgeNumber]);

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

	// Установка финального состояния карточки после скипа
	React.useLayoutEffect(() => {
		if (skipCardNeedsFinalState && cardState) {
			setCardMoveLeft(true);
			setShowCardInfo(true);
			setSkipCardNeedsFinalState(false);
		}
	}, [skipCardNeedsFinalState, cardState]);

	// Измерение реальной высоты текстов с учетом переносов
	// Используем useLayoutEffect для синхронного измерения до отрисовки
	React.useLayoutEffect(() => {
		if (showCardInfo && cardState) {
			// Измеряем высоты синхронно перед отрисовкой
			if (whiteTextRef.current) {
				const height = whiteTextRef.current.getBoundingClientRect().height;
				if (height > 0) {
					setWhiteTextHeight(height);
				}
			}
			if (middleTextRef.current) {
				const height = middleTextRef.current.getBoundingClientRect().height;
				if (height > 0) {
					setMiddleTextHeight(height);
				}
			}
			if (bottomTextRef.current) {
				const height = bottomTextRef.current.getBoundingClientRect().height;
				if (height > 0) {
					setBottomTextHeight(height);
				}
			}
		}
	}, [showCardInfo, cardState]);

	// Логика анимации текстов bundle карточек теперь в компоненте BundleCards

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
			{/* Background */}
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				backgroundColor: colors.blue_dark_container,
				background: `url(${background}) repeat`,
				backgroundSize: 'contain',
				zIndex: 10000,
			}} />
			
			{/* User Profile Header */}
			<div style={{
				position: 'fixed',
				top: 0,
				left: 0,
				right: 0,
				zIndex: 10002,
				overflow: 'visible',
			}}>
				<UserProfileHeader 
					username={profile?.first_name || 'Player'}
					level={profile?.level || 1}
					currencies={[
						{ icon: currencyIcons.icon1, amount: profile?.attack || 0, type: 'other' },
						{ icon: currencyIcons.icon2, amount: profile?.defense || 0, type: 'other' },
						{ icon: currencyIcons.icon3, amount: profile?.gold_balance || 0, type: 'gold' },
					]}
				/>
			</div>
			
			{/* Контейнер модалки */}
			<div 
				onClick={handleModalClick}
				style={{
					position: 'relative',
					width: 390,
					height: 658,
					background: 'transparent',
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
					{/* Контейнер для обрезки карточки */}
					<div style={{
						position: 'absolute',
						left: '50%',
						top: '15px',
						width: '390px',
						height: '300px',
						transform: 'translateX(-50%)',
						overflow: 'hidden',
						zIndex: 1,
						pointerEvents: 'none'
					}}>
						{/* Карточка с обрезкой внутри контейнера */}
						<div style={{ 
								position: 'absolute',
								left: '50%', 
								transform: (cardMoveLeft && !isBundleCard) ? 'translateX(-130px)' : 'translateX(-50%)',
								top: '295px', // 310px - 15px (смещение относительно контейнера)
								display: hideCards ? 'none' : 'flex', 
								justifyContent: 'center',
								transition: cardTransition,
							}}>
						{cardState && !isBundleCard && (
							<AnimatedCard
								ref={animatedCardRef}
								key={cardState.key}
								configType={cardState.configType}
								finalColor={cardState.finalColor}
								amount={cardState.amount}
								startImmediatelySkipped={shouldSkipCardAnimation}
							/>
						)}
						{/* Первая bundle карточка теперь отображается вместе с остальными в контейнере bundle карточек */}
						</div>
					</div>
					
					{/* Невидимый квадрат для скрытия карточки */}
					<div style={{
						position: 'absolute',
						left: '50%',
						top: '15px',
						width: '390px',
						height: '300px',
						transform: 'translateX(-50%)',
						background: 'transparent',
						zIndex: 2,
						pointerEvents: 'none'
					}} />
					
					{/* Bundle карточки */}
					{isBundleCard && bundleCards.length === 4 && (
						<BundleCards
							bundleCards={bundleCards.map(convertCardStateToBundleCardState)}
							showCardInfo={showCardInfo}
							hideCards={hideCards}
							allTimersRef={allTimersRef}
							triggerMoveBundleLevel2Card={moveBundleLevel2CardRef}
							hasBundleLevel2CardNotMovedRef={hasBundleLevel2CardNotMovedRef}
							bundleLevel2Cards={bundleLevel2Cards.map(convertCardStateToBundleCardState)}
							skipBundleAnimationRef={skipBundleAnimationRef}
							isBundleLevel2AnimatingRef={isBundleLevel2AnimatingRef}
							onBundleLevel2AnimationStageComplete={() => {
								// Вызывается сразу после установки финального состояния bundle 2 уровня (до анимации текстов)
								// Уменьшаем индекс для следующей карточки (bundle карточка была обработана)
								// Это делается синхронно, чтобы realGiftIndex был уменьшен до того, как пользователь кликнет для очистки bundle карточек
								setRealGiftIndex(prev => {
									const newIndex = Math.max(prev - 1, 0);
									return newIndex;
								});
							}}
							onBundleLevel2AnimationComplete={() => {
								// После завершения анимации bundle 2 уровня снимаем блокировку клика
								setIsAnimating(false);
								// Сбрасываем флаг перемещения bundle карточки 2 уровня, чтобы следующий клик мог открыть новую карточку
								bundleLevel2CardMovedRef.current = false;
								clickAnimationRef.current = false;
								// НЕ уменьшаем realGiftIndex здесь - он уже уменьшен в onBundleLevel2AnimationStageComplete
								// showCardInfo устанавливается автоматически через таймер в handleStartAnimation (как у обычных карточек)
								// НЕ устанавливаем showCardInfo здесь - он уже установлен после bundle 1 уровня
								// НЕ сбрасываем isBundleCard здесь - карточки должны оставаться видимыми до следующего клика
								// isBundleCard будет сброшен в handleStartAnimation при открытии следующей карточки (как у обычных)
								// НЕ очищаем bundleCards и bundleLevel2Cards - они должны оставаться видимыми
								// НЕ очищаем cardState - он не используется для bundle карточек
							}}
						/>
					)}
					
					{/* Контейнер с информацией о карточке */}
					{showCardInfo && !hideCards && cardState && !isBundleCard && (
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
								const getTopTextLabel = (): string => {
									switch (cardState.configType) {
										case 'coins': return 'Gold';
										case 'attack': return 'Attack';
										case 'defence': return 'Defence';
										case 'talent points': return 'Talent points';
										case 'xp points': return 'XP points';
										case 'fraction points': return 'Fraction points';
										case 'stars': return 'Stars';
										case 'attack boost': return 'Attack boost';
										case 'defence boost': return 'Defence boost';
										case 'gold production boost': return 'Gold production boost';
										case 'xp production boost': return 'XP production boost';
										default: return '';
									}
								};

								// Функция для получения текущего значения из профиля
								const getCurrentValue = (): number => {
									switch (cardState.configType) {
										case 'coins': return profile?.gold_balance || 0;
										case 'attack': return profile?.attack || 0;
										case 'defence': return profile?.defense || 0;
										case 'talent points': return profile?.talent_points || 0;
										case 'xp points': return profile?.experience || 0;
										case 'fraction points': return profile?.faction_points || 0;
										case 'stars': return profile?.stars || 0;
										default: return 0;
									}
								};

								// Функция для парсинга значения из amount карточки
								const parseCardAmount = (amount: string): number => {
									// Убираем все символы кроме цифр, знака минус и точки
									const cleaned = amount.replace(/[^\d.-]/g, '');
									const parsed = parseFloat(cleaned);
									return isNaN(parsed) ? 0 : parsed;
								};

								// Функция для вычисления итогового значения
								const getFinalValue = (): number => {
									const currentValue = getCurrentValue();
									const cardValue = parseCardAmount(cardState.amount);
									return currentValue + cardValue;
								};

								const typeLabel = `${cardState.amount} ${getCardTypeLabel()}`;
								const topTextLabel = getTopTextLabel();
								const topTextTop = 0; // Верхний текст начинается с 0
								const finalValue = getFinalValue();
								
								// Проверяем, является ли карточка бустом
								const isBoost = cardState.configType === 'attack boost' || 
									cardState.configType === 'defence boost' || 
									cardState.configType === 'gold production boost' || 
									cardState.configType === 'xp production boost';
								
								// Вычисляем позиции элементов с отступом 2px между ними
								// Белый текст: fontSize 24, lineHeight 24, stroke 3px
								// Используем реальную высоту текста с учетом переносов (измеряется через ref)
								// Учитываем stroke 3px, который добавляет визуальную высоту
								const whiteTextBottom = topTextTop + whiteTextHeight + 1.5; // +1.5px для учета половины stroke
								
								// Первый синий текст: отступ 2px от нижнего края белого текста
								// Используем реальную высоту текста с учетом переносов (измеряется через ref)
								// Если высота еще не измерена, используем fontSize как минимальное значение
								const actualMiddleTextHeight = middleTextRef.current 
									? middleTextRef.current.getBoundingClientRect().height 
									: Math.max(middleTextHeight, 14);
								const middleTextTop = whiteTextBottom + 2;
								const middleTextBottom = middleTextTop + actualMiddleTextHeight;
								
								// Второй синий текст: отступ 8px между нижней строчкой первого синего текста и верхней строчкой второго синего текста
								// Используем реальную высоту текста с учетом переносов (измеряется через ref)
								// Если высота еще не измерена, используем fontSize как минимальное значение
								const actualBottomTextHeight = bottomTextRef.current 
									? bottomTextRef.current.getBoundingClientRect().height 
									: Math.max(bottomTextHeight, 12);
								const bottomTextTop = middleTextBottom + 8;
								const bottomTextBottom = bottomTextTop + actualBottomTextHeight;
								
								// Прямоугольник: отступ 2px от нижнего края второго синего текста (или от первого синего текста для бустов)
								const rectangleTop = isBoost ? middleTextBottom + 2 : bottomTextBottom + 2;
								const rectangleHeight = 20; // Высота прямоугольника
								const rectangleBottom = rectangleTop + rectangleHeight;
								
								// Вычисляем общую высоту содержимого и его центр
								// Для бустов не учитываем второй синий текст и прямоугольник
								const totalContentHeight = isBoost ? middleTextBottom : rectangleBottom;
								const contentCenter = totalContentHeight / 2;

								return (
									<>
										{/* Внешний контейнер для позиционирования */}
										<div style={{
											position: 'absolute',
											top: `calc(55px - ${contentCenter}px)`, // Позиционируем так, чтобы центр содержимого был на 55px
											left: 0,
										}}>
											{/* Контейнер для всех текстов и прямоугольника */}
											<div style={{
												position: 'relative',
												width: 180, // Фиксированная ширина: 140 (было) + 40 (увеличено вправо)
												height: totalContentHeight, // Фиксированная высота равна высоте содержимого
												padding: 0,
												boxSizing: 'border-box',
											}}>
											{/* Верхний текст - название типа, размер 24px, двуслойный белый */}
											<div 
												ref={whiteTextRef}
												style={{
													position: 'absolute',
													top: 0,
													left: 0,
													maxWidth: '180px', // Ограничиваем ширину для переноса текста
													fontFamily: 'Bowlby One SC, cursive, sans-serif',
													fontWeight: 400,
													fontSize: 24,
													letterSpacing: '0px',
													color: 'transparent',
													WebkitTextStroke: `3px ${colors.black}`,
													textStroke: `3px ${colors.black}`,
													lineHeight: '24px',
												} as React.CSSProperties}>
												{topTextLabel}
											</div>
											<div style={{
												position: 'absolute',
												top: 0,
												left: 0,
												maxWidth: '140px', // Ограничиваем ширину для переноса текста
												fontFamily: 'Bowlby One SC, cursive, sans-serif',
												fontWeight: 400,
												fontSize: 24,
												letterSpacing: '0px',
												color: colors.white,
												WebkitTextStroke: '0 transparent',
												textStroke: '0 transparent',
												textShadow: 'none',
												lineHeight: '24px',
											} as React.CSSProperties}>
												{topTextLabel}
											</div>
											
											{/* Первый синий текст - тип карточки, размер 14px, двуслойный синий */}
											<div 
												ref={middleTextRef}
												style={{
													position: 'absolute',
													top: middleTextTop,
													left: 0,
													maxWidth: '180px', // Ограничиваем ширину для переноса текста
													fontFamily: 'Bowlby One SC, cursive, sans-serif',
													fontWeight: 400,
													fontSize: 14,
													lineHeight: '14px', // Явно указываем lineHeight равный fontSize
													letterSpacing: 0,
													color: 'transparent',
													WebkitTextStroke: `1.5px ${colors.blue_font}`,
													textStroke: `1.5px ${colors.blue_font}`,
													wordBreak: 'break-word' as const,
													overflowWrap: 'break-word' as const,
												} as React.CSSProperties}>
												{typeLabel}
											</div>
											<div style={{
												position: 'absolute',
												top: middleTextTop,
												left: 0,
												maxWidth: '180px', // Ограничиваем ширину для переноса текста
												fontFamily: 'Bowlby One SC, cursive, sans-serif',
												fontWeight: 400,
												fontSize: 14,
												lineHeight: '14px', // Явно указываем lineHeight равный fontSize
												letterSpacing: 0,
												color: colors.blue_font_outline,
												WebkitTextStroke: '0 transparent',
												textStroke: '0 transparent',
												textShadow: `0px 1px 0px ${colors.blue_font}`,
												wordBreak: 'break-word' as const,
												overflowWrap: 'break-word' as const,
											} as React.CSSProperties}>
												{typeLabel}
											</div>
											
											{/* Второй синий текст - "your value", размер 12px, двуслойный синий (только для не-бустов) */}
											{!isBoost && (
												<>
													<div 
														ref={bottomTextRef}
														style={{
															position: 'absolute',
															top: bottomTextTop,
															left: 0,
															maxWidth: '180px', // Ограничиваем ширину для переноса текста
															fontFamily: 'Bowlby One SC, cursive, sans-serif',
															fontWeight: 400,
															fontSize: 12,
															lineHeight: '12px', // Явно указываем lineHeight равный fontSize
															letterSpacing: 0,
															color: 'transparent',
															WebkitTextStroke: `1.5px ${colors.blue_font}`,
															textStroke: `1.5px ${colors.blue_font}`,
															wordBreak: 'break-word' as const,
															overflowWrap: 'break-word' as const,
														} as React.CSSProperties}>
														{getYourValueLabel()}
													</div>
													<div style={{
														position: 'absolute',
														top: bottomTextTop,
														left: 0,
														maxWidth: '180px', // Ограничиваем ширину для переноса текста
														fontFamily: 'Bowlby One SC, cursive, sans-serif',
														fontWeight: 400,
														fontSize: 12,
														lineHeight: '12px', // Явно указываем lineHeight равный fontSize
														letterSpacing: 0,
														color: colors.blue_font_outline,
														WebkitTextStroke: '0 transparent',
														textStroke: '0 transparent',
														textShadow: `0px 1px 0px ${colors.blue_font}`,
														wordBreak: 'break-word' as const,
														overflowWrap: 'break-word' as const,
													} as React.CSSProperties}>
														{getYourValueLabel()}
													</div>
												</>
											)}
											
											{/* Прямоугольник под вторым синим текстом - стиль пустого прогрессбара (только для не-бустов) */}
											{!isBoost && (
												<>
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
														display: 'flex',
														alignItems: 'center',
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
														{/* Числовое значение */}
														<div style={{
															position: 'relative',
															left: '16px',
															top: '1px',
															zIndex: 2,
															fontFamily: 'Bowlby One SC, cursive, sans-serif',
															fontWeight: 400,
															fontSize: 16,
															color: colors.white,
															WebkitTextStroke: `0.5px ${colors.black}`,
															textStroke: `0.5px ${colors.black}`,
															lineHeight: '16px',
														} as React.CSSProperties}>
															{finalValue}
														</div>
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
											)}
											</div>
										</div>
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
								// НОВАЯ ЛОГИКА АНИМАЦИИ
								// initialIsTopBadgeOnTopRef.current = true означает, что topBadge была сверху
								// bottomBadge была снизу, если topBadge была сверху
								// bottomBadge была сверху, если topBadge была снизу
								top: (() => {
									// При скипе используем skipFinalIsTopBadgeOnTop
									if (animationStep === 3 && skipFinalIsTopBadgeOnTop !== null) {
										return !skipFinalIsTopBadgeOnTop ? 5 : 6;
									}
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									const bottomBadgeWasOnTop = !topBadgeWasOnTop; // bottomBadge была сверху, если topBadge была снизу
									
									if (animationStep === 0) {
										// Начальное положение: используем текущее isTopBadgeOnTop
										// Если isTopBadgeOnTop = false, то bottomBadge сверху (5), topBadge снизу (6)
										// Если isTopBadgeOnTop = true, то topBadge сверху (5), bottomBadge снизу (6)
										return !isTopBadgeOnTop ? 5 : 6; // bottomBadge сверху: 5, снизу: 6
									} else if (animationStep === 1) {
										// Фаза 1: Если topBadge была сверху, bottomBadge не двигается (остается на 6, -2.5)
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge наклоняется и смещается из (5, -7) в положение topBadge (6, -2.5)
										return bottomBadgeWasOnTop ? 6 : 6; // Когда bottomBadge была сверху, она смещается из 5 в 6
									} else if (animationStep === 2) {
										// Фаза 2: Если topBadge была сверху, bottomBadge поднимается на 1px (6 -> 5) и двигается вправо
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge не двигается (остается на 6, куда переместилась в фазе 1)
										return bottomBadgeWasOnTop ? 6 : 5; // Когда bottomBadge была сверху, она остается на 6
									} else if (animationStep === 3) {
										// Фаза 3: Если topBadge была сверху, bottomBadge становится в старое положение topBadge (5, -7)
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge остается в положении (6, -2.5), куда она переместилась в фазе 1
										return topBadgeWasOnTop ? 5 : 6;
									}
									return bottomBadgeWasOnTop ? 5 : 6;
								})(),
								right: (() => {
									// При скипе используем skipFinalIsTopBadgeOnTop
									if (animationStep === 3 && skipFinalIsTopBadgeOnTop !== null) {
										return !skipFinalIsTopBadgeOnTop ? -7 : -2.5;
									}
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									const bottomBadgeWasOnTop = !topBadgeWasOnTop; // bottomBadge была сверху, если topBadge была снизу
									
									if (animationStep === 0) {
										// Начальное положение: используем текущее isTopBadgeOnTop
										// Если isTopBadgeOnTop = false, то bottomBadge сверху (-7), topBadge снизу (-2.5)
										// Если isTopBadgeOnTop = true, то topBadge сверху (-7), bottomBadge снизу (-2.5)
										return !isTopBadgeOnTop ? -7 : -2.5; // bottomBadge сверху: -7, снизу: -2.5
									} else if (animationStep === 1) {
										// Фаза 1: Если topBadge была сверху, bottomBadge не двигается (остается на -2.5)
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge наклоняется и смещается из (-7) в положение topBadge (-2.5)
										return bottomBadgeWasOnTop ? -2.5 : -2.5; // Когда bottomBadge была сверху, она смещается из -7 в -2.5
									} else if (animationStep === 2) {
										// Фаза 2: Если topBadge была сверху, bottomBadge двигается на 30px вправо (-2.5 - 30 = -32.5)
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge не двигается (остается на -2.5, куда переместилась в фазе 1)
										return bottomBadgeWasOnTop ? -2.5 : -32.5; // Когда bottomBadge была сверху, она остается на -2.5
									} else if (animationStep === 3) {
										// Фаза 3: Если topBadge была сверху, bottomBadge становится в старое положение topBadge (-7)
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge остается в положении (-2.5), куда она переместилась в фазе 1
										return topBadgeWasOnTop ? -7 : -2.5;
									}
									return bottomBadgeWasOnTop ? -7 : -2.5;
								})(),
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
								transform: (() => {
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									const bottomBadgeWasOnTop = !topBadgeWasOnTop; // bottomBadge была сверху, если topBadge была снизу
									
									if (animationStep === 0) {
										// Начальное положение: используем текущее isTopBadgeOnTop
										// Если isTopBadgeOnTop = false, то bottomBadge сверху (rotate(0deg)), topBadge снизу (rotate(-15deg))
										// Если isTopBadgeOnTop = true, то topBadge сверху (rotate(0deg)), bottomBadge снизу (rotate(-15deg))
										return !isTopBadgeOnTop ? 'rotate(0deg)' : 'rotate(-15deg)'; // bottomBadge сверху: 0deg, снизу: -15deg
									} else if (animationStep === 1) {
										// Фаза 1: Если topBadge была сверху, bottomBadge не двигается (остается с наклоном -15deg)
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge поворачивается против часовой на 15deg (становится -15deg)
										return bottomBadgeWasOnTop ? 'rotate(-15deg)' : 'rotate(-15deg)'; // Когда bottomBadge была сверху, она наклоняется в фазе 1
									} else if (animationStep === 2) {
										// Фаза 2: Если topBadge была сверху, bottomBadge поворачивается по часовой на 15deg (rotate(0deg))
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge не двигается (остается с наклоном -15deg, который получила в фазе 1)
										return bottomBadgeWasOnTop ? 'rotate(-15deg)' : 'rotate(-15deg)'; // Когда bottomBadge была сверху, она остается с наклоном -15deg
									} else if (animationStep === 3) {
										// Фаза 3: Если topBadge была сверху, bottomBadge без наклона (rotate(0deg)) - она стала сверху
										// Если topBadge была снизу (bottomBadge была сверху), bottomBadge остается с наклоном (rotate(-15deg)) - она стала снизу в фазе 1
										return topBadgeWasOnTop ? 'rotate(0deg)' : 'rotate(-15deg)';
									}
									return bottomBadgeWasOnTop ? 'rotate(0deg)' : 'rotate(-15deg)';
								})(),
								transition: (() => {
									if (badgeTransitionDisabled) return 'none';
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									
									// Transition нужен только во время анимации (step > 0)
									if (animationStep > 0 && animationStep < 3) {
										// Если topBadge была сверху, bottomBadge анимируется в фазе 2
										// Если topBadge была снизу, bottomBadge анимируется в фазе 1
										if (topBadgeWasOnTop && animationStep === 2) {
											return 'all 500ms ease-out';
										} else if (!topBadgeWasOnTop && animationStep === 1) {
											return 'all 500ms ease-out';
										}
									} else if (animationStep === 3) {
										// В фазе 3 bottomBadge анимируется только если topBadge была сверху
										if (topBadgeWasOnTop) {
											return 'all 500ms ease-out';
										}
									}
									return 'none';
								})(),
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
								// НОВАЯ ЛОГИКА АНИМАЦИИ
								// initialIsTopBadgeOnTopRef.current = true означает, что topBadge была сверху
								top: (() => {
									// При скипе используем skipFinalIsTopBadgeOnTop
									if (animationStep === 3 && skipFinalIsTopBadgeOnTop !== null) {
										return skipFinalIsTopBadgeOnTop ? 5 : 6;
									}
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									
									if (animationStep === 0) {
										// Начальное положение: используем текущее isTopBadgeOnTop
										// Если isTopBadgeOnTop = false, то bottomBadge сверху (5), topBadge снизу (6)
										// Если isTopBadgeOnTop = true, то topBadge сверху (5), bottomBadge снизу (6)
										return isTopBadgeOnTop ? 5 : 6; // topBadge сверху: 5, снизу: 6
									} else if (animationStep === 1) {
										// Фаза 1: Если topBadge была сверху, она поворачивается и становится в положение bottomBadge (6, -2.5)
										// Если topBadge была снизу, она не двигается (остается на 6, -2.5)
										return topBadgeWasOnTop ? 6 : 6;
									} else if (animationStep === 2) {
										// Фаза 2: Если topBadge была сверху, она не двигается
										// Если topBadge была снизу, она поднимается на 1px (6 -> 5) и двигается вправо
										return topBadgeWasOnTop ? 6 : 5; // Поднимается на 1px: 6 -> 5
									} else if (animationStep === 3) {
										// Фаза 3: Если topBadge была сверху, она становится в старое положение bottomBadge (6, -2.5)
										// Если topBadge была снизу, она становится в старое положение bottomBadge, которое было (5, -7) когда bottomBadge была сверху
										return topBadgeWasOnTop ? 6 : 5;
									}
									return topBadgeWasOnTop ? 5 : 6;
								})(),
								right: (() => {
									// При скипе используем skipFinalIsTopBadgeOnTop
									if (animationStep === 3 && skipFinalIsTopBadgeOnTop !== null) {
										return skipFinalIsTopBadgeOnTop ? -7 : -2.5;
									}
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									
									if (animationStep === 0) {
										// Начальное положение: используем текущее isTopBadgeOnTop
										// Если isTopBadgeOnTop = false, то bottomBadge сверху (-7), topBadge снизу (-2.5)
										// Если isTopBadgeOnTop = true, то topBadge сверху (-7), bottomBadge снизу (-2.5)
										return isTopBadgeOnTop ? -7 : -2.5; // topBadge сверху: -7, снизу: -2.5
									} else if (animationStep === 1) {
										// Фаза 1: Если topBadge была сверху, она становится в положение bottomBadge (-2.5)
										// Если topBadge была снизу, она не двигается (остается на -2.5)
										return topBadgeWasOnTop ? -2.5 : -2.5;
									} else if (animationStep === 2) {
										// Фаза 2: Если topBadge была сверху, она не двигается
										// Если topBadge была снизу, она двигается на 30px вправо (-2.5 - 30 = -32.5)
										return topBadgeWasOnTop ? -2.5 : -32.5;
									} else if (animationStep === 3) {
										// Фаза 3: Если topBadge была сверху, она становится в старое положение bottomBadge (-2.5)
										// Если topBadge была снизу, она становится в старое положение bottomBadge, которое было (-7) когда bottomBadge была сверху
										return topBadgeWasOnTop ? -2.5 : -7;
									}
									return topBadgeWasOnTop ? -7 : -2.5;
								})(),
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
								transform: (() => {
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									
									if (animationStep === 0) {
										// Начальное положение: используем текущее isTopBadgeOnTop
										// Если isTopBadgeOnTop = false, то bottomBadge сверху (rotate(0deg)), topBadge снизу (rotate(-15deg))
										// Если isTopBadgeOnTop = true, то topBadge сверху (rotate(0deg)), bottomBadge снизу (rotate(-15deg))
										return isTopBadgeOnTop ? 'rotate(0deg)' : 'rotate(-15deg)'; // topBadge сверху: 0deg, снизу: -15deg
									} else if (animationStep === 1) {
										// Фаза 1: Если topBadge была сверху, она поворачивается против часовой на 15deg
										// Если topBadge была снизу, она не двигается
										return topBadgeWasOnTop ? 'rotate(-15deg)' : 'rotate(-15deg)';
									} else if (animationStep === 2) {
										// Фаза 2: Если topBadge была сверху, она не двигается
										// Если topBadge была снизу, она поворачивается по часовой на 15deg (rotate(0deg))
										return topBadgeWasOnTop ? 'rotate(-15deg)' : 'rotate(0deg)';
									} else if (animationStep === 3) {
										// Фаза 3: Если topBadge была сверху, она становится в старое положение bottomBadge (снизу, с наклоном)
										// Если topBadge была снизу, она становится в старое положение bottomBadge (сверху, без наклона)
										return topBadgeWasOnTop ? 'rotate(-15deg)' : 'rotate(0deg)';
									}
									return topBadgeWasOnTop ? 'rotate(0deg)' : 'rotate(-15deg)';
								})(),
								transition: (() => {
									if (badgeTransitionDisabled) return 'none';
									const topBadgeWasOnTop = initialIsTopBadgeOnTopRef.current;
									
									// Transition нужен только во время анимации (step > 0)
									if (animationStep > 0 && animationStep < 3) {
										// Если topBadge была сверху, она анимируется в фазе 1 (поворачивается и становится в положение bottomBadge)
										// Если topBadge была снизу, она анимируется в фазе 2 (поднимается и двигается вправо)
										if (topBadgeWasOnTop && animationStep === 1) {
											return 'all 500ms ease-out';
										} else if (!topBadgeWasOnTop && animationStep === 2) {
											return 'all 500ms ease-out';
										}
									} else if (animationStep === 3) {
										// В фазе 3 topBadge анимируется в обоих случаях:
										// - Если topBadge была сверху, она становится в старое положение bottomBadge (6, -2.5)
										// - Если topBadge была снизу, она становится в старое положение bottomBadge (6, -2.5)
										return 'all 500ms ease-out';
									}
									return 'none';
								})(),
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
					{isFinalStage && (() => {
						// Разворачиваем bundle карточки в их содержимое
						// Используем collectedCards, которые содержат все карточки, включая содержимое bundle
						// Фильтруем bundle карточки (с amount='BUNDLE') и используем остальные
						const cardsToDisplay: CardState[] = collectedCards.filter(card => card.amount !== 'BUNDLE');
						
						// Разделяем карточки на 2 строки
						// Логика: до 3 карточек - все в первый ряд, затем максимум 3 в первый ряд, остальные во второй
						// Для 7+ карточек - возвращаемся к логике пополам
						const totalCards = cardsToDisplay.length;
						let firstRowCount: number;
						if (totalCards <= 3) {
							// До 3 карточек - все в первый ряд
							firstRowCount = totalCards;
						} else if (totalCards <= 6) {
							// 4-6 карточек - максимум 3 в первый ряд
							firstRowCount = 3;
						} else {
							// 7+ карточек - логика как раньше (пополам с перевесом в первый ряд)
							firstRowCount = Math.ceil(totalCards / 2);
						}
						const firstRowCards = cardsToDisplay.slice(0, firstRowCount);
						const secondRowCards = cardsToDisplay.slice(firstRowCount);
						
						// Функция для расчета наклона карточки в строке
						const calculateRotation = (indexInRow: number, totalInRow: number): number => {
							if (totalInRow === 1) return 0; // Если одна карточка, без наклона
							if (totalInRow === 2) {
								// Для 2 карточек: -30, 30
								return indexInRow === 0 ? -30 : 30;
							}
							if (totalInRow === 3) {
								// Для 3 карточек: -30, 0, 30
								return indexInRow === 0 ? -30 : indexInRow === 1 ? 0 : 30;
							}
							
							// Для 4+ карточек: крайние -30 и 30, остальные равномерно распределены
							if (totalInRow > 3) {
								const leftRotation = -30;
								const rightRotation = 30;
								
								if (indexInRow === 0) return leftRotation;
								if (indexInRow === totalInRow - 1) return rightRotation;
								
								// Равномерное распределение между крайними карточками
								const step = (rightRotation - leftRotation) / (totalInRow - 1);
								const rotation = leftRotation + indexInRow * step;
								
								// Округление: отрицательные к меньшему, положительные к большему
								return rotation < 0 ? Math.floor(rotation) : Math.ceil(rotation);
							}
							
							return 0;
						};
						
						// Функция для расчета вертикального смещения карточек
						const calculateVerticalOffset = (indexInRow: number, totalInRow: number): number => {
							if (totalInRow <= 3) return 0; // Для 1-3 карточек без смещения
							
							// Для 4+ карточек: крайние 30px, центральные 0px, остальные равномерно распределены
							if (totalInRow > 3) {
								const bottomOffset = 30; // Крайние карточки опускаются на 30px
								
								if (indexInRow === 0 || indexInRow === totalInRow - 1) {
									return bottomOffset;
								}
								
								// Определяем, сколько карточек в центре (для четного количества - 2, для нечетного - 1)
								const centerCount = totalInRow % 2 === 0 ? 2 : 1;
								const centerStart = Math.floor((totalInRow - centerCount) / 2);
								const centerEnd = centerStart + centerCount;
								
								// Если карточка в центре
								if (indexInRow >= centerStart && indexInRow < centerEnd) {
									return 0;
								}
								
								// Равномерное распределение от крайних к центру
								const distanceFromEdge = indexInRow < centerStart 
									? indexInRow 
									: totalInRow - 1 - indexInRow;
								const maxDistance = centerStart;
								const step = bottomOffset / maxDistance;
								const offset = bottomOffset - distanceFromEdge * step;
								
								// Округление: отрицательные к меньшему, положительные к большему
								return offset < 0 ? Math.floor(offset) : Math.ceil(offset);
							}
							
							return 0;
						};
						
						// Функция для расчета позиций карточек относительно центра контейнера
						// Возвращает массив позиций центров карточек
						const calculateCardPositions = (cardsInRow: number): number[] => {
							const containerCenter = 354 / 2 - 2; // Центр контейнера (ширина 354px) смещен на 2px влево
							
							if (cardsInRow === 1) {
								return [containerCenter];
							} else if (cardsInRow === 2) {
								// Для 2 карточек: -32.5px и +32.5px от центра
								return [containerCenter - 32.5, containerCenter + 32.5];
							} else if (cardsInRow === 3) {
								// Для 3 карточек: -65px, 0px, +65px от центра
								return [containerCenter - 65, containerCenter, containerCenter + 65];
							} else if (cardsInRow === 4) {
								// Для 4 карточек: -100px, -35px, +35px, +100px от центра
								return [containerCenter - 100, containerCenter - 35, containerCenter + 35, containerCenter + 100];
							} else {
								// Для 5+ карточек: крайние ±100px, остальные равномерно распределены
								const leftOffset = -100;
								const rightOffset = 100;
								const step = (rightOffset - leftOffset) / (cardsInRow - 1);
								
								const positions: number[] = [];
								for (let i = 0; i < cardsInRow; i++) {
									const offset = leftOffset + i * step;
									// Округление: отрицательные к меньшему, положительные к большему
									const roundedOffset = offset < 0 ? Math.floor(offset) : Math.ceil(offset);
									positions.push(containerCenter + roundedOffset);
								}
								return positions;
							}
						};
						
						const firstRowPositions = calculateCardPositions(firstRowCards.length);
						const secondRowPositions = calculateCardPositions(secondRowCards.length);
						
						
						
						return (
							<div style={{
								position: 'absolute',
								top: 257,
								left: '50%',
								transform: `translateX(-50%) scale(${showFinalCards ? 1 : 0})`,
								width: 354,
								height: 272,
								display: 'flex',
								flexDirection: 'column',
								gap: 10,
								justifyContent: 'center',
								alignItems: 'center',
								transition: 'transform 400ms ease-out',
								boxSizing: 'border-box',
								zIndex: 10,
							}}>
								{/* Первая строка */}
								<div style={{
									position: 'relative',
									width: '100%',
									height: '130px',
								}}>
									{firstRowCards.map((card, index) => {
										const colors: Color[] = ['red', 'blue', 'gold', 'white'];
										const finalColor = card.finalColor || colors[index % colors.length];
										const rotation = calculateRotation(index, firstRowCards.length);
										const centerX = firstRowPositions[index];
										const verticalOffset = calculateVerticalOffset(index, firstRowCards.length);
										return (
											<div key={`final-card-row1-${card.key || index}`} style={{
												position: 'absolute',
												left: `${centerX}px`,
												top: `${verticalOffset}px`,
												width: '110px',
												height: '130px',
												transform: `translateX(-50%) rotate(${rotation}deg)`,
												transformOrigin: 'center center',
												opacity: finalCardsOpacity,
												transition: 'opacity 200ms ease-out',
											}}>
												<AnimatedCard
													configType={card.configType}
													finalColor={finalColor}
													amount={card.amount}
													startImmediatelySkipped={true}
													disableVerticalOffset={true}
												/>
											</div>
										);
									})}
								</div>
								
								{/* Вторая строка */}
								{secondRowCards.length > 0 && (
									<div style={{
										position: 'relative',
										width: '100%',
										height: '130px',
										top: '-46px',
									}}>
										{secondRowCards.map((card, index) => {
											const colors: Color[] = ['red', 'blue', 'gold', 'white'];
											const finalColor = card.finalColor || colors[(firstRowCount + index) % colors.length];
											const rotation = calculateRotation(index, secondRowCards.length);
											const centerX = secondRowPositions[index];
											const verticalOffset = calculateVerticalOffset(index, secondRowCards.length);
											return (
												<div key={`final-card-row2-${card.key || index}`} style={{
													position: 'absolute',
													left: `${centerX}px`,
													top: `${verticalOffset}px`,
													width: '110px',
													height: '130px',
													transform: `translateX(-50%) rotate(${rotation}deg)`,
													transformOrigin: 'center center',
													opacity: finalCardsOpacity,
													transition: 'opacity 200ms ease-out',
												}}>
													<AnimatedCard
														configType={card.configType}
														finalColor={finalColor}
														amount={card.amount}
														startImmediatelySkipped={true}
														disableVerticalOffset={true}
													/>
												</div>
											);
										})}
									</div>
								)}
							</div>
						);
					})()}
					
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

