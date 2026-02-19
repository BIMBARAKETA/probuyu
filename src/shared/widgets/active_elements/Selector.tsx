import type { ReactElement } from 'react';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import checkboxIcon from '../../../assets/tile-info/checkbox.svg';
import { useTranslation } from '../../../localization';

interface SelectorProps {
	top: number | string;
	left: number;
	width?: number;
	height?: number;
	text: string;
	label?: string;
	dropdownContainer?: HTMLElement | null; // Родительский контейнер для выпадающего окна
	options?: string[]; // Опции для выпадающего списка
    onChange?: (value: string) => void; // Колбэк при выборе опции
}

export default function Selector({ 
	top, 
	left, 
	width = 150, 
	height = 44,
	text,
	label,
	dropdownContainer,
    options = [
		'All levels',
		'Low (1-50)',
		'Medium (51-150)',
		'High (151+)'
    ],
    onChange,
}: SelectorProps): ReactElement {
	const { language } = useTranslation();
	const isRussian = language === 'ru';
	const trianglePadding = 12; // Отступ от правого края селектора
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const selectorRef = useRef<HTMLDivElement>(null);
	
	// Локализуем текст (заменяем H на Ч для русского)
	const localizeText = (input: string): string => {
		if (!isRussian) return input;
		return input.replace(/H/g, 'Ч');
	};
	
	// Нормализуем входящий текст к одному из вариантов
	const normalizeText = (input: string): string => {
		const lowerInput = input.toLowerCase();
		const found = options.find(opt => opt.toLowerCase() === lowerInput);
		return found || options[0];
	};
	
	const [selectedText, setSelectedText] = useState(normalizeText(text));

	// Обновляем выбранный текст при смене входного text или options (например, при смене языка)
	useEffect(() => {
		setSelectedText(normalizeText(text));
	// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [text, options.join('|')]);
	
	const handleOptionClick = (option: string) => {
		setSelectedText(option);
		setIsOpen(false);
        onChange?.(option);
	};
	
	const measureTextWidth = (text: string, fSize: number, fontFamily: string): number => {
		const canvas = document.createElement('canvas');
		const context = canvas.getContext('2d');
		if (!context) return text.length * fSize * 0.7;
		context.font = `${fSize}px ${fontFamily}`;
		return context.measureText(text).width;
	};

	const dropdownFontSize = isRussian ? 12 : 14;
	const dropdownTextLeftPadding = 36;
	const dropdownTextRightPadding = 14;
	const calculatedDropdownWidth = Math.ceil(
		Math.max(
			width,
			...options.map(opt => {
				const textW = measureTextWidth(localizeText(opt), dropdownFontSize, 'Bowlby One SC');
				return dropdownTextLeftPadding + textW + dropdownTextRightPadding;
			})
		)
	);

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
	
const baseFontSize = calculateFontSize(localizeText(selectedText));
// Для русского ещё на 2px меньше (итого -4 относительно базового), но не ниже 10px
const fontSize = isRussian ? Math.max(baseFontSize - 4, 10) : baseFontSize;

	// Вычисляем позицию выпадающего окна относительно dropdownContainer
	const calculateDropdownPosition = (): { top: number; left: number } => {
		if (!dropdownContainer || !selectorRef.current) {
			return { top: 0, left: 0 };
		}
		
		const dropdownWidth = calculatedDropdownWidth;
		const minMargin = 16; // Минимальный отступ от краёв
		const modalWidth = 358; // Ширина модального окна
		
		const selectorRect = selectorRef.current.getBoundingClientRect();
		const containerRect = dropdownContainer.getBoundingClientRect();
		
		// Вычисляем позицию относительно контейнера
		let calculatedLeft = selectorRect.left - containerRect.left;
		const calculatedTop = selectorRect.bottom - containerRect.top + 8; // 8px gap
		
		// Находим центр экрана и центр модального окна
		const screenCenterX = containerRect.width / 2;
		const modalLeft = screenCenterX - modalWidth / 2;
		const modalRight = screenCenterX + modalWidth / 2;
		
		// Проверяем левую границу (относительно модального окна)
		if (calculatedLeft < modalLeft + minMargin) {
			calculatedLeft = modalLeft + minMargin;
		}
		
		// Проверяем правую границу (относительно модального окна)
		const rightEdge = calculatedLeft + dropdownWidth;
		if (rightEdge > modalRight - minMargin) {
			calculatedLeft = modalRight - dropdownWidth - minMargin;
		}
		
		return {
			top: calculatedTop,
			left: calculatedLeft
		};
	};

	// Вычисляем позицию выпадающего окна относительно viewport (для портала в document.body)
	const calculateViewportDropdownPosition = (): { top: number; left: number } => {
		if (!selectorRef.current) return { top: 0, left: 0 };
		const dropdownWidth = calculatedDropdownWidth;
		const minMargin = 16;
		const rect = selectorRef.current.getBoundingClientRect();
		let leftPx = rect.left;
		const topPx = rect.bottom + 8;
		const maxLeft = Math.max(minMargin, (typeof window !== 'undefined' ? window.innerWidth : 0) - dropdownWidth - minMargin);
		if (leftPx < minMargin) leftPx = minMargin;
		if (leftPx > maxLeft) leftPx = maxLeft;
		return { top: topPx, left: leftPx };
	};

	// Обработчик клика вне выпадающего окна
	useEffect(() => {
		if (!isOpen) return;
		
		const handleClickOutside = (event: MouseEvent) => {
			// Проверяем, что клик не по селектору и не по выпадающему окну
			if (
				dropdownRef.current && 
				!dropdownRef.current.contains(event.target as Node) &&
				selectorRef.current &&
				!selectorRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
			}
		};
		
		// Добавляем слушатель с небольшой задержкой, чтобы не закрыть сразу после открытия
		const timeoutId = setTimeout(() => {
			document.addEventListener('mousedown', handleClickOutside);
		}, 100);
		
		return () => {
			clearTimeout(timeoutId);
			document.removeEventListener('mousedown', handleClickOutside);
		};
	}, [isOpen]);

	return (
		<>
		{/* Заголовок над селектором */}
		{label && (
			<div style={{
				position: 'absolute',
				top: typeof top === 'number' ? top - 16 : `calc(${top} - 16px)`,
				left,
				fontSize: 12,
				color: '#9fccfe',
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				lineHeight: '12px',
				WebkitFontSmoothing: 'antialiased',
				MozOsxFontSmoothing: 'grayscale',
				backfaceVisibility: 'hidden',
				WebkitBackfaceVisibility: 'hidden',
			} as React.CSSProperties}>
				{label}
			</div>
		)}
		
		{/* Селектор */}
		<div 
			ref={selectorRef}
			onClick={() => setIsOpen(!isOpen)}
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
				zIndex: 10,
			}}
		>
			{/* Текст */}
			{/* Контур */}
			<div style={{
				...MediumValueTextStroke(),
				fontSize,
				position: 'absolute',
				left: 12,
				top: '50%',
				transform: 'translateY(-50%)',
				WebkitFontSmoothing: 'antialiased',
				MozOsxFontSmoothing: 'grayscale',
				backfaceVisibility: 'hidden',
				WebkitBackfaceVisibility: 'hidden',
			} as React.CSSProperties}>
				{localizeText(selectedText)}
			</div>
			{/* Заливка */}
			<div style={{
				...MediumValueTextFill(),
				fontSize,
				position: 'absolute',
				left: 12,
				top: '50%',
				transform: 'translateY(-50%)',
				WebkitFontSmoothing: 'antialiased',
				MozOsxFontSmoothing: 'grayscale',
				backfaceVisibility: 'hidden',
				WebkitBackfaceVisibility: 'hidden',
			} as React.CSSProperties}>
				{localizeText(selectedText)}
			</div>
			
			{/* Треугольник - черный контур */}
			<svg
				width="18"
				height="11"
				viewBox="0 0 18 11"
				style={{
					position: 'absolute',
					top: '50%',
					right: trianglePadding - 2,
					transform: `translateY(-50%) rotate(${isOpen ? 180 : 0}deg)`,
					transition: 'transform 0.3s ease',
					zIndex: 11,
				}}
			>
				<polygon
					points="2,2 16,2 9,9.5"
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
					transform: `translateY(-50%) rotate(${isOpen ? 180 : 0}deg)`,
					transition: 'transform 0.3s ease',
					zIndex: 12,
				}}
			>
				<polygon
					points="1,1 13,1 7,6.5"
					fill="#ffffff"
					stroke="#ffffff"
					strokeWidth="1"
					strokeLinejoin="round"
					strokeLinecap="round"
				/>
			</svg>
		</div>
		
		{/* Выпадающее окно */}
		{isOpen && (() => {
			// Определяем цель портала
			const portalTarget = typeof document !== 'undefined' ? document.body : dropdownContainer;
			const useViewportPosition = portalTarget === (typeof document !== 'undefined' ? document.body : null);
			// Вычисляем позицию выпадающего окна
			const dropdownPosition = useViewportPosition
				? calculateViewportDropdownPosition()
				: calculateDropdownPosition();
			
			const optionHeight = 42;
			const gap = 1;
			const dropdownWidthPx = calculatedDropdownWidth;
			const dropdownHeightPx = options.length * optionHeight + Math.max(0, options.length - 1) * gap;
			const dropdown = (
				<div 
					ref={dropdownRef}
					style={{
						position: (portalTarget && typeof document !== 'undefined' && portalTarget === document.body) ? 'fixed' : 'absolute',
						top: dropdownPosition.top,
						left: dropdownPosition.left,
						width: dropdownWidthPx,
						height: dropdownHeightPx,
						background: colors.blue_outline,
						border: `1px solid ${colors.black}`,
						borderRadius: 12,
						zIndex: 10000,
						overflow: 'hidden',
						pointerEvents: 'auto',
					}}
				>
				{/* Прямоугольники с промежутками в 1px */}
				{options.map((option, index) => {
					const isSelected = normalizeText(selectedText) === normalizeText(option);
					const topPosition = index * (optionHeight + gap); // 42px высота + 1px промежуток
					
					return (
						<div 
							key={option}
							onClick={() => handleOptionClick(option)}
							style={{
								position: 'absolute',
								top: topPosition,
								left: 0,
								width: '100%',
								height: optionHeight,
								background: colors.blue_grad_medium,
								cursor: 'pointer',
							}}
						>
							{/* Темно-синий квадрат 18x18 */}
							<div style={{
								position: 'absolute',
								top: '50%',
								transform: 'translateY(-50%)',
								left: 11,
								width: 18,
								height: 18,
								background: colors.blue_dark_container,
								borderRadius: 4,
							}}>
								{/* Зеленый квадрат 16x16 с галочкой */}
								{isSelected && (
									<div style={{
										position: 'absolute',
										top: 1,
										left: 1,
										width: 16,
										height: 16,
										background: colors.green_grad_dark,
										borderRadius: 3,
									}}>
										<img 
											src={checkboxIcon} 
											alt="selected"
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
							
							{/* Текст опции */}
						{/* Контур */}
						<div style={{
							position: 'absolute',
							top: '50%',
							transform: 'translateY(-50%)',
							left: 36,
							fontFamily: 'Bowlby One SC',
							fontSize: isRussian ? 12 : 14,
							color: 'transparent',
							WebkitTextStroke: `1px ${colors.black}`,
							textStroke: `1px ${colors.black}`,
							zIndex: 1,
							whiteSpace: 'nowrap',
							WebkitFontSmoothing: 'antialiased',
							MozOsxFontSmoothing: 'grayscale',
							backfaceVisibility: 'hidden',
							WebkitBackfaceVisibility: 'hidden',
						} as React.CSSProperties}>
							{localizeText(option)}
						</div>
						{/* Заливка */}
						<div style={{
							position: 'absolute',
							top: '50%',
							transform: 'translateY(-50%)',
							left: 36,
							fontFamily: 'Bowlby One SC',
							fontSize: isRussian ? 12 : 14,
							color: colors.white,
							WebkitTextStroke: '0 transparent',
							textStroke: '0 transparent',
							textShadow: 'none',
							zIndex: 2,
							whiteSpace: 'nowrap',
							WebkitFontSmoothing: 'antialiased',
							MozOsxFontSmoothing: 'grayscale',
							backfaceVisibility: 'hidden',
							WebkitBackfaceVisibility: 'hidden',
						} as React.CSSProperties}>
							{localizeText(option)}
						</div>
						</div>
					);
				})}
			</div>
			);
			
			// Рендерим через Portal. По умолчанию — в document.body, чтобы исключить локальные stacking context
			return portalTarget ? createPortal(dropdown, portalTarget) : dropdown;
		})()}
		</>
	);
}
