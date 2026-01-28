import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { contributeTileUpgrade, contributeMineUpgrade } from '../../../api/game';
import { useTranslation } from '../../../localization';
import coinIcon from '../../../assets/common/coin.png';

// CSS анимация для вращения монетки
const coinSpinKeyframes = `
@keyframes coinSpin {
  from { transform: translateY(0px) translateX(6px) rotate(0deg); }
  to { transform: translateY(0px) translateX(6px) rotate(360deg); }
}
`;

// Добавляем стили в head
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = coinSpinKeyframes;
  document.head.appendChild(style);
}

interface TileModalGoldContributionProps {
	balance: number;
	currentGoal?: number;
	maxGoal?: number;
	zone?: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	level?: number;
	tileId?: string;
	mineId?: string;
	onClose: () => void;
}

// Текст цели с монеткой
function GoalText({
	currentGoal = 100,
	maxGoal = 1000,
	isAnimating = false,
	isCoinSpinning = false,
	label,
}: {
	currentGoal?: number;
	maxGoal?: number;
	isAnimating?: boolean;
	isCoinSpinning?: boolean;
	label: string;
}): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 16,
			left: 16,
			display: 'flex',
			alignItems: 'center',
			gap: 0, // Без промежутка между текстом и монеткой
			zIndex: 80,
			transform: isAnimating ? 'scale(1.2)' : 'scale(1)',
			transition: 'transform 0.3s ease-in-out',
		}}>
		<div style={{
			...BoldTitle(),
			fontSize: 22,
			letterSpacing: '-1px',
			whiteSpace: 'nowrap',
		} as React.CSSProperties}>
			{label} {currentGoal}/{maxGoal}
		</div>
			<div style={{
				width: 20,
				height: 20,
				backgroundImage: `url(${coinIcon})`,
				backgroundSize: 'contain',
				backgroundRepeat: 'no-repeat',
				backgroundPosition: 'center',
				transform: 'translateY(0px) translateX(6px) scaleX(-1)', // Как в тексте с балансом
				animation: isCoinSpinning ? 'coinSpin 0.1s linear infinite' : 'none',
			}} />
		</div>
	);
}

// Внутренний контейнер
function InnerContainer({
	currentGoal = 100,
	maxGoal = 1000,
	isAnimating = false,
	isCoinSpinning = false,
	isNotEnoughGold = false,
	goalLabel,
	inputValue,
	onInputChange,
	onNumberClick,
	isTextAnimating,
	isBorderAnimating,
	notEnoughText,
	failureText,
}: {
	currentGoal?: number;
	maxGoal?: number;
	isAnimating?: boolean;
	isCoinSpinning?: boolean;
	isNotEnoughGold?: boolean;
	goalLabel: string;
	inputValue: string;
	onInputChange: (value: string) => void;
	onNumberClick: (value: number) => void;
	isTextAnimating: boolean;
	isBorderAnimating: boolean;
	notEnoughText: string;
	failureText: string;
}): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 104,
			left: 16 - 2, // Сдвинут на 2px влево
			width: 326,
			height: isNotEnoughGold ? 234 : 210, // Увеличиваем на 24px при растяжении
			background: colors.blue_light_bright_container,
			borderRadius: 11,
			border: `1px solid ${colors.black}`,
			zIndex: 40,
			transition: 'height 0.3s ease-in-out',
			overflow: 'hidden', // Обрезаем AdditionalRectangle
		}}>
			<GoalText
				currentGoal={currentGoal}
				maxGoal={maxGoal}
				isAnimating={isAnimating}
				isCoinSpinning={isCoinSpinning}
				label={goalLabel}
			/>
			<AdditionalRectangle 
				inputValue={inputValue} 
				onInputChange={onInputChange} 
				onNumberClick={onNumberClick}
				isNotEnoughGold={isNotEnoughGold}
				isTextAnimating={isTextAnimating}
				isBorderAnimating={isBorderAnimating}
				notEnoughText={notEnoughText}
				failureText={failureText}
			/>
		</div>
	);
}

