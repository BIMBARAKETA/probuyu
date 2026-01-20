import { useState, useMemo, useEffect, useImperativeHandle, forwardRef } from 'react';
import { colors } from '../../core/app_colors';
import wtfIcon from '../../assets/chests/wtf.svg';
import coinIcon from '../../assets/common/coin.png';
import defenceIcon from '../../assets/common/defend.png';
import attackIcon from '../../assets/common/attack.png';
import skillsIcon from '../../assets/chests/book.svg';
import energyIcon from '../../assets/common/lightning.png';
import miniEnergyIcon from '../../assets/chests/minilightning.svg';
import gerbIcon from '../../assets/tile-info/gerb_with_flag.png';
import starIcon from '../../assets/common/star.png';
import { addFontStyles } from '../../core/fonts';

// Добавляем стили шрифтов
addFontStyles();

type Color = 'red' | 'blue' | 'gold' | 'white';
type ConfigType = 'coins' | 'attack' | 'defence' | 'talent points' | 'xp points' | 'fraction points' | 'stars' | 'attack boost' | 'defence boost' | 'gold production boost' | 'xp production boost';

interface AnimatedCardProps {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	onAnimationComplete?: () => void;
	startImmediatelySkipped?: boolean; // Если true, карточка сразу показывается в финальном состоянии
	disableVerticalOffset?: boolean; // Если true, отключает вертикальное смещение
	hideContent?: boolean; // Если true, контент карточки скрыт, показывается только wtf иконка
	isBundleLevel2?: boolean; // Если true, это bundle карточка 2 уровня - показываем только wtf иконку и пустой текст
	wtfIconScale?: number; // Scale для wtf иконки (по умолчанию 1)
}

export interface AnimatedCardRef {
	skipAnimation: () => void;
}

// Генерация последовательности из 10 цветов, начиная с финального цвета
const generateColorSequence = (finalColor: Color): Color[] => {
	const colors: Color[] = ['red', 'blue', 'gold', 'white'];
	const sequence: Color[] = new Array(10);
	
	// Фаза 9 (финальная) - получаем на вход
	sequence[9] = finalColor;
	
	// Пара 8-7 - одинаковые, но отличаются от фазы 9
	const availableFor87 = colors.filter(c => c !== sequence[9]);
	const colorFor87 = availableFor87.length > 0 ? availableFor87[Math.floor(Math.random() * availableFor87.length)] : colors[0];
	sequence[8] = colorFor87;
	sequence[7] = colorFor87;
	
	// Пара 6-5 - одинаковые, но отличаются от пары 8-7
	const availableFor65 = colors.filter(c => c !== sequence[8]);
	const colorFor65 = availableFor65.length > 0 ? availableFor65[Math.floor(Math.random() * availableFor65.length)] : colors[0];
	sequence[6] = colorFor65;
	sequence[5] = colorFor65;
	
	// Пара 4-3 - одинаковые, но отличаются от пары 6-5
	const availableFor43 = colors.filter(c => c !== sequence[6]);
	const colorFor43 = availableFor43.length > 0 ? availableFor43[Math.floor(Math.random() * availableFor43.length)] : colors[0];
	sequence[4] = colorFor43;
	sequence[3] = colorFor43;
	
	// Пара 2-1 - одинаковые, но отличаются от пары 4-3
	const availableFor21 = colors.filter(c => c !== sequence[4]);
	const colorFor21 = availableFor21.length > 0 ? availableFor21[Math.floor(Math.random() * availableFor21.length)] : colors[0];
	sequence[2] = colorFor21;
	sequence[1] = colorFor21;
	
	// Фаза 0 - одиночная, отличается от пары 2-1
	const availableFor0 = colors.filter(c => c !== sequence[2]);
	sequence[0] = availableFor0.length > 0 ? availableFor0[Math.floor(Math.random() * availableFor0.length)] : colors[0];
	
	return sequence;
};

