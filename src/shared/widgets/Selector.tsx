import type { ReactElement } from 'react';
import { useState } from 'react';
import { colors } from '../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill } from '../../core/text_styles';
import checkboxIcon from '../../assets/tile-info/checkbox.svg';

interface SelectorProps {
	top: number | string;
	left: number;
	width?: number;
	height?: number;
	text: string;
}

export default function Selector({ 
	top, 
	left, 
	width = 150, 
	height = 44,
	text 
}: SelectorProps): ReactElement {
	const trianglePadding = 12; // Отступ от правого края селектора
	const [isOpen, setIsOpen] = useState(false);
	
	const options = [
		'All levels',
		'Low (1-50)',
		'Medium (51-150)',
		'High (151+)'
	];
	
	// Нормализуем входящий текст к одному из вариантов
	const normalizeText = (input: string): string => {
		const lowerInput = input.toLowerCase();
		const found = options.find(opt => opt.toLowerCase() === lowerInput);
		return found || options[0];
	};
	
	const [selectedText, setSelectedText] = useState(normalizeText(text));
	
	const handleOptionClick = (option: string) => {
		setSelectedText(option);
		setIsOpen(false);
	};
	
	// Динамически вычисляем размер шрифта в зависимости от длины текста
	const calculateFontSize = (text: string): number => {
		const availableWidth = width - 12 - trianglePadding - 18 - 6; // left padding + triangle padding + triangle width + 6px gap
		const textLength = text.length;
		
		// Примерная ширина символа при fontSize 16 = ~10px
		// Базовый расчет: если текст не помещается, уменьшаем шрифт
		const estimatedWidth = textLength * 10;
		
		if (estimatedWidth <= availableWidth) {
			return 16; // Стандартный размер
		}
		
		// Уменьшаем пропорционально
		const scaleFactor = availableWidth / estimatedWidth;
		const newFontSize = Math.floor(16 * scaleFactor);
		
		// Минимальный размер шрифта - 10px
		return Math.max(newFontSize, 10);
	};
	
	const fontSize = calculateFontSize(selectedText);

	return (
		<>
		{/* Селектор */}
		<div 
			style={{
				position: 'absolute',
				top,
				left,
				width,
				height,
				background: `linear-gradient(180deg, ${colors.blue_shadow} 0%, ${colors.blue_grad_medium} 100%)`,
				border: `1px solid ${colors.black}`,
				borderRadius: 12,
				boxShadow: 'inset 0 2px 0 rgba(0, 0, 0, 0.25)',
				cursor: 'pointer',
			}}
			onClick={() => setIsOpen(!isOpen)}
		>
		{/* Текст - контур */}
		<div style={{
			...MediumValueTextStroke(),
			fontSize,
			position: 'absolute',
			top: '50%',
			left: 12,
			transform: 'translateY(-50%)',
		} as React.CSSProperties}>
			{selectedText}
		</div>
		
		{/* Текст - заливка */}
		<div style={{
			...MediumValueTextFill(),
			fontSize,
			position: 'absolute',
			top: '50%',
			left: 12,
			transform: 'translateY(-50%)',
		} as React.CSSProperties}>
			{selectedText}
		</div>
			
		{/* Треугольник - черный контур (больший) */}
		<svg
			width="18"
			height="11"
			viewBox="0 0 18 11"
			style={{
				position: 'absolute',
				top: '50%',
				right: trianglePadding - 2,
				transform: isOpen ? 'translateY(-50%) rotate(180deg)' : 'translateY(-50%) rotate(0deg)',
				transition: 'transform 0.3s ease',
				zIndex: 11,
			}}
		>
			<polygon
				points="2,2 16,2 9,11"
				fill={colors.black}
				stroke={colors.black}
				strokeWidth="3"
				strokeLinejoin="round"
				strokeLinecap="round"
			/>
		</svg>
		
		{/* Треугольник - белая заливка */}
		<svg
			width="14"
			height="7.5"
			viewBox="0 0 14 7.5"
			style={{
				position: 'absolute',
				top: '50%',
				right: trianglePadding,
				transform: isOpen ? 'translateY(-50%) rotate(180deg)' : 'translateY(-50%) rotate(0deg)',
				transition: 'transform 0.3s ease',
				zIndex: 12,
			}}
		>
			<polygon
				points="2,2 12,2 7,7.5"
				fill="#ffffff"
				stroke="#ffffff"
				strokeWidth="1"
				strokeLinejoin="round"
				strokeLinecap="round"
			/>
		</svg>
		</div>
		
		{/* Выпадающий контейнер */}
		{isOpen && (
			<div style={{
				position: 'absolute',
				top: typeof top === 'number' ? top + height + 8 : `calc(${top} + ${height}px + 8px)`,
				left,
				width: 199,
				height: 171,
				background: colors.blue_grad_medium,
				border: `1px solid ${colors.black}`,
				borderRadius: 18,
				zIndex: 100,
			}}>
				{/* Опция 1: All levels */}
				<div 
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: 42,
						cursor: 'pointer',
					}}
					onClick={() => handleOptionClick('All levels')}
				>
					{/* Квадрат 1 - в первом прямоугольнике (0-42px, центр = 21px) */}
					<div style={{
						position: 'absolute',
						top: 12,
						left: 11,
						width: 18,
						height: 18,
						background: colors.blue_dark_container,
						borderRadius: 4,
					}}>
						{/* Зеленый квадрат внутри - показываем только если выбран */}
						{selectedText === 'All levels' && (
							<div style={{
								position: 'absolute',
								top: 1,
								left: 1,
								width: 16,
								height: 16,
								background: colors.green_grad_dark,
								borderRadius: 3,
							}}>
								{/* Иконка галочки */}
								<img 
									src={checkboxIcon} 
									alt="check"
									style={{
										position: 'absolute',
										top: 1,
										left: 1,
										width: 14,
										height: 14,
									}}
								/>
							</div>
						)}
					</div>
					
					{/* Текст "All levels" - контур */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: 'transparent',
						WebkitTextStroke: `1.5px ${colors.black}`,
						textStroke: `1.5px ${colors.black}`,
					} as React.CSSProperties}>
						All levels
					</div>
					{/* Текст "All levels" - заливка */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
					} as React.CSSProperties}>
						All levels
					</div>
				</div>
				
				{/* Горизонтальная линия 1 - 42px от верха */}
				<div style={{
					position: 'absolute',
					top: 42,
					left: 0,
					width: '100%',
					height: 1,
					background: colors.blue_outline,
				}} />
				
				{/* Опция 2: Low (1-50) */}
				<div 
					style={{
						position: 'absolute',
						top: 42,
						left: 0,
						width: '100%',
						height: 42,
						cursor: 'pointer',
					}}
					onClick={() => handleOptionClick('Low (1-50)')}
				>
					{/* Квадрат 2 - во втором прямоугольнике (42-84px, центр = 63px) */}
					<div style={{
						position: 'absolute',
						top: 12,
						left: 11,
						width: 18,
						height: 18,
						background: colors.blue_dark_container,
						borderRadius: 4,
					}}>
						{/* Зеленый квадрат внутри - показываем только если выбран */}
						{selectedText === 'Low (1-50)' && (
							<div style={{
								position: 'absolute',
								top: 1,
								left: 1,
								width: 16,
								height: 16,
								background: colors.green_grad_dark,
								borderRadius: 3,
							}}>
								{/* Иконка галочки */}
								<img 
									src={checkboxIcon} 
									alt="check"
									style={{
										position: 'absolute',
										top: 1,
										left: 1,
										width: 14,
										height: 14,
									}}
								/>
							</div>
						)}
					</div>
					
					{/* Текст "Low (1-50)" - контур */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: 'transparent',
						WebkitTextStroke: `1.5px ${colors.black}`,
						textStroke: `1.5px ${colors.black}`,
					} as React.CSSProperties}>
						Low (1-50)
					</div>
					{/* Текст "Low (1-50)" - заливка */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
					} as React.CSSProperties}>
						Low (1-50)
					</div>
				</div>
				
				{/* Горизонтальная линия 2 - 42px от первой линии (42+42=84) */}
				<div style={{
					position: 'absolute',
					top: 84,
					left: 0,
					width: '100%',
					height: 1,
					background: colors.blue_outline,
				}} />
				
				{/* Опция 3: Medium (51-150) */}
				<div 
					style={{
						position: 'absolute',
						top: 84,
						left: 0,
						width: '100%',
						height: 44,
						cursor: 'pointer',
					}}
					onClick={() => handleOptionClick('Medium (51-150)')}
				>
					{/* Квадрат 3 - в третьем прямоугольнике (84-128px, центр = 106px) */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 11,
						width: 18,
						height: 18,
						background: colors.blue_dark_container,
						borderRadius: 4,
					}}>
						{/* Зеленый квадрат внутри - показываем только если выбран */}
						{selectedText === 'Medium (51-150)' && (
							<div style={{
								position: 'absolute',
								top: 1,
								left: 1,
								width: 16,
								height: 16,
								background: colors.green_grad_dark,
								borderRadius: 3,
							}}>
								{/* Иконка галочки */}
								<img 
									src={checkboxIcon} 
									alt="check"
									style={{
										position: 'absolute',
										top: 1,
										left: 1,
										width: 14,
										height: 14,
									}}
								/>
							</div>
						)}
					</div>
					
					{/* Текст "Medium (51-150)" - контур */}
					<div style={{
						position: 'absolute',
						top: 14,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: 'transparent',
						WebkitTextStroke: `1.5px ${colors.black}`,
						textStroke: `1.5px ${colors.black}`,
					} as React.CSSProperties}>
						Medium (51-150)
					</div>
					{/* Текст "Medium (51-150)" - заливка */}
					<div style={{
						position: 'absolute',
						top: 14,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
					} as React.CSSProperties}>
						Medium (51-150)
					</div>
				</div>
				
				{/* Горизонтальная линия 4 - 42px от нижнего края (171-42-1=128) */}
				<div style={{
					position: 'absolute',
					top: 128,
					left: 0,
					width: '100%',
					height: 1,
					background: colors.blue_outline,
				}} />
				
				{/* Опция 4: High (151+) */}
				<div 
					style={{
						position: 'absolute',
						top: 128,
						left: 0,
						width: '100%',
						height: 43,
						cursor: 'pointer',
					}}
					onClick={() => handleOptionClick('High (151+)')}
				>
					{/* Квадрат 4 - в четвертом прямоугольнике (128-171px, центр = 149.5px) */}
					<div style={{
						position: 'absolute',
						top: 12,
						left: 11,
						width: 18,
						height: 18,
						background: colors.blue_dark_container,
						borderRadius: 4,
					}}>
						{/* Зеленый квадрат внутри - показываем только если выбран */}
						{selectedText === 'High (151+)' && (
							<div style={{
								position: 'absolute',
								top: 1,
								left: 1,
								width: 16,
								height: 16,
								background: colors.green_grad_dark,
								borderRadius: 3,
							}}>
								{/* Иконка галочки */}
								<img 
									src={checkboxIcon} 
									alt="check"
									style={{
										position: 'absolute',
										top: 1,
										left: 1,
										width: 14,
										height: 14,
									}}
								/>
							</div>
						)}
					</div>
					
					{/* Текст "High (151+)" - контур */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: 'transparent',
						WebkitTextStroke: `1.5px ${colors.black}`,
						textStroke: `1.5px ${colors.black}`,
					} as React.CSSProperties}>
						High (151+)
					</div>
					{/* Текст "High (151+)" - заливка */}
					<div style={{
						position: 'absolute',
						top: 13,
						left: 36,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: 14,
						lineHeight: '16px',
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
					} as React.CSSProperties}>
						High (151+)
					</div>
				</div>
				
				{/* Содержимое выпадающего меню */}
			</div>
		)}
		</>
	);
}

