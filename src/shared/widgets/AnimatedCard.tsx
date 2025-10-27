import { useState, useMemo, useEffect, useImperativeHandle, forwardRef } from 'react';
import { colors } from '../../core/app_colors';
import wtfIcon from '../../assets/chests/wtf.svg';
import coinIcon from '../../assets/top-bottom-bar-icons/coin.svg';
import defenceIcon from '../../assets/tile-info/defend.svg';
import attackIcon from '../../assets/tile-info/attack.svg';
import skillsIcon from '../../assets/chests/book.svg';
import energyIcon from '../../assets/chests/lightning.svg';
import miniEnergyIcon from '../../assets/chests/minilightning.svg';
import { addFontStyles } from '../../core/fonts';

// Добавляем стили шрифтов
addFontStyles();

type Color = 'red' | 'blue' | 'green';
type ConfigType = 'coins' | 'attack' | 'defence' | 'skills' | 'energy';

interface AnimatedCardProps {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	onAnimationComplete?: () => void;
	startImmediatelySkipped?: boolean; // Если true, карточка сразу показывается в финальном состоянии
	disableVerticalOffset?: boolean; // Если true, отключает вертикальное смещение
}

export interface AnimatedCardRef {
	skipAnimation: () => void;
}

// Генерация последовательности из 10 цветов, начиная с финального цвета
const generateColorSequence = (finalColor: Color): Color[] => {
	const colors: Color[] = ['red', 'blue', 'green'];
	const sequence: Color[] = new Array(10);
	
	// Фаза 9 (финальная) - получаем на вход
	sequence[9] = finalColor;
	
	// Пара 8-7 - одинаковые, но отличаются от фазы 9
	const availableFor87 = colors.filter(c => c !== sequence[9]);
	const colorFor87 = availableFor87[Math.floor(Math.random() * availableFor87.length)];
	sequence[8] = colorFor87;
	sequence[7] = colorFor87;
	
	// Пара 6-5 - одинаковые, но отличаются от пары 8-7
	const availableFor65 = colors.filter(c => c !== sequence[8]);
	const colorFor65 = availableFor65[Math.floor(Math.random() * availableFor65.length)];
	sequence[6] = colorFor65;
	sequence[5] = colorFor65;
	
	// Пара 4-3 - одинаковые, но отличаются от пары 6-5
	const availableFor43 = colors.filter(c => c !== sequence[6]);
	const colorFor43 = availableFor43[Math.floor(Math.random() * availableFor43.length)];
	sequence[4] = colorFor43;
	sequence[3] = colorFor43;
	
	// Пара 2-1 - одинаковые, но отличаются от пары 4-3
	const availableFor21 = colors.filter(c => c !== sequence[4]);
	const colorFor21 = availableFor21[Math.floor(Math.random() * availableFor21.length)];
	sequence[2] = colorFor21;
	sequence[1] = colorFor21;
	
	// Фаза 0 - одиночная, отличается от пары 2-1
	const availableFor0 = colors.filter(c => c !== sequence[2]);
	sequence[0] = availableFor0[Math.floor(Math.random() * availableFor0.length)];
	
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

const AnimatedCard = forwardRef<AnimatedCardRef, AnimatedCardProps>(({ configType, finalColor, amount, onAnimationComplete, startImmediatelySkipped = false, disableVerticalOffset = false }, ref) => {
	const [isAnimating, setIsAnimating] = useState(!startImmediatelySkipped); // Если skip, не анимируем
	const [hasAnimated] = useState(true); // Нужно для отображения контента и границы
	const [showImage, setShowImage] = useState(!startImmediatelySkipped); // Если skip, не показываем wtf иконку
	const [animationTimers, setAnimationTimers] = useState<number[]>([]);
	const [colorSequence, setColorSequence] = useState<Color[]>([]);
	const [verticalOffset, setVerticalOffset] = useState(disableVerticalOffset ? 0 : (startImmediatelySkipped ? -250 : 0)); // Если disableVerticalOffset, всегда 0

	useEffect(() => {
		// Генерируем новую последовательность цветов при монтировании
		const newSequence = generateColorSequence(finalColor);
		setColorSequence(newSequence);
		
		if (startImmediatelySkipped) {
			// Если нужно сразу показать в финальном состоянии - вызываем callback
			if (onAnimationComplete) {
				onAnimationComplete();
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
			setShowImage(false);
		}, 3000);
		
		setAnimationTimers([riseTimer, timer1, timer2]);

		return () => {
			[riseTimer, timer1, timer2].forEach(timer => clearTimeout(timer));
		};
	}, [finalColor, onAnimationComplete, startImmediatelySkipped, disableVerticalOffset]);

	const skipAnimation = () => {
		if (!isAnimating) return;
		
		animationTimers.forEach(timer => clearTimeout(timer));
		setAnimationTimers([]);
		
		setIsAnimating(false);
		setShowImage(false);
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
	const greenOpacityKeyframes = useMemo(() => 
		colorSequence.length > 0 ? generateOpacityKeyframes(colorSequence, 'green') : '',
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
		};

		const containerStyle = {
			position: 'absolute' as const,
			top: 0,
			left: 0,
			width: '100%',
			height: '100%',
			animation: isAnimating && colorSequence.length > 0 ? 'cardContentAppear 0.75s ease-out 2.75s forwards' : 'none',
			transform: !isAnimating && hasAnimated ? 'scale(1)' : 'scale(0)',
			opacity: !isAnimating && hasAnimated ? 1 : 0,
			transformOrigin: 'center center',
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
							transform: 'rotate(-45deg)',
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
						}} 
					/>
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
				</div>
			);
		}

		if (configType === 'skills') {
			return (
				<div style={containerStyle}>
					<img 
						src={skillsIcon} 
						alt="skills" 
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

		if (configType === 'energy') {
			return (
				<div style={containerStyle}>
					<img 
						src={energyIcon} 
						alt="energy" 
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
					<div style={strokeStyle}>{amount}</div>
					<div style={fillStyle}>{amount}</div>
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

				@keyframes greenOpacity {
					${greenOpacityKeyframes}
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
				transition: 'transform 500ms ease-out',
			}}>
				{/* Фиолетовый прямоугольник с градиентом */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						background: `linear-gradient(to bottom, ${colors.purple_grad_dark}, ${colors.purple_grad_bright})`,
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, redOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence[9] === 'red' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
				</div>
				
				{/* Серо-бежевый прямоугольник с градиентом */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						background: `linear-gradient(to bottom, ${colors.grey_grad_bright}, ${colors.beige_grad_dark})`,
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, blueOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence[9] === 'blue' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
				</div>
				
				{/* Зеленый прямоугольник */}
				<div 
					style={{
						width: '110px',
						height: '130px',
						backgroundColor: 'green',
						marginTop: '0px',
						marginLeft: '0px',
						borderRadius: '12px',
						animation: isAnimating && colorSequence.length > 0 ? 'sequenceSizeAnimation 2s linear forwards, greenOpacity 2s step-end forwards' : 'none',
						position: 'absolute',
						opacity: hasAnimated && !isAnimating && colorSequence[9] === 'green' ? 1 : (!isAnimating ? 0 : undefined),
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						overflow: 'hidden',
						boxSizing: 'border-box',
					}}>
					{showImage && (
						<img 
							src={wtfIcon} 
							alt="wtf" 
							style={{ 
								width: '60px', 
								height: '60px',
								animation: isAnimating && colorSequence.length > 0 ? 'imageScaleAnimation 2s linear forwards, imageFinalAnimation 1s ease-in-out 2s forwards' : 'none',
							}} 
						/>
					)}
					{renderCardContent()}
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
					}} />
				)}
			</div>
		</>
	);
});

AnimatedCard.displayName = 'AnimatedCard';

export default AnimatedCard;