// Квадрат с градиентом и числом
function TimeBlock({ left, value, onNumberClick }: { left: number; value: number; onNumberClick: (value: number) => void }): ReactElement {
	return (
		<div 
			onClick={() => onNumberClick(value)}
			style={{
				position: 'absolute',
				top: 0,
				left,
				width: 95.33,
				height: 36,
				background: `linear-gradient(to bottom, ${colors.blue_grad_bright} 0%, ${colors.blue_container} 95%)`,
				border: `1px solid ${colors.black}`,
				borderRadius: 12,
				boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				cursor: 'pointer',
				zIndex: 80,
			}}>
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '-1px',
				color: colors.white,
			} as React.CSSProperties}>
				{value}
			</div>
		</div>
	);
}

// Три квадрата
function ThreeSquares({ onNumberClick, isNotEnoughGold = false }: { onNumberClick: (value: number) => void; isNotEnoughGold?: boolean }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: isNotEnoughGold ? 68 + 24 : 68, // Сдвигаем вниз на 24px при растяжении
			left: 12,
			width: 95.33 * 3 + 8 * 2, // 3 квадрата + 2 промежутка
			height: 36,
			transition: 'top 0.3s ease-in-out',
		}}>
			<TimeBlock left={0} value={50} onNumberClick={onNumberClick} />
			<TimeBlock left={95.33 + 8} value={100} onNumberClick={onNumberClick} /> {/* 95.33 + 8px промежуток */}
			<TimeBlock left={95.33 * 2 + 8 * 2} value={200} onNumberClick={onNumberClick} /> {/* 95.33 * 2 + 8px * 2 промежутка */}
		</div>
	);
}

// Красный контур для поля ввода
function InputFieldBorder({ isAnimating = false }: { isAnimating?: boolean }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 12,
			left: 12,
			width: 302,
			height: 44,
			border: `2px solid ${colors.red}`,
			borderRadius: 10,
			zIndex: 85,
			opacity: 1,
			clipPath: isAnimating ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)', // Скрыт справа в покое, виден полностью при анимации
			transition: 'clip-path 0.3s ease-in-out',
		}} />
	);
}

// Поле для ввода
function InputField({ value, onChange }: { value: string; onChange: (value: string) => void }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 12,
			left: 12,
			width: 302,
			height: 44,
			background: colors.blue_shadow,
			border: `1px solid ${colors.black}`,
			borderRadius: 10,
			zIndex: 80,
		}}>
			<input
				type="text"
				inputMode="numeric"
				pattern="[0-9]*"
				value={value}
				onChange={(e) => {
					// Удаляем все нецифровые символы
					const cleanValue = e.target.value.replace(/[^0-9]/g, '');
					onChange(cleanValue);
				}}
				onKeyDown={(e) => {
					// Разрешаем только цифры, Backspace, Delete, Tab, Escape, Enter
					if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
						e.preventDefault();
					}
				}}
				style={{
					width: '100%',
					height: '100%',
					background: 'transparent',
					border: 'none',
					outline: 'none',
					padding: '0 12px',
					...BoldTitle(),
					fontSize: 20,
					letterSpacing: '-1px',
					color: colors.white,
				} as React.CSSProperties}
				placeholder="0"
			/>
		</div>
	);
}

// Текст failure
function FailureText({ isNotEnoughGold = false, text }: { isNotEnoughGold?: boolean; text: string }): ReactElement {
	const { language } = useTranslation();
	const isRussian = language === 'ru';
	const textFontSize = isRussian ? 16 : 22;
	const textLineHeight = isRussian ? '16px' : '22px';
	
	return (
		<div style={{
			position: 'absolute',
			top: isNotEnoughGold ? 120 - 6 + 2 - 1 + 24 - 4 : 120 - 6 + 2 - 1 - 4, // Поднят на 4px
			left: 12,
			...BoldTitle(),
			fontSize: textFontSize,
			lineHeight: textLineHeight,
			letterSpacing: '-1px',
			color: colors.white,
			zIndex: 80,
			transition: 'top 0.3s ease-in-out',
		} as React.CSSProperties}>
			{text}
		</div>
	);
}

// Текст "Not enough gold"
function NotEnoughGoldText({ isTextAnimating = false, text }: { isTextAnimating?: boolean; text: string }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
        top: isTextAnimating ? 64 - 30 - 5 + 30 : 64 - 30 - 5,
			left: 12,
			...BoldTitle(),
			fontSize: 14,
			letterSpacing: '-1px',
			color: colors.red,
			zIndex: 70, // Ниже поля ввода (zIndex: 80)
			transition: 'top 0.3s ease-in-out, z-index 0.3s ease-in-out',
		} as React.CSSProperties}>
			{text}
		</div>
	);
}

