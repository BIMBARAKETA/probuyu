import type { ReactElement } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import { colors } from '../../../../core/app_colors';
import AnimatedCard, { type AnimatedCardRef } from '../../../../shared/widgets/AnimatedCard';

type ConfigType = 'coins' | 'attack' | 'defence' | 'talent points' | 'xp points' | 'fraction points' | 'stars' | 'attack boost' | 'defence boost' | 'gold production boost' | 'xp production boost';
type Color = 'red' | 'blue' | 'gold' | 'white';

export interface BundleCardState {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	key: number;
	isBundleLevel1?: boolean;
	isBundleLevel2?: boolean;
}

interface BundleCardsProps {
	bundleCards: BundleCardState[];
	showCardInfo: boolean;
	hideCards: boolean;
	allTimersRef: React.MutableRefObject<number[]>;
	triggerMoveBundleLevel2Card?: React.MutableRefObject<(() => void) | null>; // Ref для функции перемещения bundle карточки 2 уровня
	hasBundleLevel2CardNotMovedRef?: React.MutableRefObject<(() => boolean) | null>; // Ref для функции проверки, есть ли bundle карточка 2 уровня и не перемещена ли она
	bundleLevel2Cards?: BundleCardState[]; // Массив из 4 карточек для bundle карточки 2 уровня
	skipBundleAnimationRef?: React.MutableRefObject<(() => void) | null>; // Ref для функции скипа bundle анимации
	isBundleLevel2AnimatingRef?: React.MutableRefObject<(() => boolean) | null>; // Ref для функции проверки, идет ли анимация bundle 2 уровня
	onBundleLevel2AnimationComplete?: () => void; // Callback, вызываемый после завершения анимации bundle 2 уровня
	onBundleLevel2AnimationStageComplete?: () => void; // Callback, вызываемый сразу после установки финального состояния bundle 2 уровня (до анимации текстов)
}

