import type { ReactElement } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import '../../../../core/fonts';
import { colors } from '../../../../core/app_colors';
import { BoldTitle } from '../../../../core/text_styles';
import AnimatedCard, { type AnimatedCardRef } from '../../../../shared/widgets/AnimatedCard';
import LightEffect from '../../../../shared/widgets/LightEffect';
import basicChestImage from '../../../../assets/chests/basic_chest.png';
import type { PurchaseLootboxResponse } from '../../../../api/game';

interface ChestOpeningProps {
	onClose?: () => void; // Функция для закрытия модалки
	purchaseResult?: PurchaseLootboxResponse; // Результат покупки с сервера (опционально для тестов)
}

type Color = 'red' | 'blue' | 'green';
type ConfigType = 'coins' | 'attack' | 'defence' | 'skills' | 'energy';

interface CardState {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	key: number;
}

// Функция для конвертации selected_gift в CardState
function convertGiftToCardState(gift: PurchaseLootboxResponse['selected_gift']): CardState {
	let configType: ConfigType;
	let amount: string;
	
	if (gift.kind === 'boost') {
		if (gift.boost_id === 1) {
			configType = 'defence';
			amount = '+10';
		} else if (gift.boost_id === 2) {
			configType = 'attack';
			amount = '+15';
		} else {
			configType = 'skills';
			amount = `BOOST #${gift.boost_id}`;
		}
	} else if (gift.kind === 'drop') {
		if (gift.drop_type === 'gold') {
			configType = 'coins';
			amount = `+${gift.amount}`;
		} else if (gift.drop_type === 'essence') {
			configType = 'energy';
			amount = `x${gift.amount}`;
		} else {
			configType = 'coins';
			amount = `+${gift.amount}`;
		}
	} else {
		configType = 'coins';
		amount = '+0';
	}
	
	// Случайный цвет
	const colors: Color[] = ['red', 'blue', 'green'];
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
	const [topBadgeNumber, setTopBadgeNumber] = useState(4);
	const [bottomBadgeNumber, setBottomBadgeNumber] = useState(3);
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
	const animatedCardRef = useRef<AnimatedCardRef>(null); // Ref для AnimatedCard


	const handleStartAnimation = () => {
		// Конвертируем приз с сервера в CardState
		const newCard = convertGiftToCardState(actualPurchaseResult.selected_gift);
		
		// МОМЕНТАЛЬНО возвращаем карточку в центр БЕЗ анимации
		setCardTransition('none');
		setCardMoveLeft(false);
		setShowCardInfo(false);
		
		// Создаем карточку
		setCardState(newCard);
		
		// Добавляем карточку в массив собранных карточек
		setCollectedCards(prev => [...prev, newCard]);
		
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

	// Функция для принудительного завершения всех анимаций
	const skipAllAnimations = () => {
		console.log('*** SKIP ALL ANIMATIONS ***');
		console.log('Таймеров для очистки:', allTimersRef.current.length);
		
		// Очищаем все таймеры
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
		// При skip ВСЕГДА создаем новую карточку в финальном состоянии
		console.log('Создаем новую карточку контента при skip в финальном состоянии');
		setShouldSkipCardAnimation(true);
		handleStartAnimation();
		
		// Сбрасываем флаг после использования
		setTimeout(() => setShouldSkipCardAnimation(false), 100);
		
		// При skip карточка сразу сдвинута влево и информация показана
		setCardMoveLeft(true);
		setShowCardInfo(true);
		
		// Устанавливаем финальные состояния сундука
		setChestScale(1.0);
		setChestRotation(0);
		setChestOffset(0);
		
		// При skip: меняем карточки местами МГНОВЕННО (как в обычной анимации)
		// Уменьшаем цифру на 2 у карточки, которая окажется снизу (ДО смены флага)
		if (isTopBadgeOnTop) {
			console.log('Уменьшаем topBadgeNumber на 2 (она окажется снизу)');
			setTopBadgeNumber(prev => Math.max(0, prev - 2));
		} else {
			console.log('Уменьшаем bottomBadgeNumber на 2 (она окажется снизу)');
			setBottomBadgeNumber(prev => Math.max(0, prev - 2));
		}
		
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
		
		// Меняем флаг
		setIsTopBadgeOnTop(newIsTopBadgeOnTop);
		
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
			if (isTopBadgeOnTop) {
				console.log('Уменьшаем topBadgeNumber на 2');
				setTopBadgeNumber(prev => Math.max(0, prev - 2));
			} else {
				console.log('Уменьшаем bottomBadgeNumber на 2');
				setBottomBadgeNumber(prev => Math.max(0, prev - 2));
			}
			
			// Меняем флаг: теперь другая карточка сверху
			console.log('Меняем isTopBadgeOnTop:', isTopBadgeOnTop, '->', !isTopBadgeOnTop);
			setIsTopBadgeOnTop(!isTopBadgeOnTop);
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
		setTopBadgeNumber(4);
		setBottomBadgeNumber(3);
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
		if (isShakingRef.current) {
			isShakingRef.current = false;
			setTriggerFade(true);
			
			// Возвращаем rotation в 0 если нужно
			setChestRotation(0);
			setChestTransition('transform 100ms ease-in-out');
			
			// Последовательность анимаций
			const t1 = window.setTimeout(() => {
				// 1. Увеличиваться до 110%
				setChestTransition('transform 200ms ease-in-out');
				setChestScale(1.1);
			}, 100);
			allTimersRef.current.push(t1);
			
			const t2 = window.setTimeout(() => {
				// 2. Уменьшается до 90%
				setChestScale(0.9);
			}, 300);
			allTimersRef.current.push(t2);
			
			const t3 = window.setTimeout(() => {
				// 3. Увеличивается до 120%
				setChestScale(1.2);
			}, 500);
			allTimersRef.current.push(t3);
			
			const t4 = window.setTimeout(() => {
				// 4. Уменьшается до 100%
				setChestScale(1.0);
			}, 700);
			allTimersRef.current.push(t4);
			
			// 5. Покачивается из стороны в сторону (6 раз по 50мс = 300мс)
			const t5 = window.setTimeout(() => {
				setChestTransition('transform 50ms ease-in-out');
				setChestRotation(-15);
			}, 900);
			allTimersRef.current.push(t5);
			
			const t6 = window.setTimeout(() => {
				setChestRotation(0);
			}, 950);
			allTimersRef.current.push(t6);
			
			const t7 = window.setTimeout(() => {
				setChestRotation(15);
			}, 1000);
			allTimersRef.current.push(t7);
			
			const t8 = window.setTimeout(() => {
				setChestRotation(0);
			}, 1050);
			allTimersRef.current.push(t8);
			
			const t9 = window.setTimeout(() => {
				setChestRotation(-15);
			}, 1100);
			allTimersRef.current.push(t9);
			
			const t10 = window.setTimeout(() => {
				setChestRotation(0);
			}, 1150);
			allTimersRef.current.push(t10);
			
			// 6-9. Финальная часть анимации
			const t11 = window.setTimeout(() => {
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
							{/* content-type */}
							<div style={{
								position: 'absolute',
								top: 0,
								left: 0,
								...BoldTitle(),
								fontSize: 24,
								color: colors.white,
							} as React.CSSProperties}>
								{cardState.configType}
							</div>
							
							{/* count */}
							<div style={{
								position: 'absolute',
								top: 28,
								left: 0,
								...BoldTitle(),
								fontSize: 14,
								color: colors.white,
							} as React.CSSProperties}>
								{cardState.amount}
							</div>
							
							{/* your value */}
							<div style={{
								position: 'absolute',
								top: 72,
								left: 0,
								...BoldTitle(),
								fontSize: 12,
								color: colors.white,
							} as React.CSSProperties}>
								your value:
							</div>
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
								src={basicChestImage} 
								alt="Basic Chest" 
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