// Дополнительный прямоугольник
function AdditionalRectangle({
	inputValue,
	onInputChange,
	onNumberClick,
	isNotEnoughGold = false,
	isTextAnimating = false,
	isBorderAnimating = false,
	notEnoughText,
	failureText,
}: {
	inputValue: string;
	onInputChange: (value: string) => void;
	onNumberClick: (value: number) => void;
	isNotEnoughGold?: boolean;
	isTextAnimating?: boolean;
	isBorderAnimating?: boolean;
	notEnoughText: string;
	failureText: string;
}): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 210 - 156 + 1, // Относительно InnerContainer: высота контейнера (210) - высота прямоугольника (156) + 1px
			left: 1, // Относительно InnerContainer: было 15px от ModalContainer, теперь 1px от InnerContainer
			width: 326,
			height: isNotEnoughGold ? 180 : 156,
			background: colors.blue_container,
			borderRadius: '0 0 10px 10px', // Острые верхние углы, скругленные нижние на 1px острее
			border: 'none',
			boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_elem_shadow_bright}`,
			zIndex: 70, // Выше маски (маска имеет zIndex: 60)
			transition: 'height 0.3s ease-in-out',
		}}>
			<InputField value={inputValue} onChange={onInputChange} />
			<InputFieldBorder isAnimating={isBorderAnimating} />
			<ThreeSquares onNumberClick={onNumberClick} isNotEnoughGold={isNotEnoughGold} />
			<NotEnoughGoldText isTextAnimating={isTextAnimating} text={notEnoughText} />
			<FailureText isNotEnoughGold={isNotEnoughGold} text={failureText} />
		</div>
	);
}

// Маска для кнопки
function ButtonMask({ isVisible, isNotEnoughGold = false }: { isVisible: boolean; isNotEnoughGold?: boolean }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: isNotEnoughGold ? 356 : 332, // Синхронизировано с кнопкой (bottom = 14px)
			left: 14,
			width: 326,
			height: 48,
			background: colors.blue_dark_container,
			opacity: 0.2, // 20% прозрачность
			borderRadius: 10,
			transform: isVisible ? 'translateY(-48px)' : 'translateY(0px)', // Поднимается на свою высоту
			zIndex: 60, // Выше кнопки
			overflow: 'hidden', // Обрезается по размеру кнопки
			maskImage: isVisible ? 'linear-gradient(to bottom, transparent 0%, transparent 50%, black 100%)' : 'linear-gradient(to bottom, black 0%, black 50%, transparent 100%)',
			WebkitMaskImage: isVisible ? 'linear-gradient(to bottom, transparent 0%, transparent 50%, black 100%)' : 'linear-gradient(to bottom, black 0%, black 50%, transparent 100%)',
			transition: 'transform 0.3s ease-in-out, top 0.3s ease-in-out',
		}} />
	);
}

// Контейнер с текстом и монеткой
function BalanceWithCoin({
	balance,
	isCoinSpinning = false,
	label,
	titleMultiline = false,
}: {
	balance: number;
	isCoinSpinning?: boolean;
	label: string;
	titleMultiline?: boolean;
}): ReactElement {
	const displayBalance = Math.floor(balance);
	return (
		<div style={{
			position: 'absolute',
			top: titleMultiline ? 74 : 62, // Опускаем вниз на 12px если заголовок многострочный
			left: 16 - 2, // Сдвинут на 2px влево
			display: 'flex',
			alignItems: 'center',
			gap: 0, // Без промежутка между текстом и монеткой
			zIndex: 80,
			transition: 'top 0.3s ease-in-out',
		}}>
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '-1px',
			} as React.CSSProperties}>
				{label}: {displayBalance}
			</div>
			<div style={{
				width: 20,
				height: 20,
				backgroundImage: `url(${coinIcon})`,
				backgroundSize: 'contain',
				backgroundRepeat: 'no-repeat',
				backgroundPosition: 'center',
				transform: 'translateY(0px) translateX(6px)', // Опущена на 1px (было -1, стало 0) и сдвинута вправо на 6px
				animation: isCoinSpinning ? 'coinSpin 0.1s linear infinite' : 'none',
			}} />
		</div>
	);
}

export default function TileModalGoldContribution({ 
	balance,
	currentGoal = 100,
	maxGoal = 1000,
	tileId,
	mineId,
	onClose
}: TileModalGoldContributionProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 6px)' : 'calc(var(--font-size-title) + 4px)';
	
	const goalLabel = t('map/gold_contribution/goal_label');
	const notEnoughText = t('map/gold_contribution/not_enough_gold');
	const failureText = t('map/gold_contribution/failure_fee');
	const balanceLabel = t('map/gold_contribution/your_balance');
	const [inputValue, setInputValue] = React.useState('');
	const [goalValue, setGoalValue] = React.useState(currentGoal);
	const [isGoalAnimating, setIsGoalAnimating] = React.useState(false);
	const [isCoinSpinning, setIsCoinSpinning] = React.useState(false);
	const [currentBalance, setCurrentBalance] = React.useState(balance);
	const [isNotEnoughGold, setIsNotEnoughGold] = React.useState(false);
	const [isTextAnimating, setIsTextAnimating] = React.useState(false);
	const [isBorderAnimating, setIsBorderAnimating] = React.useState(false);
	const [isContributionAnimating, setIsContributionAnimating] = React.useState(false);
	
	// Синхронизируем goalValue с props currentGoal (актуальные данные из events)
	// НО не обновляем во время анимации вклада
	React.useEffect(() => {
		if (!isContributionAnimating) {
			// console.log(`🔄 [GoldContribution] Updating goalValue from ${goalValue} to ${currentGoal}`);
			setGoalValue(currentGoal);
		}
	}, [currentGoal, isContributionAnimating]);
	
	// Синхронизируем currentBalance с props balance
	// НО не обновляем во время анимации вклада
	React.useEffect(() => {
		if (!isContributionAnimating) {
			// console.log(`💰 [GoldContribution] Updating balance from ${currentBalance} to ${balance}`);
			setCurrentBalance(balance);
		}
	}, [balance, isContributionAnimating]);

	const handleNumberClick = (value: number) => {
		setInputValue(value.toString());
	};

	const triggerGoalAnimation = () => {
		setIsGoalAnimating(true);
		setTimeout(() => {
			setIsGoalAnimating(false);
		}, 300); // Длительность анимации 300ms
	};

	const handleContributeClick = async () => {
		const currentInputValue = parseInt(inputValue) || 0;
		if (currentInputValue > 0) {
			// Проверяем, достаточно ли золота
			if (currentInputValue > currentBalance) {
				setIsNotEnoughGold(true);
				// Запускаем анимацию текста после завершения анимации растяжения (300ms)
				setTimeout(() => {
					setIsTextAnimating(true);
					setIsBorderAnimating(true);
				}, 300);
				// Запускаем возврат всех анимаций одновременно через 1 секунду после завершения спуска (300ms + 300ms + 1000ms)
				setTimeout(() => {
					setIsTextAnimating(false);
					setIsBorderAnimating(false);
					setIsNotEnoughGold(false);
				}, 300 + 300 + 1000);
				return;
			}
			
		// Если есть tileId или mineId, отправляем запрос на сервер
		if (tileId || mineId) {
			try {
				if (tileId) {
					// console.log(`💰 Contributing ${currentInputValue} gold to tile ${tileId}`);
					await contributeTileUpgrade(tileId, currentInputValue);
				} else if (mineId) {
					// console.log(`💰 Contributing ${currentInputValue} gold to mine ${mineId}`);
					await contributeMineUpgrade(mineId, currentInputValue);
				}
				
				// console.log('✅ Gold contribution successful');
					
					// После успешного запроса запускаем анимацию
					setIsCoinSpinning(true);
					setIsContributionAnimating(true); // Блокируем синхронизацию с props во время анимации
					
					// Анимация уменьшения inputValue, currentBalance и увеличения goalValue
					let currentInput = currentInputValue;
					let currentGoal = goalValue;
					let currentBal = currentBalance;
					let step = 0;
					
					const animateStep = () => {
						if (currentInput > 0) {
							currentInput--;
							currentGoal++;
							currentBal--;
							setInputValue(currentInput.toString());
							setGoalValue(currentGoal);
							setCurrentBalance(currentBal);
							
							// Проверяем, кратно ли 50
							if (currentGoal % 50 === 0) {
								triggerGoalAnimation();
							}
							
							step++;
							// Скорость по группам
							let delay;
							if (step <= 50) {
								delay = 40;
							} else if (step <= 100) {
								delay = 30;
							} else if (step <= 150) {
								delay = 20;
							} else {
								delay = 20;
							}
							
							setTimeout(animateStep, delay);
						} else {
							setIsCoinSpinning(false);
							setIsContributionAnimating(false); // Разблокируем синхронизацию после анимации
							// console.log('✅ [GoldContribution] Animation finished, values will sync with props on next update');
						}
					};
					
					animateStep();
					
				} catch (error) {
					console.error('❌ Failed to contribute gold:', error);
					// В случае ошибки показываем ошибку пользователю
					setIsNotEnoughGold(true);
					setTimeout(() => {
						setIsTextAnimating(true);
						setIsBorderAnimating(true);
					}, 300);
					setTimeout(() => {
						setIsTextAnimating(false);
						setIsBorderAnimating(false);
						setIsNotEnoughGold(false);
					}, 300 + 300 + 1000);
				}
				return;
			}
			
			// Fallback: старая анимация без API запроса
			setIsCoinSpinning(true);
			
			// Анимация уменьшения inputValue, currentBalance и увеличения goalValue с ускорением
			let currentInput = currentInputValue;
			let currentGoal = goalValue;
			let currentBal = currentBalance;
			let step = 0;
			const animateStep = () => {
				if (currentInput > 0) {
					currentInput--;
					currentGoal++;
					currentBal--;
					setInputValue(currentInput.toString());
					setGoalValue(currentGoal);
					setCurrentBalance(currentBal);
					
					// Проверяем, кратно ли 50
					if (currentGoal % 50 === 0) {
						triggerGoalAnimation();
					}
					
					step++;
					// Скорость по группам: первые 50 - 40ms, вторые 50 - 30ms, третьи 50 - 20ms, остальные - 20ms
					let delay;
					if (step <= 50) {
						delay = 40; // Первые 50 чисел
					} else if (step <= 100) {
						delay = 30; // Вторые 50 чисел
					} else if (step <= 150) {
						delay = 20; // Третьи 50 чисел
					} else {
						delay = 20; // Остальные числа
					}
					
					setTimeout(animateStep, delay);
				} else {
					// Останавливаем вращение монетки когда анимация завершена
					setIsCoinSpinning(false);
				}
			};
			
			animateStep();
		}
	};

	// Определяем, длинный ли заголовок (для переноса)
	const title = t('map/gold_contribution/title');
	const isTitleMultiline = title.length > 16; // Если больше 16 символов, вероятно перенос

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={isNotEnoughGold ? 418 : 394}
			animateAppear
			appearDurationMs={400}
			title={t('map/gold_contribution/title')}
			titleFontSize={titleFontSize}
		>
			<InnerContainer
				currentGoal={goalValue}
				maxGoal={maxGoal}
				isAnimating={isGoalAnimating}
				isCoinSpinning={isCoinSpinning}
				isNotEnoughGold={isNotEnoughGold}
				goalLabel={goalLabel}
				inputValue={inputValue}
				onInputChange={setInputValue}
				onNumberClick={handleNumberClick}
				isTextAnimating={isTextAnimating}
				isBorderAnimating={isBorderAnimating}
				notEnoughText={notEnoughText}
				failureText={failureText}
			/>
			<BalanceWithCoin balance={currentBalance} isCoinSpinning={isCoinSpinning} label={balanceLabel} titleMultiline={isTitleMultiline} />
			<Button 
				text={t('map/contribute/button_contribute_gold')}
				top={isNotEnoughGold ? 356 : 332} 
				left={14} 
				onClick={handleContributeClick}
				palette="green"
			/>
			<ButtonMask isVisible={inputValue !== '' && inputValue !== '0'} isNotEnoughGold={isNotEnoughGold} />
		</ModalContainer>
	);
}