// Генерация CSS keyframes для opacity на основе последовательности
const generateOpacityKeyframes = (sequence: Color[], targetColor: Color): string => {
	const percentages = [0, 5, 10, 17.5, 25, 35, 45, 57.5, 70, 85, 100];
	let keyframes = '';
	
	for (let i = 0; i < sequence.length; i++) {
		const startPercent = percentages[i];
		const endPercent = percentages[i + 1];
		const isVisible = sequence[i] === targetColor;
		
		if (i === 0) {
			keyframes += `${startPercent}% { opacity: ${isVisible ? 1 : 0}; }\n`;
		}
		keyframes += `${startPercent + 0.01}%, ${endPercent}% { opacity: ${isVisible ? 1 : 0}; }\n`;
	}
	
	return keyframes;
};

const AnimatedCard = forwardRef<AnimatedCardRef, AnimatedCardProps>(({ configType, finalColor, amount, onAnimationComplete, startImmediatelySkipped = false, disableVerticalOffset = false, hideContent = false, isBundleLevel2 = false, wtfIconScale = 1 }, ref) => {
	const [isAnimating, setIsAnimating] = useState(!startImmediatelySkipped && !(hideContent && !isBundleLevel2)); // Если skip или hideContent (но не isBundleLevel2), не анимируем
	const [hasAnimated] = useState(true); // Нужно для отображения контента и границы
	const [showImage, setShowImage] = useState(!startImmediatelySkipped || hideContent || isBundleLevel2); // Если skip, не показываем wtf иконку, если hideContent или isBundleLevel2 - показываем
	const [showContentAfterBundleLevel2, setShowContentAfterBundleLevel2] = useState(false); // Флаг для показа контента после скрытия bundle level 2
	const [showContentAfterWtf, setShowContentAfterWtf] = useState(startImmediatelySkipped); // Флаг для показа контента после исчезновения wtf иконки (для не-bundle карточек)
	const [animationTimers, setAnimationTimers] = useState<number[]>([]);
	const [colorSequence, setColorSequence] = useState<Color[]>([]);
	const [transitionDisabled, setTransitionDisabled] = useState(startImmediatelySkipped); // Отключаем transition при скипе
	const [verticalOffset, setVerticalOffset] = useState(disableVerticalOffset ? 0 : (startImmediatelySkipped ? -250 : 0)); // Если disableVerticalOffset, всегда 0

	useEffect(() => {
		// Проверяем, что finalColor валиден
		if (!finalColor || (finalColor !== 'red' && finalColor !== 'blue' && finalColor !== 'gold' && finalColor !== 'white')) {
			console.error('Invalid finalColor:', finalColor);
			return;
		}
		
		// Генерируем новую последовательность цветов при монтировании
		const newSequence = generateColorSequence(finalColor);
		setColorSequence(newSequence);
		
		// Для bundle level 2 всегда запускаем полную анимацию (поднятие + кручение)
		// Для остальных - только если не startImmediatelySkipped и не hideContent
		if (startImmediatelySkipped || (hideContent && !isBundleLevel2)) {
			// Если нужно сразу показать в финальном состоянии или скрыть контент (но не для bundle level 2) - вызываем callback
			if (onAnimationComplete && !hideContent) {
				onAnimationComplete();
			}
			
			// Для bundle level 2 все равно запускаем полную анимацию
			if (isBundleLevel2 && !startImmediatelySkipped) {
				// Запускаем полную анимацию для bundle level 2 (поднятие + кручение)
				const riseTimer = window.setTimeout(() => {
					if (!disableVerticalOffset) {
						setVerticalOffset(-250);
					}
				}, 50);
				
				const timer1 = window.setTimeout(() => {
					setIsAnimating(false);
					if (onAnimationComplete) {
						onAnimationComplete();
					}
				}, 3000);
				
				const timer2 = window.setTimeout(() => {
					// Для bundle level 2 wtf иконка остается видимой, не скрываем
					if (!isBundleLevel2) {
						setShowImage(false);
					}
				}, 3000);
				
				setAnimationTimers([riseTimer, timer1, timer2]);
				
				return () => {
					[riseTimer, timer1, timer2].forEach(timer => clearTimeout(timer));
				};
			}
			
			return; // Не запускаем таймеры
		}
		
		// Автоматически запускаем анимацию
		// Анимация подъема карточки на 250 пикселей вверх (если не отключено)
		const riseTimer = window.setTimeout(() => {
			if (!disableVerticalOffset) {
				setVerticalOffset(-250);
			}
		}, 50);
		
		const timer1 = window.setTimeout(() => {
			setIsAnimating(false);
			if (onAnimationComplete) {
				onAnimationComplete();
			}
		}, 3000);
		
		const timer2 = window.setTimeout(() => {
			// Для bundle level 2 wtf иконка остается видимой
			if (!isBundleLevel2) {
				setShowImage(false);
				// После исчезновения wtf иконки показываем контент
				setShowContentAfterWtf(true);
			}
		}, 3000);
		
		setAnimationTimers([riseTimer, timer1, timer2]);

		return () => {
			[riseTimer, timer1, timer2].forEach(timer => clearTimeout(timer));
		};
	}, [finalColor, onAnimationComplete, startImmediatelySkipped, disableVerticalOffset, hideContent, isBundleLevel2]);

	// Отслеживаем изменение isBundleLevel2 с true на false для показа контента
	useEffect(() => {
		if (!isBundleLevel2 && amount !== '') {
			// Если isBundleLevel2 изменился с true на false и amount не пустой, показываем контент
			setShowContentAfterBundleLevel2(true);
		}
	}, [isBundleLevel2, amount]);

		const skipAnimation = () => {
		if (!isAnimating) return;
		
		animationTimers.forEach(timer => clearTimeout(timer));
		setAnimationTimers([]);
		
		// Отключаем transition для мгновенного перемещения
		setTransitionDisabled(true);
		
		setIsAnimating(false);
		setShowImage(false);
		// При скипе сразу показываем контент
		setShowContentAfterWtf(true);
		if (!disableVerticalOffset) {
			setVerticalOffset(-250);
		}
		
		if (onAnimationComplete) {
			onAnimationComplete();
		}
	};

	// Предоставляем функцию skipAnimation родительскому компоненту через ref
	useImperativeHandle(ref, () => ({
		skipAnimation
	}));

	// Генерируем keyframes для каждого цвета
	const redOpacityKeyframes = useMemo(() => 
		colorSequence.length > 0 ? generateOpacityKeyframes(colorSequence, 'red') : '',
		[colorSequence]
	);
	const blueOpacityKeyframes = useMemo(() => 
		colorSequence.length > 0 ? generateOpacityKeyframes(colorSequence, 'blue') : '',
		[colorSequence]
	);
	const goldOpacityKeyframes = useMemo(() => 
		colorSequence.length > 0 ? generateOpacityKeyframes(colorSequence, 'gold') : '',
		[colorSequence]
	);
	const whiteOpacityKeyframes = useMemo(() => 
		colorSequence.length > 0 ? generateOpacityKeyframes(colorSequence, 'white') : '',
		[colorSequence]
	);

	// Рендер содержимого карточки в зависимости от конфигурации
	const renderCardContent = () => {
		// Базовый стиль для шрифта
		const baseFontStyle = {
			fontFamily: 'Bowlby One SC, cursive, sans-serif',
			fontWeight: 400,
		};

		// Стили для stroke слоя
		const strokeStyle = {
			...baseFontStyle,
			position: 'absolute' as const,
			bottom: '4px',
			left: '50%',
			transform: 'translateX(-50%)',
			fontSize: '26px',
			letterSpacing: '0px',
			color: 'transparent',
			WebkitTextStroke: `3px ${colors.black}`,
			textStroke: `3px ${colors.black}`,
			whiteSpace: 'nowrap' as const,
		};

		// Стили для fill слоя
		const fillStyle = {
			...baseFontStyle,
			position: 'absolute' as const,
			bottom: '4px',
			left: '50%',
			transform: 'translateX(-50%)',
			fontSize: '26px',
			letterSpacing: '0px',
			color: colors.white,
			WebkitTextStroke: '0 transparent',
			textStroke: '0 transparent',
			textShadow: 'none',
			whiteSpace: 'nowrap' as const,
		};

		// Если hideContent или isBundleLevel2, контент всегда скрыт (кроме случая, когда bundle level 2 скрыт)
		// Для не-bundle карточек контент скрыт до исчезновения wtf иконки
		
		// Определяем, когда показывать контент
		// Для bundle level 2: показываем только если showContentAfterBundleLevel2 = true
		// Для обычных карточек: показываем только если showContentAfterWtf = true (после исчезновения wtf иконки)
		// Для hideContent: никогда не показываем
		const shouldShowContent = hideContent ? false : 
			(isBundleLevel2 ? showContentAfterBundleLevel2 : showContentAfterWtf);
		
		const containerStyle = {
			position: 'absolute' as const,
			top: 0,
			left: 0,
			width: '100%',
			height: '100%',
			animation: shouldShowContent ? 'cardContentAppear 0.75s ease-out forwards' : 'none',
			transform: shouldShowContent ? 'scale(1)' : 'scale(0)',
			opacity: shouldShowContent ? 1 : 0,
			transformOrigin: 'center center',
			zIndex: 1,
		};

		if (configType === 'coins') {
			return (
				<div style={containerStyle}>
				<img 
					src={coinIcon} 
					alt="coin" 
					style={{ 
						position: 'absolute',
						width: '88px', 
						height: '88px',
						top: '-9px',
						right: '-6px',
						filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						transform: 'scaleX(-1)',
					}} 
				/>
				<img 
					src={coinIcon} 
					alt="coin" 
					style={{ 
						position: 'absolute',
						width: '40px', 
						height: '40px',
						top: '34px',
						left: '-16px',
						transform: 'rotate(-45deg) scaleX(-1)',
					}} 
				/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'defence') {
			return (
				<div style={containerStyle}>
					<img 
						src={defenceIcon} 
						alt="defence" 
						style={{ 
							position: 'absolute',
							width: '90px', 
							height: '94px',
							top: '-16px',
							right: '-8px',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
							objectFit: 'contain',
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'attack') {
			return (
				<div style={containerStyle}>
					<img 
						src={attackIcon} 
						alt="attack" 
						style={{ 
							position: 'absolute',
							width: '93px', 
							height: '93px',
							top: '-14px',
							right: '-8px',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
							transform: 'scaleX(-1)',
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'talent points') {
			return (
				<div style={containerStyle}>
					<img 
						src={skillsIcon} 
						alt="talent points" 
						style={{ 
							position: 'absolute',
							width: '100px', 
							height: '100px',
							top: '0',
							right: '0',
							transform: 'rotate(0deg)',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'xp points') {
			return (
				<div style={{...containerStyle, overflow: 'visible'}}>
					<img 
						src={energyIcon} 
						alt="xp points" 
						style={{ 
							position: 'absolute',
							top: '-10px',
							right: '-12px',
							width: '93px',
							height: '93px',
							transform: 'scaleX(-1) rotate(15deg)',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						}} 
					/>
					<img 
						src={miniEnergyIcon} 
						alt="mini energy" 
						style={{ 
							position: 'absolute',
							top: '36px',
							right: '65px',
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'fraction points') {
			return (
				<div style={containerStyle}>
					<img 
						src={gerbIcon} 
						alt="fraction points" 
						style={{ 
							position: 'absolute',
							width: '72px', 
							height: '90px',
							top: '0',
							right: '0',
							transform: 'rotate(-15deg)',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						}} 
					/>
					<img 
						src={gerbIcon} 
						alt="fraction points small" 
						style={{ 
							position: 'absolute',
							width: '32px', 
							height: '40px',
							top: '34px',
							left: '0',
							transform: 'rotate(15deg)',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'stars') {
			return (
				<div style={containerStyle}>
					<img 
						src={starIcon} 
						alt="stars" 
						style={{ 
							position: 'absolute',
							width: '88px', 
							height: '88px',
							top: '-10px',
							left: '30px',
							transform: 'rotate(-15deg)',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						}} 
					/>
					<img 
						src={starIcon} 
						alt="stars" 
						style={{ 
							position: 'absolute',
							width: '40px', 
							height: '40px',
							top: '39px',
							left: '-6px',
							transform: 'rotate(15deg)',
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'attack boost') {
			const displayAmount = amount.includes('%') ? amount.replace('%', ' %') : `${amount} %`;
			return (
				<div style={containerStyle}>
					<img 
						src={attackIcon} 
						alt="attack boost" 
						style={{ 
							position: 'absolute',
							width: '93px', 
							height: '93px',
							top: '-14px',
							right: '-8px',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
							transform: 'scaleX(-1)',
						}} 
					/>
					<div style={strokeStyle}>{displayAmount}</div>
					<div style={fillStyle}>{displayAmount}</div>
				</div>
			);
		}

		if (configType === 'defence boost') {
			const displayAmount = amount.includes('%') ? amount.replace('%', ' %') : `${amount} %`;
			return (
				<div style={containerStyle}>
					<img 
						src={defenceIcon} 
						alt="defence boost" 
						style={{ 
							position: 'absolute',
							width: '90px', 
							height: '94px',
							top: '-16px',
							right: '-8px',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
							objectFit: 'contain',
						}} 
					/>
					<div style={strokeStyle}>{displayAmount}</div>
					<div style={fillStyle}>{displayAmount}</div>
				</div>
			);
		}

		if (configType === 'gold production boost') {
			const displayAmount = amount.includes('%') ? amount.replace('%', ' %') : `${amount} %`;
			return (
				<div style={containerStyle}>
				<img 
					src={coinIcon} 
					alt="gold production boost" 
					style={{ 
						position: 'absolute',
						width: '88px', 
						height: '88px',
						top: '-9px',
						right: '-6px',
						filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						transform: 'scaleX(-1)',
					}} 
				/>
					<div style={strokeStyle}>{displayAmount}</div>
					<div style={fillStyle}>{displayAmount}</div>
				</div>
			);
		}

		if (configType === 'xp production boost') {
			const displayAmount = amount.includes('%') ? amount.replace('%', ' %') : `${amount} %`;
			return (
				<div style={containerStyle}>
					<img 
						src={energyIcon} 
						alt="xp production boost" 
						style={{ 
							position: 'absolute',
							top: '0',
							right: '0',
							filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 20px rgba(0, 0, 0, 0.3))',
						}} 
					/>
					<img 
						src={miniEnergyIcon} 
						alt="mini energy" 
						style={{ 
							position: 'absolute',
							top: '36px',
							right: '65px',
						}} 
					/>
					<div style={strokeStyle}>{displayAmount}</div>
					<div style={fillStyle}>{displayAmount}</div>
				</div>
			);
		}

		return null;
	};

	return (
		<>
			<style>
				{`
				@keyframes sequenceSizeAnimation {
					0% {
						width: 110px;
						margin-left: 0px;
					}
					5% {
						width: 4px;
						margin-left: 53px;
					}
					10% {
						width: 110px;
						margin-left: 0px;
					}
					17.5% {
						width: 4px;
						margin-left: 53px;
					}
					25% {
						width: 110px;
						margin-left: 0px;
					}
					35% {
						width: 4px;
						margin-left: 53px;
					}
					45% {
						width: 110px;
						margin-left: 0px;
					}
					57.5% {
						width: 4px;
						margin-left: 53px;
					}
					70% {
						width: 110px;
						margin-left: 0px;
					}
					85% {
						width: 4px;
						margin-left: 53px;
					}
					100% {
						width: 110px;
						margin-left: 0px;
					}
				}

				@keyframes redOpacity {
					${redOpacityKeyframes}
				}

				@keyframes blueOpacity {
					${blueOpacityKeyframes}
				}

				@keyframes goldOpacity {
					${goldOpacityKeyframes}
				}

				@keyframes whiteOpacity {
					${whiteOpacityKeyframes}
				}


				@keyframes borderSequenceAnimation {
					0% {
						width: 110px;
						margin-left: 0px;
					}
					5% {
						width: 4px;
						margin-left: 53px;
					}
					10% {
						width: 110px;
						margin-left: 0px;
					}
					17.5% {
						width: 4px;
						margin-left: 53px;
					}
					25% {
						width: 110px;
						margin-left: 0px;
					}
					35% {
						width: 4px;
						margin-left: 53px;
					}
					45% {
						width: 110px;
						margin-left: 0px;
					}
					57.5% {
						width: 4px;
						margin-left: 53px;
					}
					70% {
						width: 110px;
						margin-left: 0px;
					}
					85% {
						width: 4px;
						margin-left: 53px;
					}
					100% {
						width: 110px;
						margin-left: 0px;
					}
				}

				@keyframes imageScaleAnimation {
					0% {
						transform: scaleX(1);
					}
					5% {
						transform: scaleX(0);
					}
					10% {
						transform: scaleX(1);
					}
					17.5% {
						transform: scaleX(0);
					}
					25% {
						transform: scaleX(1);
					}
					35% {
						transform: scaleX(0);
					}
					45% {
						transform: scaleX(1);
					}
					57.5% {
						transform: scaleX(0);
					}
					70% {
						transform: scaleX(1);
					}
					85% {
						transform: scaleX(0);
					}
					100% {
						transform: scaleX(1);
					}
				}

				@keyframes imageFinalAnimation {
					0% {
						transform: scale(1);
						opacity: 1;
					}
					25% {
						transform: scale(1.25);
						opacity: 1;
					}
					50% {
						transform: scale(1);
						opacity: 1;
					}
					75% {
						transform: scale(1.5);
						opacity: 1;
					}
					100% {
						transform: scale(0);
						opacity: 0;
					}
				}

				@keyframes cardContentAppear {
					0% {
						transform: scale(0);
						opacity: 0;
					}
					50% {
						transform: scale(1.25);
						opacity: 1;
					}
					100% {
						transform: scale(1);
						opacity: 1;
					}
				}
				`}
			</style>
			<div style={{ 
				position: 'relative', 
				width: '110px', 
				height: '130px',
				transform: `translateY(${verticalOffset}px)`,
				transition: transitionDisabled ? 'none' : 'transform 500ms ease-out',
			}}>
				{/* Фиолетовый прямоугольник с градиентом */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						background: 'linear-gradient(30deg, #E1C3FF 0%, #E1C3FF 1%, #694CD0 100%)',
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, redOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence.length > 9 && colorSequence[9] === 'red' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
						zIndex: 1,
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								transform: wtfIconScale !== 1 ? `scale(${wtfIconScale})` : undefined,
								transition: wtfIconScale !== 1 ? 'transform 200ms ease-out' : undefined,
								transformOrigin: 'center center',
								opacity: wtfIconScale === 0 ? 0 : 1,
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
					{/* Слой с внутренними тенями поверх всего контента */}
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						borderRadius: '12px',
						boxShadow: 'inset 6px 0 4px rgba(255, 255, 255, 0.5), inset 0 -6px 4px rgba(255, 255, 255, 0.5), inset 5px 0 4px rgba(255, 255, 255, 0.5), inset 0 -5px 4px rgba(255, 255, 255, 0.5)',
						pointerEvents: 'none',
						zIndex: 3,
					}} />
				</div>
				
				{/* Серо-бежевый прямоугольник с градиентом */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						background: 'linear-gradient(30deg, #00B4D8 0%, #00B4D8 20%, #90E0EF 100%)',
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, blueOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence.length > 9 && colorSequence[9] === 'blue' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
						zIndex: 1,
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								transform: wtfIconScale !== 1 ? `scale(${wtfIconScale})` : undefined,
								transition: wtfIconScale !== 1 ? 'transform 200ms ease-out' : undefined,
								transformOrigin: 'center center',
								opacity: wtfIconScale === 0 ? 0 : 1,
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
					{/* Слой с внутренними тенями поверх всего контента */}
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						borderRadius: '12px',
						boxShadow: 'inset 6px 0 4px rgba(255, 255, 255, 0.5), inset 0 -6px 4px rgba(255, 255, 255, 0.5), inset 5px 0 4px rgba(255, 255, 255, 0.5), inset 0 -5px 4px rgba(255, 255, 255, 0.5)',
						pointerEvents: 'none',
						zIndex: 3,
					}} />
				</div>
				
				{/* Gold прямоугольник с градиентом */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						background: 'linear-gradient(30deg, #F2BB16 0%, #F2BB16 1%, #9E2A2B 100%)',
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, goldOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence.length > 9 && colorSequence[9] === 'gold' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
						zIndex: 1,
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								transform: wtfIconScale !== 1 ? `scale(${wtfIconScale})` : undefined,
								transition: wtfIconScale !== 1 ? 'transform 200ms ease-out' : undefined,
								transformOrigin: 'center center',
								opacity: wtfIconScale === 0 ? 0 : 1,
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
					{/* Слой с внутренними тенями поверх всего контента */}
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						borderRadius: '12px',
						boxShadow: 'inset 6px 0 4px rgba(255, 255, 255, 0.5), inset 0 -6px 4px rgba(255, 255, 255, 0.5), inset 5px 0 4px rgba(255, 255, 255, 0.5), inset 0 -5px 4px rgba(255, 255, 255, 0.5)',
						pointerEvents: 'none',
						zIndex: 3,
					}} />
				</div>
				
				{/* White прямоугольник с градиентом */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						background: 'linear-gradient(30deg, #F0E6DA 0%, #F0E6DA 1%, #737C88 100%)',
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, whiteOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence.length > 9 && colorSequence[9] === 'white' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
						zIndex: 1,
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								transform: wtfIconScale !== 1 ? `scale(${wtfIconScale})` : undefined,
								transition: wtfIconScale !== 1 ? 'transform 200ms ease-out' : undefined,
								transformOrigin: 'center center',
								opacity: wtfIconScale === 0 ? 0 : 1,
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
					{/* Слой с внутренними тенями поверх всего контента */}
					<div style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						borderRadius: '12px',
						boxShadow: 'inset 6px 0 4px rgba(255, 255, 255, 0.5), inset 0 -6px 4px rgba(255, 255, 255, 0.5), inset 5px 0 4px rgba(255, 255, 255, 0.5), inset 0 -5px 4px rgba(255, 255, 255, 0.5)',
						pointerEvents: 'none',
						zIndex: 3,
					}} />
				</div>
				
				{/* Единый контур для всех прямоугольников */}
				{hasAnimated && (
					<div style={{
						width: '110px',
						height: '130px',
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						borderStyle: 'solid',
						borderColor: 'black',
						borderTopWidth: '4px',
						borderBottomWidth: '4px',
						borderLeftWidth: '4px',
						borderRightWidth: '4px',
						animation: isAnimating && colorSequence.length > 0 ? 'borderSequenceAnimation 2s linear forwards' : 'none',
						position: 'absolute',
						pointerEvents: 'none',
						boxSizing: 'border-box',
						zIndex: 4,
					}} />
				)}
			</div>
		</>
	);
});

AnimatedCard.displayName = 'AnimatedCard';

export default AnimatedCard;

