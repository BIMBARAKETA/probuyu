import type { ReactElement } from 'react';
import React, { useState, useEffect, useRef } from 'react';
import '../../../../core/fonts';
import { colors } from '../../../../core/app_colors';
import { BoldTitle } from '../../../../core/text_styles';
import AnimatedCard, { type AnimatedCardRef } from '../../../../shared/widgets/AnimatedCard';
import LightEffect from '../../../../shared/widgets/LightEffect';
import basicChestImage from '../../../../assets/chests/basic_chest.png';
import type { PurchaseLootboxResponse, LootboxRewardGift } from '../../../../api/game';

interface ChestOpeningSimpleProps {
	onClose?: () => void;
	purchaseResult?: PurchaseLootboxResponse;
}

type Color = 'red' | 'blue' | 'gold' | 'white';
type ConfigType = 'coins' | 'attack' | 'defence' | 'talent points' | 'xp points' | 'fraction points' | 'stars' | 'attack boost' | 'defence boost' | 'gold production boost' | 'xp production boost';

interface CardState {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	key: number;
}

// Конвертер награды (безопасен к типам дропа/бустов)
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

export default function ChestOpeningSimple({ onClose, purchaseResult }: ChestOpeningSimpleProps): ReactElement {
	// Дефолтный результат для тестирования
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
	
	// Состояния
	const [cardState, setCardState] = useState<CardState | null>(null);
	const [chestOffset, setChestOffset] = useState(-250);
	const [chestRotation, setChestRotation] = useState(0);
	const [chestScale, setChestScale] = useState(1);
	const [chestTransition, setChestTransition] = useState('none');
	const [showLightEffect, setShowLightEffect] = useState(false);
	const [triggerFade, setTriggerFade] = useState(false);
	const [chestTopPosition, setChestTopPosition] = useState(270);
	const [showFinalCard, setShowFinalCard] = useState(false);
	const [cardMoveLeft, setCardMoveLeft] = useState(false);
	const [cardTransition, setCardTransition] = useState('transform 500ms ease-in');
	const [showCardInfo, setShowCardInfo] = useState(false);
	const [isAnimating, setIsAnimating] = useState(false);
	const [showContinueText, setShowContinueText] = useState(false);
	
	const isShakingRef = useRef(true);
	const allTimersRef = useRef<number[]>([]);
	const animatedCardRef = useRef<AnimatedCardRef>(null);
	
	// Анимация появления сундука и покачивания
	useEffect(() => {
		isShakingRef.current = true;
		let shakeTimers: number[] = [];
		
		const shakeChest = () => {
			if (!isShakingRef.current) return;
			
			shakeTimers.forEach(t => clearTimeout(t));
			shakeTimers = [];
			
			setChestTransition('transform 100ms ease-in-out');
			
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(-15);
			}, 50));
			
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 150));
			
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(15);
			}, 250));
			
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 350));
			
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(-15);
			}, 450));
			
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 550));
			
			shakeTimers.push(window.setTimeout(() => {
				if (isShakingRef.current) {
					shakeChest();
				}
			}, 1150));
		};

		// Падение сундука
		const timer1 = setTimeout(() => {
			setChestTransition('transform 400ms ease-in');
			setChestOffset(0);
		}, 100);

		// Запуск LightEffect
		const timerLight = setTimeout(() => {
			setShowLightEffect(true);
		}, 850);

		// Подъем
		const timer2 = setTimeout(() => {
			setChestTransition('transform 150ms ease-in-out');
			setChestOffset(-40);
		}, 500);

		// Опускание
		const timer3 = setTimeout(() => {
			setChestOffset(0);
		}, 650);

		// Начало покачивания
		const timer4 = setTimeout(() => {
			shakeChest();
		}, 850);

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
	
	// Основная анимация открытия
	const handleChestClick = () => {
		if (isAnimating) return;
		
		// console.log('🎁 Starting chest opening animation');
		setIsAnimating(true);
		isShakingRef.current = false;
		setTriggerFade(true);
		setChestRotation(0);
		setChestTransition('transform 100ms ease-in-out');
		
		// 1. Увеличение до 110%
		const t1 = window.setTimeout(() => {
			setChestTransition('transform 200ms ease-in-out');
			setChestScale(1.1);
		}, 100);
		allTimersRef.current.push(t1);
		
		// 2. Уменьшение до 90%
		const t2 = window.setTimeout(() => {
			setChestScale(0.9);
		}, 300);
		allTimersRef.current.push(t2);
		
		// 3. Увеличение до 120%
		const t3 = window.setTimeout(() => {
			setChestScale(1.2);
		}, 500);
		allTimersRef.current.push(t3);
		
		// 4. Возврат к 100%
		const t4 = window.setTimeout(() => {
			setChestScale(1.0);
		}, 700);
		allTimersRef.current.push(t4);
		
		// 5. Покачивание
		const t5 = window.setTimeout(() => {
			setChestTransition('transform 50ms ease-in-out');
			setChestRotation(-15);
		}, 900);
		allTimersRef.current.push(t5);
		
		const t6 = window.setTimeout(() => setChestRotation(0), 950);
		allTimersRef.current.push(t6);
		
		const t7 = window.setTimeout(() => setChestRotation(15), 1000);
		allTimersRef.current.push(t7);
		
		const t8 = window.setTimeout(() => setChestRotation(0), 1050);
		allTimersRef.current.push(t8);
		
		const t9 = window.setTimeout(() => setChestRotation(-15), 1100);
		allTimersRef.current.push(t9);
		
		const t10 = window.setTimeout(() => setChestRotation(0), 1150);
		allTimersRef.current.push(t10);
		
		// 6. Уменьшение до 80%
		const t11 = window.setTimeout(() => {
			setChestTransition('transform 200ms ease-in-out');
			setChestScale(0.8);
		}, 1200);
		allTimersRef.current.push(t11);
		
		// 7. Увеличение до 130% + показ карточки
        const t12 = window.setTimeout(() => {
			setChestScale(1.3);
			
            // Создаем карточку с реальным призом: поддержка массива dropped_rewards
            const gift = (realGifts[0] as LootboxRewardGift | undefined) || undefined;
            const newCard = gift 
                ? convertGiftToCardState(gift)
                : convertGiftToCardState({ kind: 'drop', drop_type: 'gold', amount: 0 } as any);
			setCardState(newCard);
			setCardTransition('transform 500ms ease-in');
		}, 1400);
		allTimersRef.current.push(t12);
		
		// 8. Возврат к 100%
		const t13 = window.setTimeout(() => {
			setChestScale(1.0);
		}, 1600);
		allTimersRef.current.push(t13);
		
		// 9. Сдвиг карточки влево
		const t14 = window.setTimeout(() => {
			setCardMoveLeft(true);
		}, 5000);
		allTimersRef.current.push(t14);
		
		// 10. Показ информации
		const t15 = window.setTimeout(() => {
			setShowCardInfo(true);
		}, 5500);
		allTimersRef.current.push(t15);
		
		// 11. Поднятие сундука и показ финальной карточки
		const t16 = window.setTimeout(() => {
			setChestTopPosition(53);
			setShowFinalCard(true);
		}, 8000);
		allTimersRef.current.push(t16);
		
		// 12. Показ текста "Tap to continue"
		const t17 = window.setTimeout(() => {
			setShowContinueText(true);
			setIsAnimating(false);
		}, 8500);
		allTimersRef.current.push(t17);
	};
	
	// Клик по модалке
	const handleModalClick = () => {
		if (showContinueText) {
			// Закрываем модалку
			allTimersRef.current.forEach(t => clearTimeout(t));
			allTimersRef.current = [];
			if (onClose) {
				onClose();
			}
		}
	};
	
	// Очистка таймеров при размонтировании
	useEffect(() => {
		return () => {
			allTimersRef.current.forEach(timer => clearTimeout(timer));
			allTimersRef.current = [];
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
					cursor: showContinueText ? 'pointer' : 'default',
				}}>
				<div style={{ position: 'relative', height: '100%', width: '100%' }}>
					{/* Карточка */}
					{cardState && !showFinalCard && (
						<div style={{ 
							position: 'absolute',
							left: '50%', 
							transform: cardMoveLeft ? 'translateX(-130px)' : 'translateX(-50%)',
							top: '310px',
							display: 'flex', 
							justifyContent: 'center',
							transition: cardTransition,
							zIndex: 1
						}}>
							<AnimatedCard
								ref={animatedCardRef}
								key={cardState.key}
								configType={cardState.configType}
								finalColor={cardState.finalColor}
								amount={cardState.amount}
								startImmediatelySkipped={false}
							/>
						</div>
					)}
					
					{/* Невидимый квадрат для скрытия карточки */}
					{!showFinalCard && (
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
					)}
					
					{/* Контейнер с информацией о карточке */}
					{showCardInfo && !showFinalCard && cardState && (
						<div style={{
							position: 'absolute',
							right: 65,
							top: 68,
							width: 130,
							height: 114,
							zIndex: 1,
							pointerEvents: 'none'
						}}>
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

								const typeLabel = `${cardState.amount} ${getCardTypeLabel()}`;

								return (
									<>
										{/* Верхний текст - amount, размер 24px, двуслойный белый */}
										<div style={{
											position: 'absolute',
											top: 0,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 24,
											letterSpacing: '0px',
											color: 'transparent',
											WebkitTextStroke: `3px ${colors.black}`,
											textStroke: `3px ${colors.black}`,
										} as React.CSSProperties}>
											{cardState.amount}
										</div>
										<div style={{
											position: 'absolute',
											top: 0,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 24,
											letterSpacing: '0px',
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: 'none',
										} as React.CSSProperties}>
											{cardState.amount}
										</div>
										
										{/* Средний текст - тип карточки, размер 14px, двуслойный синий */}
										<div style={{
											position: 'absolute',
											top: 28,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 14,
											letterSpacing: '0px',
											color: 'transparent',
											WebkitTextStroke: `1.5px ${colors.blue_font}`,
											textStroke: `1.5px ${colors.blue_font}`,
										} as React.CSSProperties}>
											{typeLabel}
										</div>
										<div style={{
											position: 'absolute',
											top: 28,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 14,
											letterSpacing: '0px',
											color: colors.blue_font_outline,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: `0px 1px 0px ${colors.blue_font}`,
										} as React.CSSProperties}>
											{typeLabel}
										</div>
										
										{/* Нижний текст - "your gold:", размер 12px, двуслойный синий */}
										<div style={{
											position: 'absolute',
											top: 72,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 12,
											letterSpacing: '0px',
											color: 'transparent',
											WebkitTextStroke: `1.5px ${colors.blue_font}`,
											textStroke: `1.5px ${colors.blue_font}`,
										} as React.CSSProperties}>
											{getYourValueLabel()}
										</div>
										<div style={{
											position: 'absolute',
											top: 72,
											left: 0,
											fontFamily: 'Bowlby One SC, cursive, sans-serif',
											fontWeight: 400,
											fontSize: 12,
											letterSpacing: '0px',
											color: colors.blue_font_outline,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: `0px 1px 0px ${colors.blue_font}`,
										} as React.CSSProperties}>
											{getYourValueLabel()}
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
							cursor: isShakingRef.current ? 'pointer' : 'default',
							zIndex: 3
						}}
						onClick={isShakingRef.current ? handleChestClick : undefined}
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
						</div>
					</div>
					
					{/* Финальная карточка */}
					{showFinalCard && cardState && (
						<div style={{
							position: 'absolute',
							top: 257,
							left: '50%',
							transform: 'translateX(-50%) scale(1)',
							width: 110,
							height: 130,
							transition: 'transform 400ms ease-out',
							zIndex: 10,
						}}>
							<AnimatedCard
								configType={cardState.configType}
								finalColor={cardState.finalColor}
								amount={cardState.amount}
								startImmediatelySkipped={true}
								disableVerticalOffset={true}
							/>
						</div>
					)}
					
					{/* Текст "Tap on the screen to continue" */}
					{showContinueText && (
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
								transform: 'translateX(-50%)',
								animation: 'textPulse 2s ease-in-out infinite',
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