export default function BundleCards({ bundleCards, showCardInfo, hideCards, allTimersRef, triggerMoveBundleLevel2Card, hasBundleLevel2CardNotMovedRef, bundleLevel2Cards = [], skipBundleAnimationRef, isBundleLevel2AnimatingRef, onBundleLevel2AnimationComplete, onBundleLevel2AnimationStageComplete }: BundleCardsProps): ReactElement {
	// Типы контента для карточек - разделены на обычные и бусты
	const regularTypes: ConfigType[] = ['coins', 'attack', 'defence', 'talent points', 'xp points', 'fraction points', 'stars'];
	const boostTypes: ConfigType[] = ['attack boost', 'defence boost', 'gold production boost', 'xp production boost'];
	
	// Флаг, что нужно показать карточки из bundleLevel2Cards под bundle карточкой 2 уровня
	// Объявляем до использования в useMemo
	const [showBundleLevel2Cards, setShowBundleLevel2Cards] = useState(false);
	
	// Функция для суммирования всех одинаковых карточек из обоих уровней
	const sumAllCards = React.useMemo(() => {
		// Собираем все карточки из обоих уровней (исключаем bundleLevel2 карточки из bundleCards, так как они не имеют контента)
		const cardsToSum = [
			...bundleCards.filter((bundleCard) => !bundleCard.isBundleLevel2),
			...(showBundleLevel2Cards ? bundleLevel2Cards : [])
		];
		
		const summed: { [key: string]: { configType: ConfigType; amount: number; finalColor: Color } } = {};
		
		cardsToSum.forEach(card => {
			const key = card.configType;
			if (!summed[key]) {
				summed[key] = {
					configType: card.configType,
					amount: 0,
					finalColor: card.finalColor
				};
			}
			// Извлекаем число из amount (например, "+100" -> 100, "50%" -> 50)
			const amountMatch = card.amount.match(/([+-]?\d+)/);
			if (amountMatch) {
				summed[key].amount += parseInt(amountMatch[1], 10);
			}
		});
		
		// Преобразуем обратно в массив BundleCardState
		// Используем стабильные ключи на основе configType, чтобы они не менялись при пересчете
		const result = Object.values(summed).map((item) => {
			const isBoost = boostTypes.includes(item.configType);
			const amountStr = isBoost ? `${item.amount}%` : `+${item.amount}`;
			// Используем хеш от configType для стабильного ключа
			// Используем один и тот же ключ для bundle 1 и 2 уровня, чтобы scale сохранялся
			const keyString = `bundle_${item.configType}`;
			// Простой хеш для создания числового ключа
			let stableKey = 0;
			for (let i = 0; i < keyString.length; i++) {
				stableKey = ((stableKey << 5) - stableKey) + keyString.charCodeAt(i);
				stableKey = stableKey & stableKey; // Преобразуем в 32-битное число
			}
			return {
				configType: item.configType,
				finalColor: item.finalColor,
				amount: amountStr,
				key: stableKey,
				isBundleLevel1: true
			} as BundleCardState;
		});
		
		// Добавляем "+1 extra bundle" если есть bundle карточка 2 уровня
		const hasBundleLevel2 = bundleCards.some(card => card.isBundleLevel2 === true);
		if (hasBundleLevel2) {
			// Создаем стабильный ключ для bundle карточки
			const bundleKeyString = 'bundle_level2_card';
			let bundleKey = 0;
			for (let i = 0; i < bundleKeyString.length; i++) {
				bundleKey = ((bundleKey << 5) - bundleKey) + bundleKeyString.charCodeAt(i);
				bundleKey = bundleKey & bundleKey;
			}
			
			result.push({
				configType: 'coins',
				finalColor: 'gold',
				amount: '+1 extra bundle',
				key: bundleKey,
				isBundleLevel1: true
			} as BundleCardState);
		}
		
		return result;
	}, [bundleCards, bundleLevel2Cards, showBundleLevel2Cards, boostTypes]);
	
	// Функция для суммирования карточек из bundleLevel2Cards
	const sumBundleLevel2Cards = React.useMemo(() => {
		const summed: { [key: string]: { configType: ConfigType; amount: number; finalColor: Color } } = {};
		
		bundleLevel2Cards.forEach(card => {
			const key = card.configType;
			if (!summed[key]) {
				summed[key] = {
					configType: card.configType,
					amount: 0,
					finalColor: card.finalColor
				};
			}
			// Извлекаем число из amount (например, "+100" -> 100, "50%" -> 50)
			const amountMatch = card.amount.match(/([+-]?\d+)/);
			if (amountMatch) {
				summed[key].amount += parseInt(amountMatch[1], 10);
			}
		});
		
		// Преобразуем обратно в массив BundleCardState
		return Object.values(summed).map((item, index) => {
			const isBoost = boostTypes.includes(item.configType);
			const amountStr = isBoost ? `${item.amount}%` : `+${item.amount}`;
			return {
				configType: item.configType,
				finalColor: item.finalColor,
				amount: amountStr,
				key: Date.now() + index + 10000, // Добавляем большое число, чтобы ключи не пересекались с sumAllCards
				isBundleLevel1: true
			} as BundleCardState;
		});
	}, [bundleLevel2Cards, boostTypes]);
	
	const [bundleAnimationStage, setBundleAnimationStage] = useState<'first-only' | 'all-together' | 'final'>('all-together');
	const bundleFirstCardRef = useRef<AnimatedCardRef>(null);
	const [bundleTitleScale, setBundleTitleScale] = useState(0);
	const [bundleExtraCardsScale, setBundleExtraCardsScale] = useState(0);
	const [bundleCardScales, setBundleCardScales] = useState<{ [key: number]: number }>({});
	// Текст заголовка (Lucky Bundle / Lucky Bundle X2)
	const [bundleTitleText, setBundleTitleText] = useState('Lucky Bundle');
	const [cardsRisen, setCardsRisen] = useState(false); // Флаг, что карточки поднялись
	// Этап перемещения bundle карточек 1 уровня в финальные позиции
	// 0 - начальная позиция (все вместе после подъема)
	// 1 - карточки 0 и 1 перемещаются в позицию 1-й карточки, карточки 2 и 3 перемещаются в позицию 2-й карточки
	// 2 - карточки 0 и 3 перемещаются в свои финальные позиции
	const [bundleCardsMoveStage, setBundleCardsMoveStage] = useState(0);
	// Индекс bundle карточки 2 уровня, которая должна переместиться на позицию 4-й карточки
	const [bundleLevel2CardMovingIndex, setBundleLevel2CardMovingIndex] = useState<number | null>(null);
	// Этап движения bundle карточки 2 уровня по дуге (0 - начальная, 1 - позиция 2-й карточки, 2 - позиция 3-й карточки, 3 - позиция 4-й карточки)
	const [bundleLevel2CardMovementStage, setBundleLevel2CardMovementStage] = useState<number>(0);
	// Ref для отслеживания, был ли уже вызван onBundleLevel2AnimationStageComplete
	const bundleLevel2StageCompleteCalledRef = React.useRef(false);
	// Индексы карточек, которые должны исчезнуть (2-я, 3-я и 4-я карточки)
	const [card2DisappearingIndex, setCard2DisappearingIndex] = useState<number | null>(null); // 2-я карточка (index 1)
	const [card3DisappearingIndex, setCard3DisappearingIndex] = useState<number | null>(null); // 3-я карточка (index 2)
	const [card4DisappearingIndex, setCard4DisappearingIndex] = useState<number | null>(null); // 4-я карточка (index 3)
	// Scale для исчезающих карточек (используется только для определения opacity)
	const [card2Scale, setCard2Scale] = useState(1);
	const [card3Scale, setCard3Scale] = useState(1);
	const [card4Scale, setCard4Scale] = useState(1);
	// Scale для анимации bundle карточки 2 уровня после перемещения
	const [bundleLevel2CardScale, setBundleLevel2CardScale] = useState(1);
	// Opacity для анимации появления карточек из bundleLevel2Cards
	const [bundleLevel2CardsOpacity, setBundleLevel2CardsOpacity] = useState(0);
	// Scale для анимации карточек из bundleLevel2Cards (повторяют анимацию bundle карточки, но в последней фазе до 100%)
	const [bundleLevel2CardsScale, setBundleLevel2CardsScale] = useState(1);
	// Этап перемещения карточек из bundleLevel2Cards в финальные позиции
	// 0 - начальная позиция (все в позиции bundle карточки 2 уровня)
	// 1 - четвертая карточка остается, остальные 3 перемещаются на позицию третьей
	// 2 - четвертая и третья остаются, остальные 2 перемещаются на позицию второй
	// 3 - все кроме первой остаются на своих местах, первая перемещается в свою позицию
	const [bundleLevel2CardsMoveStage, setBundleLevel2CardsMoveStage] = useState(0);
	// Флаг для отключения transition при скипе
	const [skipTransitionDisabled, setSkipTransitionDisabled] = useState(false);
	
	// Функция для запуска перемещения bundle карточки 2 уровня
	const moveBundleLevel2Card = React.useCallback(() => {
		if (bundleAnimationStage === 'final' && bundleLevel2CardMovingIndex === null) {
			// Сбрасываем ref для отслеживания вызова callback при начале новой анимации
			bundleLevel2StageCompleteCalledRef.current = false;
			// Находим индекс bundle карточки 2 уровня
			const bundleLevel2Index = bundleCards.findIndex(card => card.isBundleLevel2 === true);
			if (bundleLevel2Index !== -1) {
				setBundleLevel2CardMovingIndex(bundleLevel2Index);
				setBundleLevel2CardMovementStage(0); // Начинаем с этапа 0
				
				// Движение по дуге: проходим через позиции 2-й, 3-й и 4-й карточек
				// Используем минимальные задержки для плавного движения без пауз
				// Этап 1: перемещение на позицию 2-й карточки
				const stage1Timer = window.setTimeout(() => {
					setBundleLevel2CardMovementStage(1);
					
					// Этап 2: перемещение на позицию 3-й карточки (сразу после начала transition этапа 1)
					const stage2Timer = window.setTimeout(() => {
						setBundleLevel2CardMovementStage(2);
						
						// Этап 3: перемещение на позицию 4-й карточки (сразу после начала transition этапа 2)
						const stage3Timer = window.setTimeout(() => {
							setBundleLevel2CardMovementStage(3);
						}, 200); // 200ms - длительность transition
						allTimersRef.current.push(stage3Timer);
					}, 200); // 200ms - длительность transition
					allTimersRef.current.push(stage2Timer);
				}, 0); // Начинаем сразу
				allTimersRef.current.push(stage1Timer);
				
				// Запускаем исчезновение 2-й карточки (index 1) через 200ms
				const card2Timer = window.setTimeout(() => {
					setCard2DisappearingIndex(1);
					setCard2Scale(0);
				}, 200);
				allTimersRef.current.push(card2Timer);
				
				// Запускаем исчезновение 3-й карточки (index 2) через 400ms
				const card3Timer = window.setTimeout(() => {
					setCard3DisappearingIndex(2);
					setCard3Scale(0);
				}, 400);
				allTimersRef.current.push(card3Timer);
				
				// Запускаем исчезновение 4-й карточки (index 3) через 600ms
				const card4Timer = window.setTimeout(() => {
					setCard4DisappearingIndex(3);
					setCard4Scale(0);
				}, 600);
				allTimersRef.current.push(card4Timer);
				
				// После завершения перемещения (600ms) показываем карточки из bundleLevel2Cards и запускаем анимацию масштабирования
				const scaleAnimationTimer = window.setTimeout(() => {
					// Сначала скрываем все старые карточки из bundleCards (используем текущие ключи из bundleCardScales)
					// Получаем все ключи из текущего sumAllCards (до включения bundleLevel2Cards)
					const currentSumAllCards = sumAllCards; // sumAllCards еще не включает bundleLevel2Cards, так как showBundleLevel2Cards еще false
					currentSumAllCards.forEach(card => {
						setBundleCardScales(prev => {
							const newScales = { ...prev };
							newScales[card.key] = 0;
							return newScales;
						});
					});
					
					// Затем показываем карточки из bundleLevel2Cards
					setShowBundleLevel2Cards(true);
					setBundleLevel2CardsOpacity(1);
					
					// Запускаем анимацию изменения текста "Lucky Bundle"
					// 1. Уменьшаем до 50%
					setBundleTitleScale(0.5);
					
					// 2. Увеличиваем до 125% и меняем текст на "Lucky Bundle X2" (через 200ms)
					const titleChangeTimer = window.setTimeout(() => {
						setBundleTitleScale(1.25);
						setBundleTitleText('Lucky Bundle X2');
						
						// 3. Уменьшаем до 100% (через 200ms)
						const titleFinalTimer = window.setTimeout(() => {
							setBundleTitleScale(1.0);
							
							// 4. После этого обновляем описания для bundle 2 уровня
							// Не запускаем анимацию здесь - она будет запущена после завершения перемещения карточек
						}, 200);
						allTimersRef.current.push(titleFinalTimer);
					}, 200);
					allTimersRef.current.push(titleChangeTimer);
					
					// Затем запускаем анимацию масштабирования bundle карточки 2 уровня и карточек из bundleLevel2Cards
					// 1. Увеличиваем до 125%
					setBundleLevel2CardScale(1.25);
					setBundleLevel2CardsScale(1.25);
					
					// 2. Уменьшаем до 75% (через 200ms)
					const scale2Timer = window.setTimeout(() => {
						setBundleLevel2CardScale(0.75);
						setBundleLevel2CardsScale(0.75);
						
						// 3. Увеличиваем до 150% (через 200ms)
						const scale3Timer = window.setTimeout(() => {
							setBundleLevel2CardScale(1.5);
							setBundleLevel2CardsScale(1.5);
							
							// 4. Уменьшаем до 0 (через 200ms)
							const scale4Timer = window.setTimeout(() => {
								setBundleLevel2CardScale(0);
								setBundleLevel2CardsScale(0); // Карточки тоже уменьшаются до 0
								
								// 5. Карточки из bundleLevel2Cards увеличиваются до 100% (через 200ms)
								const scale5Timer = window.setTimeout(() => {
									setBundleLevel2CardsScale(1); // Карточки увеличиваются до 100%
									
									// 6. После увеличения до 100% начинаем поэтапное перемещение (через 200ms)
									// Этап 1: четвертая карточка остается, остальные 3 перемещаются на позицию третьей
									const moveStage1Timer = window.setTimeout(() => {
										setBundleLevel2CardsMoveStage(1);
										
										// Этап 2: четвертая и третья остаются, остальные 2 перемещаются на позицию второй (через 200ms)
										const moveStage2Timer = window.setTimeout(() => {
											setBundleLevel2CardsMoveStage(2);
											
											// Этап 3: все кроме первой остаются на своих местах, первая перемещается в свою позицию (через 200ms)
											const moveStage3Timer = window.setTimeout(() => {
												setBundleLevel2CardsMoveStage(3);
												
												// Вызываем callback сразу после установки финального состояния (до анимации текстов)
												// Это позволяет уменьшить realGiftIndex до того, как пользователь кликнет для очистки bundle карточек
												// Проверяем, не был ли уже вызван callback (чтобы избежать двойного вызова)
												if (onBundleLevel2AnimationStageComplete && !bundleLevel2StageCompleteCalledRef.current) {
													bundleLevel2StageCompleteCalledRef.current = true;
													onBundleLevel2AnimationStageComplete();
												}
												
												// После завершения перемещения запускаем анимацию текстов для bundle 2 уровня
												// Анимируем все карточки из sumAllCards (они уже включают bundleLevel2Cards после суммирования)
												// Используем двойной setTimeout для гарантии, что sumAllCards обновился
												setTimeout(() => {
													setTimeout(() => {
														const regularCards = sumAllCards.filter(card => regularTypes.includes(card.configType));
														const boostCards = sumAllCards.filter(card => boostTypes.includes(card.configType));
														const allCards = [...regularCards, ...boostCards];
														
														// Анимируем все карточки из sumAllCards для bundle 2 уровня
														// Анимируем все карточки заново, чтобы показать обновленные суммы
														allCards.forEach((card, cardIndex) => {
															const cardScaleTimer1 = window.setTimeout(() => {
																setBundleCardScales(prev => {
																	const newScales = { ...prev };
																	newScales[card.key] = 1.5;
																	return newScales;
																});
																
																const cardScaleTimer2 = window.setTimeout(() => {
																	setBundleCardScales(prev => {
																		const newScales = { ...prev };
																		newScales[card.key] = 1.0;
																		return newScales;
																	});
																}, 200);
																allTimersRef.current.push(cardScaleTimer2);
															}, cardIndex * 100); // Задержка для каждой карточки
															allTimersRef.current.push(cardScaleTimer1);
														});
														
														// Вызываем callback после завершения анимации bundle 2 уровня
														// Задержка должна быть достаточной для завершения всех анимаций
														const maxDelay = allCards.length * 100 + 200; // Максимальная задержка для последней карточки
														const callbackTimer = window.setTimeout(() => {
															if (onBundleLevel2AnimationComplete) {
																onBundleLevel2AnimationComplete();
															}
														}, maxDelay);
														allTimersRef.current.push(callbackTimer);
													}, 0);
												}, 0);
											}, 200);
											allTimersRef.current.push(moveStage3Timer);
										}, 200);
										allTimersRef.current.push(moveStage2Timer);
									}, 200);
									allTimersRef.current.push(moveStage1Timer);
								}, 200);
								allTimersRef.current.push(scale5Timer);
							}, 200);
							allTimersRef.current.push(scale4Timer);
						}, 200);
						allTimersRef.current.push(scale3Timer);
					}, 200);
					allTimersRef.current.push(scale2Timer);
				}, 600); // После завершения перемещения
				allTimersRef.current.push(scaleAnimationTimer);
				
			}
		}
	}, [bundleAnimationStage, bundleLevel2CardMovingIndex, bundleCards, allTimersRef, bundleLevel2Cards, sumBundleLevel2Cards, regularTypes, boostTypes]);
	
	// Функция для проверки, есть ли bundle карточка 2 уровня и не перемещена ли она
	const hasBundleLevel2CardNotMoved = React.useCallback(() => {
		const hasBundleLevel2Card = bundleCards.some(card => card.isBundleLevel2 === true);
		return hasBundleLevel2Card && bundleAnimationStage === 'final' && bundleLevel2CardMovingIndex === null;
	}, [bundleCards, bundleAnimationStage, bundleLevel2CardMovingIndex]);
	
	// Функция для проверки, идет ли анимация bundle 2 уровня
	const isBundleLevel2Animating = React.useCallback(() => {
		// Анимация идет, если:
		// 1. bundleLevel2CardMovingIndex !== null (карточка 2 уровня перемещается)
		// 2. ИЛИ showBundleLevel2Cards === true, но bundleLevel2CardsMoveStage < 3 (карточки еще перемещаются)
		// После завершения всех анимаций: bundleLevel2CardMovingIndex === null и bundleLevel2CardsMoveStage === 3
		// bundleLevel2CardScale === 0 означает, что карточка скрыта, но это не значит, что анимация еще идет
		const isAnimating = bundleLevel2CardMovingIndex !== null || 
		                    (showBundleLevel2Cards && bundleLevel2CardsMoveStage < 3);
		
		// Для отладки
		if (showBundleLevel2Cards && bundleLevel2CardsMoveStage === 3 && bundleLevel2CardMovingIndex === null) {
		}
		
		return isAnimating;
	}, [bundleLevel2CardMovingIndex, showBundleLevel2Cards, bundleLevel2CardsMoveStage]);
	
	// Функция для скипа bundle анимаций
	const skipBundleAnimation = React.useCallback(() => {
		// console.log('*** SKIP BUNDLE ANIMATION ***');
		
		// Очищаем все таймеры bundle анимаций
		allTimersRef.current.forEach(timer => clearTimeout(timer));
		allTimersRef.current = [];
		
		// Если мы на этапе bundle 1 уровня (не final)
		if (bundleAnimationStage !== 'final') {
			// Отключаем transition для мгновенного перемещения карточек
			setSkipTransitionDisabled(true);
			
			// Устанавливаем финальное состояние для bundle 1 уровня
			setBundleAnimationStage('final');
			setBundleCardsMoveStage(2); // Финальная позиция карточек
			setCardsRisen(true);
			setBundleTitleScale(1.0);
			setBundleExtraCardsScale(1.0);
			
			// Сбрасываем флаг анимации текстов, чтобы она могла запуститься
			textAnimationStartedRef.current = false;
			
			// Используем setTimeout для гарантии, что sumAllCards обновился
			setTimeout(() => {
				// Используем sumAllCards, который уже вычислен (без bundleLevel2Cards, так как showBundleLevel2Cards еще false)
				// Устанавливаем scale для всех карточек из sumAllCards
				const regularCards = sumAllCards.filter(card => regularTypes.includes(card.configType));
				const boostCards = sumAllCards.filter(card => boostTypes.includes(card.configType));
				const allCards = [...regularCards, ...boostCards];
				
				const finalScales: { [key: number]: number } = {};
				allCards.forEach(card => {
					finalScales[card.key] = 1.0;
				});
				setBundleCardScales(finalScales);
				// Помечаем, что scale установлены, чтобы не запускать анимацию
				textAnimationStartedRef.current = true;
				
				// Включаем transition обратно после небольшой задержки
				setTimeout(() => {
					setSkipTransitionDisabled(false);
				}, 0);
			}, 0);
		} else if (bundleAnimationStage === 'final') {
			// Если мы на этапе bundle 2 уровня (final и идет анимация bundle 2 уровня)
			// Проверяем, идет ли анимация bundle 2 уровня
			const isBundleLevel2Animating = bundleLevel2CardMovingIndex !== null || 
			                                (showBundleLevel2Cards && bundleLevel2CardsMoveStage < 3);
			
			if (isBundleLevel2Animating) {
				// Отключаем transition для мгновенного перемещения карточек
				setSkipTransitionDisabled(true);
				
				// Если bundle карточка 2 уровня еще не начала перемещаться, начинаем её перемещение
				if (bundleLevel2CardMovingIndex === null) {
					const bundleLevel2Index = bundleCards.findIndex(card => card.isBundleLevel2 === true);
					if (bundleLevel2Index !== -1) {
						setBundleLevel2CardMovingIndex(bundleLevel2Index);
					}
				}
				
				// Устанавливаем финальное состояние для bundle 2 уровня
				setBundleLevel2CardMovementStage(3); // Финальная позиция bundle карточки 2 уровня
				setCard2DisappearingIndex(1);
				setCard3DisappearingIndex(2);
				setCard4DisappearingIndex(3);
				setCard2Scale(0);
				setCard3Scale(0);
				setCard4Scale(0);
				
				// Показываем карточки из bundleLevel2Cards
				setShowBundleLevel2Cards(true);
				setBundleLevel2CardsOpacity(1);
				setBundleLevel2CardsScale(1);
				setBundleLevel2CardsMoveStage(3); // Финальная позиция карточек bundle 2 уровня
				
				// Устанавливаем финальное состояние для bundle карточки 2 уровня
				setBundleLevel2CardScale(0);
				
				// Устанавливаем финальное состояние для заголовка
				setBundleTitleScale(1.0);
				setBundleTitleText('Lucky Bundle X2');
				
				// Вызываем callback сразу после установки финального состояния (до установки scale карточек)
				// Это позволяет уменьшить realGiftIndex до того, как пользователь кликнет для очистки bundle карточек
				// Проверяем, не был ли уже вызван callback (чтобы избежать двойного вызова)
				if (onBundleLevel2AnimationStageComplete && !bundleLevel2StageCompleteCalledRef.current) {
					bundleLevel2StageCompleteCalledRef.current = true;
					onBundleLevel2AnimationStageComplete();
				}
				
				// Скрываем старые карточки из bundleCards (устанавливаем scale в 0)
				// Используем текущий sumAllCards (до включения bundleLevel2Cards)
				const currentSumAllCards = sumAllCards;
				currentSumAllCards.forEach(card => {
					setBundleCardScales(prev => {
						const newScales = { ...prev };
						newScales[card.key] = 0;
						return newScales;
					});
				});
				
				// Используем двойной setTimeout для гарантии, что sumAllCards обновился (включая bundleLevel2Cards после установки showBundleLevel2Cards)
				setTimeout(() => {
					setTimeout(() => {
						// Устанавливаем scale для всех карточек из sumAllCards (которые теперь включают bundleLevel2Cards)
						const regularCards = sumAllCards.filter(card => regularTypes.includes(card.configType));
						const boostCards = sumAllCards.filter(card => boostTypes.includes(card.configType));
						const allCards = [...regularCards, ...boostCards];
						
						const finalScales: { [key: number]: number } = {};
						allCards.forEach(card => {
							finalScales[card.key] = 1.0;
						});
						setBundleCardScales(finalScales);
						
						// Вызываем callback после завершения скипа bundle 2 уровня
						if (onBundleLevel2AnimationComplete) {
							onBundleLevel2AnimationComplete();
						}
						
						// Включаем transition обратно после небольшой задержки
						setTimeout(() => {
							setSkipTransitionDisabled(false);
						}, 0);
					}, 0);
				}, 0);
			}
		}
		
	}, [bundleAnimationStage, bundleLevel2CardMovingIndex, showBundleLevel2Cards, sumAllCards, regularTypes, boostTypes, allTimersRef]);
	
	// Экспортируем функции через ref, если они переданы
	React.useEffect(() => {
		if (triggerMoveBundleLevel2Card) {
			// Сохраняем функцию в ref родительского компонента
			triggerMoveBundleLevel2Card.current = moveBundleLevel2Card;
		}
		if (hasBundleLevel2CardNotMovedRef) {
			// Сохраняем функцию проверки в ref родительского компонента
			hasBundleLevel2CardNotMovedRef.current = hasBundleLevel2CardNotMoved;
		}
		if (skipBundleAnimationRef) {
			// Сохраняем функцию скипа в ref родительского компонента
			skipBundleAnimationRef.current = skipBundleAnimation;
		}
		if (isBundleLevel2AnimatingRef) {
			// Сохраняем функцию проверки анимации bundle 2 уровня в ref родительского компонента
			isBundleLevel2AnimatingRef.current = isBundleLevel2Animating;
		}
	}, [moveBundleLevel2Card, triggerMoveBundleLevel2Card, hasBundleLevel2CardNotMoved, hasBundleLevel2CardNotMovedRef, skipBundleAnimation, skipBundleAnimationRef, isBundleLevel2Animating, isBundleLevel2AnimatingRef]);

	// Подъем карточек на этапе 'all-together' (через 50ms, как в AnimatedCard)
	useEffect(() => {
		if (bundleCards.length === 4 && bundleAnimationStage === 'all-together' && !cardsRisen) {
			const riseTimer = window.setTimeout(() => {
				setCardsRisen(true);
			}, 50);
			allTimersRef.current.push(riseTimer);
		}
	}, [bundleCards.length, bundleAnimationStage, cardsRisen, allTimersRef]);

	// Переход в финальное состояние сразу после появления контента (3750ms)
	useEffect(() => {
		if (bundleCards.length === 4) {
			const moveToFinalPositionsTimer = window.setTimeout(() => {
				setBundleAnimationStage('final');
				// Начинаем этап 1 перемещения: карточки 0 и 1 в позицию 1-й, карточки 2 и 3 в позицию 2-й
				setBundleCardsMoveStage(1);
				
				// Этап 2: карточки 0 и 3 перемещаются в свои финальные позиции (через 300ms)
				const stage2Timer = window.setTimeout(() => {
					setBundleCardsMoveStage(2);
				}, 300);
				allTimersRef.current.push(stage2Timer);
			}, 3750);
			allTimersRef.current.push(moveToFinalPositionsTimer);
		}
	}, [bundleCards.length, allTimersRef]);

	// Флаг для отслеживания, была ли запущена анимация текстов
	const textAnimationStartedRef = React.useRef(false);
	
	// Анимация текстов при переходе в финальное состояние
	useEffect(() => {
		if (bundleAnimationStage === 'final' && bundleCards.length === 4) {
			// Если scale еще не установлены - запускаем анимацию
			if (!textAnimationStartedRef.current) {
				// Помечаем, что анимация запущена
				textAnimationStartedRef.current = true;
				
				setBundleTitleScale(0);
				setBundleExtraCardsScale(0);
				setBundleCardScales({});

				const titleTimer1 = window.setTimeout(() => {
					setBundleTitleScale(1.5);
				}, 0);
				allTimersRef.current.push(titleTimer1);

				const titleTimer2 = window.setTimeout(() => {
					setBundleTitleScale(1.0);
				}, 200);
				allTimersRef.current.push(titleTimer2);

				const extraCardsTimer1 = window.setTimeout(() => {
					setBundleExtraCardsScale(1.5);
				}, 400);
				allTimersRef.current.push(extraCardsTimer1);

				const extraCardsTimer2 = window.setTimeout(() => {
					setBundleExtraCardsScale(1.0);
				}, 600);
				allTimersRef.current.push(extraCardsTimer2);

				// Анимация для суммированных карточек
				sumAllCards.forEach((card, index) => {
					const startDelay = 800 + index * 200;
					
					const cardTimer1 = window.setTimeout(() => {
						setBundleCardScales(prev => {
							const newScales = { ...prev };
							newScales[card.key] = 1.5;
							return newScales;
						});
					}, startDelay);
					allTimersRef.current.push(cardTimer1);

					const cardTimer2 = window.setTimeout(() => {
						setBundleCardScales(prev => {
							const newScales = { ...prev };
							newScales[card.key] = 1.0;
							return newScales;
						});
					}, startDelay + 200);
					allTimersRef.current.push(cardTimer2);
				});
			}
			// Убираем else блок - анимация для bundle 2 уровня будет запущена после завершения перемещения карточек
		}
	}, [bundleAnimationStage, bundleCards.length, allTimersRef, sumAllCards, regularTypes, boostTypes]);


	if (bundleCards.length !== 4) {
		return <></>;
	}

	return (
		<>
			{/* Контейнер для обрезки bundle карточек */}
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
				{bundleCards.map((bundleCard, index) => {
					// Для bundle карточки 2 уровня z-index должен быть больше, чем у карточек из bundleLevel2Cards (10-13)
					const zIndex = bundleCard.isBundleLevel2 === true ? 20 : bundleCards.length - index;
					
					// Если это bundle карточка 2 уровня, которая должна переместиться на позицию 4-й карточки
					const isMovingToCard4Position = bundleLevel2CardMovingIndex === index && bundleCard.isBundleLevel2 === true;
					
					// Наклон карточек в финальном положении
					// Карточка 0 (index 0): -50°, карточка 1 (index 1): -15°, карточка 2 (index 2): 15°, карточка 3 (index 3): 50°
					// Если bundle карточка 2 уровня перемещается, она меняет rotation в зависимости от этапа движения
					let rotation = 0;
					if (bundleAnimationStage === 'final') {
						if (isMovingToCard4Position) {
							// Rotation меняется по мере движения: -50° -> -15° -> 15° -> 50°
							if (bundleLevel2CardMovementStage === 0) {
								rotation = -50; // Начальная позиция (карточка 0)
							} else if (bundleLevel2CardMovementStage === 1) {
								rotation = -15; // Позиция 2-й карточки
							} else if (bundleLevel2CardMovementStage === 2) {
								rotation = 15; // Позиция 3-й карточки
							} else {
								rotation = 50; // Финальная позиция (4-я карточка)
							}
						} else {
							// Поэтапное перемещение bundle карточек 1 уровня
							if (bundleCardsMoveStage === 0) {
								// Этап 0: все карточки без наклона
								rotation = 0;
							} else if (bundleCardsMoveStage === 1) {
								// Этап 1: карточки 0 и 1 в позиции 1-й карточки (-15°), карточки 2 и 3 в позиции 2-й карточки (15°)
								rotation = (index === 0 || index === 1) ? -15 : 15;
							} else {
								// Этап 2: финальные наклоны
								rotation = index === 0 ? -50 : index === 1 ? -15 : index === 2 ? 15 : index === 3 ? 50 : 0;
							}
						}
					}
					// Если это 2-я, 3-я или 4-я карточка, которая должна исчезнуть
					const isCard2Disappearing = card2DisappearingIndex === index;
					const isCard3Disappearing = card3DisappearingIndex === index;
					const isCard4Disappearing = card4DisappearingIndex === index;
					
					const shouldSkip = bundleAnimationStage === 'final';
					// На этапе 'all-together' карточки уже на верхней точке после подъема (top: 60px)
					// На этапе 'final' отключаем verticalOffset и используем наше позиционирование
					// Отключаем verticalOffset для bundle карточек, так как мы управляем позицией напрямую
					const disableVerticalOffsetForBundle = true;
					
					// Позиционирование через left и top в пикселях (без трансформов для позиции)
					// Контейнер для обрезки: left: 50%, top: 15px, width: 390px, height: 300px, transform: translateX(-50%)
					// Центр контейнера: 195px от левого края модалки
					// Карточка: 110px ширина, центр на 55px от левого края карточки
					let leftPosition: number;
					let topPosition: number;
					
					if (bundleAnimationStage === 'final') {
						if (isMovingToCard4Position) {
							// Движение по дуге через позиции 2-й, 3-й и 4-й карточек
							if (bundleLevel2CardMovementStage === 0) {
								// Начальная позиция (карточка 0): left: 46px, top: 95px
								leftPosition = 46;
								topPosition = 95;
							} else if (bundleLevel2CardMovementStage === 1) {
								// Позиция 2-й карточки (index 1): left: 103px, top: 60px
								leftPosition = 103;
								topPosition = 60;
							} else if (bundleLevel2CardMovementStage === 2) {
								// Позиция 3-й карточки (index 2): left: 177px, top: 60px
								leftPosition = 177;
								topPosition = 60;
							} else {
								// Финальная позиция 4-й карточки (index 3): left: 234px, top: 95px
								leftPosition = 234;
								topPosition = 95;
							}
						} else {
							// Поэтапное перемещение bundle карточек 1 уровня
							if (bundleCardsMoveStage === 0) {
								// Этап 0: все карточки в начальной позиции (вместе после подъема)
								leftPosition = 195 - 55; // 140px от левого края модалки (центр контейнера)
								topPosition = 60; // После подъема
							} else if (bundleCardsMoveStage === 1) {
								// Этап 1: карточки 0 и 1 в позицию 1-й карточки, карточки 2 и 3 в позицию 2-й карточки
								if (index === 0 || index === 1) {
									// Позиция 1-й карточки: left: 103px, top: 60px
									leftPosition = 103;
									topPosition = 60;
								} else {
									// Позиция 2-й карточки: left: 177px, top: 60px
									leftPosition = 177;
									topPosition = 60;
								}
							} else {
								// Этап 2: финальные позиции
								// Карточка 0 (index 0): left: 46px, top: 95px
								// Карточка 1 (index 1): left: 103px, top: 60px
								// Карточка 2 (index 2): left: 177px, top: 60px
								// Карточка 3 (index 3): left: 234px, top: 95px
								leftPosition = index === 0 
									? 46
									: index === 1 
										? 103
										: index === 2 
											? 177
											: 234;
								topPosition = (index === 0 || index === 3) ? 95 : 60;
							}
						}
					} else {
						// На этапе 'all-together' карточки начинают с исходной позиции и поднимаются
						// Центр контейнера (195px) минус половина ширины карточки (55px) = 140px
						leftPosition = 195 - 55; // 140px от левого края модалки (центр контейнера)
						// Если карточки еще не поднялись, они на исходной позиции (310px)
						// После подъема они на верхней точке (60px)
						topPosition = cardsRisen ? 60 : 310; // 60px после подъема, 310px до подъема
					}
					
					// Определяем длительность анимации для каждой карточки
					let positionTransitionDuration = 'none';
					if (skipTransitionDisabled) {
						// При скипе отключаем transition для мгновенного перемещения
						positionTransitionDuration = 'none';
					} else if (bundleAnimationStage === 'all-together') {
						// На этапе 'all-together' карточки поднимаются от 310px до 60px
						// Длительность 500ms (как в AnimatedCard)
						positionTransitionDuration = 'top 500ms ease-out';
					} else if (bundleAnimationStage === 'final' && !isMovingToCard4Position) {
						// Bundle карточки 1 уровня: поэтапное перемещение с длительностью 300ms для каждого этапа
						positionTransitionDuration = bundleCardsMoveStage > 0 ? 'left 300ms ease-out, top 300ms ease-out' : 'none';
					} else if (isMovingToCard4Position) {
						// Bundle карточка 2 уровня: движение по дуге с длительностью 200ms для каждого этапа
						// Используем ease-in-out для более плавного движения
						positionTransitionDuration = 'left 200ms ease-in-out, top 200ms ease-in-out';
					}
					
					const positionTransition = positionTransitionDuration;
					
					// Трансформ для rotation (наклон карточек)
					// Если rotation = 0, не применяем transform вообще
					const rotationTransform = rotation !== 0 ? `rotate(${rotation}deg)` : '';
					// Rotation transition применяется при переходе в 'final' или при перемещении bundle карточки 2 уровня
					// При скипе отключаем transition
					const rotationTransition = skipTransitionDisabled
						? 'none'
						: (bundleAnimationStage === 'final' && rotation !== 0) || (isMovingToCard4Position && rotation !== 0)
							? (isMovingToCard4Position ? 'transform 200ms ease-in-out' : (bundleCardsMoveStage > 0 ? 'transform 300ms ease-out' : 'transform 500ms ease-out'))
							: 'none';
					
					// Если rotation = 0, не создаем внутренний div для трансформации
					const needsRotationWrapper = rotation !== 0;
					
					// Scale для исчезающих карточек (используем opacity вместо scale для скрытия)
					const cardOpacity = isCard2Disappearing ? (card2Scale === 0 ? 0 : 1) : isCard3Disappearing ? (card3Scale === 0 ? 0 : 1) : isCard4Disappearing ? (card4Scale === 0 ? 0 : 1) : 1;
					
					// Scale для анимации bundle карточки 2 уровня после перемещения (уменьшаем всю карточку)
					const cardScale = isMovingToCard4Position ? bundleLevel2CardScale : 1;
					const scaleTransform = isMovingToCard4Position && cardScale !== 1 ? `scale(${cardScale})` : '';
					const scaleTransition = isMovingToCard4Position && cardScale !== 1
						? 'transform 200ms ease-out'
						: 'none';
					
					// Объединяем transforms (rotation и scale)
					const combinedTransform = [rotationTransform, scaleTransform]
						.filter(t => t !== '')
						.join(' ') || undefined;
					
					// Объединяем transitions для transform (rotation и scale)
					const transformTransition = [rotationTransition, scaleTransition]
						.filter(t => t !== 'none')
						.join(', ') || 'none';
					
					return (
						<div 
							key={`bundle-card-${index}`} 
							style={{
								position: 'absolute',
								left: `${leftPosition}px`,
								top: `${topPosition}px`,
								width: '110px',
								height: '130px',
								zIndex: zIndex,
								opacity: cardOpacity,
								transition: positionTransition,
							}}
						>
							{(needsRotationWrapper || scaleTransform !== '') ? (
								<div style={{
									width: '100%',
									height: '100%',
									transform: combinedTransform,
									transformOrigin: 'center center',
									transition: transformTransition,
								}}>
									<AnimatedCard
								ref={index === 0 ? bundleFirstCardRef : undefined}
								configType={bundleCard.configType}
								finalColor={bundleCard.finalColor}
								amount={bundleCard.amount}
								startImmediatelySkipped={shouldSkip}
								disableVerticalOffset={disableVerticalOffsetForBundle}
								isBundleLevel2={bundleCard.isBundleLevel2 === true}
							/>
								</div>
							) : (
								<AnimatedCard
									ref={index === 0 ? bundleFirstCardRef : undefined}
									configType={bundleCard.configType}
									finalColor={bundleCard.finalColor}
									amount={bundleCard.amount}
									startImmediatelySkipped={shouldSkip}
									disableVerticalOffset={disableVerticalOffsetForBundle}
									isBundleLevel2={bundleCard.isBundleLevel2 === true}
								/>
							)}
						</div>
					);
				})}
			
				{/* Карточки из bundleLevel2Cards, которые появляются в позиции bundle карточки 2 уровня */}
				{showBundleLevel2Cards && bundleLevel2Cards.length === 4 && bundleLevel2CardMovingIndex !== null && (
					bundleLevel2Cards.map((card, cardIndex) => {
						const cardWidth = 110;
						const cardHeight = 130;
						
						// Финальные позиции bundle карточек 1 уровня
						// Карточка 0 (index 0): left: 46px, top: 95px, rotation: -50°
						// Карточка 1 (index 1): left: 103px, top: 60px, rotation: -15°
						// Карточка 2 (index 2): left: 177px, top: 60px, rotation: 15°
						// Карточка 3 (index 3): left: 234px, top: 95px, rotation: 50°
						const finalPositions = [
							{ left: 46, top: 95, rotation: -50 },
							{ left: 103, top: 60, rotation: -15 },
							{ left: 177, top: 60, rotation: 15 },
							{ left: 234, top: 95, rotation: 50 },
						];
						
						// Начальная позиция (позиция bundle карточки 2 уровня перед исчезновением)
						const initialLeft = 234;
						const initialTop = 95;
						const initialRotation = 50;
						
						// Позиция второй карточки (куда перемещаются карточки 1, 2, 3 на этапе 1)
						const position2 = finalPositions[1]; // left: 103px, top: 60px, rotation: -15°
						// Позиция третьей карточки (куда перемещаются карточки 2, 3 на этапе 2)
						const position3 = finalPositions[2]; // left: 177px, top: 60px, rotation: 15°
						
						// Определяем позицию карточки в зависимости от этапа перемещения
						let cardLeft: number;
						let cardTop: number;
						let cardRotation: number;
						
						if (bundleLevel2CardsMoveStage === 0) {
							// Этап 0: все карточки в начальной позиции
							cardLeft = initialLeft;
							cardTop = initialTop;
							cardRotation = initialRotation;
						} else if (bundleLevel2CardsMoveStage === 1) {
							// Этап 1: четвертая карточка (index 3) остается, остальные 3 перемещаются на позицию третьей
							if (cardIndex === 3) {
								cardLeft = initialLeft;
								cardTop = initialTop;
								cardRotation = initialRotation;
							} else {
								cardLeft = position3.left;
								cardTop = position3.top;
								cardRotation = position3.rotation;
							}
						} else if (bundleLevel2CardsMoveStage === 2) {
							// Этап 2: четвертая и третья остаются, остальные 2 перемещаются на позицию второй
							if (cardIndex === 3) {
								cardLeft = initialLeft;
								cardTop = initialTop;
								cardRotation = initialRotation;
							} else if (cardIndex === 2) {
								// Третья карточка остается на позиции третьей (куда она переместилась на этапе 1)
								cardLeft = position3.left;
								cardTop = position3.top;
								cardRotation = position3.rotation;
							} else {
								cardLeft = position2.left;
								cardTop = position2.top;
								cardRotation = position2.rotation;
							}
						} else {
							// Этап 3: все карточки в финальных позициях
							cardLeft = finalPositions[cardIndex].left;
							cardTop = finalPositions[cardIndex].top;
							cardRotation = finalPositions[cardIndex].rotation;
						}
						const cardZIndex = 10 + cardIndex; // Разные z-index, чтобы карточки были друг под другом
						
						// Scale для анимации (повторяет анимацию bundle карточки, но в последней фазе до 100%)
						const cardScale = bundleLevel2CardsScale;
						
						return (
							<div
								key={`bundle-level2-card-${cardIndex}`}
								style={{
									position: 'absolute',
									left: `${cardLeft}px`,
									top: `${cardTop}px`,
									width: `${cardWidth}px`,
									height: `${cardHeight}px`,
									zIndex: cardZIndex,
									opacity: bundleLevel2CardsOpacity,
									transition: bundleLevel2CardsMoveStage > 0
										? 'left 200ms ease-out, top 200ms ease-out, opacity 300ms ease-out'
										: 'opacity 300ms ease-out',
								}}
							>
								<div style={{
									width: '100%',
									height: '100%',
									transform: `rotate(${cardRotation}deg) scale(${cardScale})`,
									transformOrigin: 'center center',
									transition: bundleLevel2CardsMoveStage > 0
										? 'transform 200ms ease-out'
										: 'transform 200ms ease-out',
								}}>
									<AnimatedCard
										configType={card.configType}
										finalColor={card.finalColor}
										amount={card.amount}
										startImmediatelySkipped={true}
										disableVerticalOffset={true}
									/>
								</div>
							</div>
						);
					})
				)}
			</div>
			
			{/* Контейнер с информацией о bundle карточках */}
			{showCardInfo && !hideCards && bundleCards.length === 4 && bundleAnimationStage === 'final' && (
				<div style={{
					position: 'absolute',
					left: '50%',
					bottom: 20,
					transform: 'translateX(-50%)',
					width: 350,
					height: 200,
					zIndex: 4,
					pointerEvents: 'none',
					textAlign: 'center',
					padding: 12,
					boxSizing: 'border-box',
				}}>
					{/* Заголовок Lucky Bundle */}
					<div style={{
						position: 'relative',
						width: '100%',
						textAlign: 'center',
						marginBottom: 6,
						transform: `scale(${bundleTitleScale})`,
						transformOrigin: 'center center',
						transition: 'transform 200ms ease-in-out',
					}}>
						<div style={{
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 30,
							color: 'transparent',
							WebkitTextStroke: `2px ${colors.black}`,
							textStroke: `2px ${colors.black}`,
							lineHeight: '30px',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}>
							{bundleTitleText}
						</div>
						<div style={{
							position: 'absolute',
							top: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 30,
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							lineHeight: '30px',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}>
							{bundleTitleText}
						</div>
					</div>
					
					{/* Текст "4 extra cards" */}
					<div style={{
						position: 'relative',
						width: '100%',
						textAlign: 'center',
						marginBottom: 6,
						transform: `scale(${bundleExtraCardsScale})`,
						transformOrigin: 'center center',
						transition: 'transform 200ms ease-in-out',
					}}>
						<div style={{
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 20,
							color: 'transparent',
							WebkitTextStroke: `1.5px ${colors.blue_font}`,
							textStroke: `1.5px ${colors.blue_font}`,
							lineHeight: '20px',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}>
							4 extra cards
						</div>
						<div style={{
							position: 'absolute',
							top: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: 20,
							color: colors.blue_font_outline,
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: `0px 1px 0px ${colors.blue_font}`,
							lineHeight: '20px',
							whiteSpace: 'nowrap',
						} as React.CSSProperties}>
							4 extra cards
						</div>
					</div>
					
					{/* Список карточек в bundle */}
					<div style={{
						position: 'relative',
						display: 'flex',
						flexDirection: 'column',
						gap: 0, // Убираем gap, так как используем абсолютное позиционирование
						alignItems: 'center',
						width: '100%',
					}}>
						{(() => {
							// Разделяем суммированные карточки на обычные и бусты
							// Bundle карточки отображаются справа (как бусты)
							const regularCards = sumAllCards.filter(card => 
								regularTypes.includes(card.configType) && !card.amount.includes('bundle')
							);
							const boostCards = sumAllCards.filter(card => 
								boostTypes.includes(card.configType) || card.amount.includes('bundle')
							);
							
							// Функция для получения метки типа карточки
							const getCardTypeLabel = (configType: ConfigType): string => {
								switch (configType) {
									case 'coins': return 'gold';
									case 'attack': return 'attack';
									case 'defence': return 'defend';
									case 'stars': return 'stars';
									case 'talent points': return 'talent points';
									case 'xp points': return 'xp points';
									case 'fraction points': return 'fraction points';
									case 'attack boost': return 'attack boost';
									case 'defence boost': return 'defence boost';
									case 'gold production boost': return 'gold production boost';
									case 'xp production boost': return 'xp production boost';
									default: return '';
								}
							};
							
							const containerWidth = 350;
							const centerX = containerWidth / 2; // 175px - центр контейнера
							const textHeight = 14;
							const gap = 4;
							
							return (
								<>
									{/* Обычные карточки - последние символы на 26px левее центра */}
									{regularCards.map((card, index) => {
										// Если amount содержит "bundle", не добавляем тип карточки
										const typeLabel = card.amount.includes('bundle') 
											? card.amount 
											: `${card.amount} ${getCardTypeLabel(card.configType)}`;
										
										// Для bundle текстов ограничиваем ширину и увеличиваем высоту
										const isBundle = card.amount.includes('bundle');
										const maxWidth = isBundle ? 140 : 'none';
										
										// Считаем topPosition с учетом высоты предыдущих элементов
										let topPosition = 0;
										for (let i = 0; i < index; i++) {
											const prevCard = regularCards[i];
											const isPrevBundle = prevCard.amount.includes('bundle');
											const prevHeight = isPrevBundle ? textHeight * 2 : textHeight;
											topPosition += prevHeight + gap;
										}
										
										const estimatedTextWidth = typeLabel.length * 8;
										const leftPosition = centerX - estimatedTextWidth - 26; // Последние символы на 26px левее центра
										const scale = bundleCardScales[card.key] || 0;
										
										return (
											<div key={`bundle-info-regular-${card.key}`} style={{
												position: 'absolute',
												top: `${topPosition}px`,
												left: `${leftPosition}px`,
												transform: `scale(${scale})`,
												transformOrigin: 'left center',
												transition: 'transform 300ms ease-out',
												maxWidth: maxWidth,
											}}>
												<div
													style={{
														position: 'relative',
														display: 'inline-block',
														fontFamily: 'Bowlby One SC, cursive, sans-serif',
														fontWeight: 400,
														fontSize: 14,
														color: 'transparent',
														WebkitTextStroke: `1px ${colors.blue_font}`,
														textStroke: `1px ${colors.blue_font}`,
														lineHeight: '14px',
														whiteSpace: isBundle ? 'normal' : 'nowrap',
														wordWrap: isBundle ? 'break-word' : 'normal',
													} as React.CSSProperties}
												>
													{typeLabel}
												</div>
												<div style={{
													position: 'absolute',
													top: 0,
													left: 0,
													width: '100%',
													textAlign: 'left',
													fontFamily: 'Bowlby One SC, cursive, sans-serif',
													fontWeight: 400,
													fontSize: 14,
													color: colors.blue_font_outline,
													WebkitTextStroke: '0 transparent',
													textStroke: '0 transparent',
													textShadow: `0px 1px 0px ${colors.blue_font}`,
													lineHeight: '14px',
													whiteSpace: isBundle ? 'normal' : 'nowrap',
													wordWrap: isBundle ? 'break-word' : 'normal',
												} as React.CSSProperties}>
													{typeLabel}
												</div>
											</div>
										);
									})}
									
									{/* Бусты - первые символы на 6px левее центра */}
									{boostCards.map((card, index) => {
										// Если amount содержит "bundle", не добавляем тип карточки
										const typeLabel = card.amount.includes('bundle') 
											? card.amount 
											: `${card.amount} ${getCardTypeLabel(card.configType)}`;
										
										// Для bundle текстов ограничиваем ширину и увеличиваем высоту
										const isBundle = card.amount.includes('bundle');
										const maxWidth = isBundle ? 140 : 'none';
										
										// Считаем topPosition с учетом высоты предыдущих элементов
										let topPosition = 0;
										for (let i = 0; i < index; i++) {
											const prevCard = boostCards[i];
											const isPrevBundle = prevCard.amount.includes('bundle');
											const prevHeight = isPrevBundle ? textHeight * 2 : textHeight;
											topPosition += prevHeight + gap;
										}
										
										const leftPosition = centerX - 6; // Первые символы на 6px левее центра
										const scale = bundleCardScales[card.key] || 0;
										
										return (
											<div key={`bundle-info-boost-${card.key}`} style={{
												position: 'absolute',
												top: `${topPosition}px`,
												left: `${leftPosition}px`,
												transform: `scale(${scale})`,
												transformOrigin: 'left center',
												transition: 'transform 300ms ease-out',
												maxWidth: maxWidth,
											}}>
												<div
													style={{
														position: 'relative',
														display: 'inline-block',
														fontFamily: 'Bowlby One SC, cursive, sans-serif',
														fontWeight: 400,
														fontSize: 14,
														color: 'transparent',
														WebkitTextStroke: `1px ${colors.blue_font}`,
														textStroke: `1px ${colors.blue_font}`,
														lineHeight: '14px',
														whiteSpace: isBundle ? 'normal' : 'nowrap',
														wordWrap: isBundle ? 'break-word' : 'normal',
													} as React.CSSProperties}
												>
													{typeLabel}
												</div>
												<div style={{
													position: 'absolute',
													top: 0,
													left: 0,
													width: '100%',
													textAlign: 'left',
													fontFamily: 'Bowlby One SC, cursive, sans-serif',
													fontWeight: 400,
													fontSize: 14,
													color: colors.blue_font_outline,
													WebkitTextStroke: '0 transparent',
													textStroke: '0 transparent',
													textShadow: `0px 1px 0px ${colors.blue_font}`,
													lineHeight: '14px',
													whiteSpace: isBundle ? 'normal' : 'nowrap',
													wordWrap: isBundle ? 'break-word' : 'normal',
												} as React.CSSProperties}>
													{typeLabel}
												</div>
											</div>
										);
									})}
								</>
							);
						})()}
					</div>
				</div>
			)}
		</>
	);
}

