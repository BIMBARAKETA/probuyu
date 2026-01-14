import type { ReactElement, CSSProperties } from 'react';
import { colors } from '../../core/app_colors';
import { useTranslation } from '../../localization';

interface TabSwitcherProps {
	width: number;
	height: number;
	leftLabel: string;
	rightLabel: string;
	leftWidth: number;
	rightWidth: number;
	activeTab: 'left' | 'right';
	onTabChange: (tab: 'left' | 'right') => void;
	textStyle?: CSSProperties;
}

export default function TabSwitcher({
	width,
	height,
	leftLabel,
	rightLabel,
	leftWidth,
	rightWidth,
	activeTab,
	onTabChange,
	textStyle,
}: TabSwitcherProps): ReactElement {
	const { language } = useTranslation();
	const isEnglish = language === 'en';
	const padding = 4;
	const buttonHeight = height - padding * 2;
	const gap = width - leftWidth - rightWidth - padding * 2;
	const rightPosition = leftWidth + gap;

	// Дефолтный стиль текста
	const defaultTextStyle: CSSProperties = {
		fontFamily: 'Bowlby One SC',
		fontSize: isEnglish ? 16 : 14,
		fontWeight: 400,
		lineHeight: isEnglish ? '18px' : '16px',
		letterSpacing: '-0.1px',
	};

	const finalTextStyle = { ...defaultTextStyle, ...textStyle };

	return (
		<div style={{
			position: 'relative',
			width,
			height,
			background: colors.grayblue,
			border: `1px solid ${colors.black}`,
			borderRadius: 12,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
		}}>
			{/* Прозрачный контейнер слева */}
			<div style={{
				position: 'absolute',
				top: padding,
				left: padding,
				width: leftWidth,
				height: buttonHeight,
				background: 'transparent',
				borderRadius: 12,
				zIndex: 0,
			}} />
			
			{/* Прозрачный контейнер справа */}
			<div style={{
				position: 'absolute',
				top: padding,
				right: padding,
				width: rightWidth,
				height: buttonHeight,
				background: 'transparent',
				borderRadius: 12,
				zIndex: 0,
			}} />
			
			{/* Активная кнопка */}
			<div style={{
				position: 'absolute',
				top: padding,
				left: activeTab === 'left' ? padding : rightPosition,
				width: activeTab === 'left' ? leftWidth - 1 : rightWidth - 1,
				height: buttonHeight,
				background: `linear-gradient(180deg, ${colors.blue_grad_bright} 25%, ${colors.blue_grad_dark} 100%)`,
				borderRadius: 12,
				boxShadow: `inset 0 -4px 0 rgba(3,58,152,1), inset 0 -5px 0 ${colors.blue_elem_shadow_bright}`,
				border: `1px solid ${colors.black}`,
				zIndex: 1,
				transition: 'left 0.3s ease-in-out, width 0.3s ease-in-out',
			}} />
			
			{/* Кнопка LEFT */}
			<button 
				onClick={() => onTabChange('left')}
				style={{
					position: 'absolute',
					top: padding,
					left: padding,
					width: leftWidth,
					height: buttonHeight,
					border: 'none',
					background: 'transparent',
					outline: 'none',
					cursor: 'pointer',
					zIndex: 2,
				}}>
			</button>
			
			{/* Текст LEFT */}
			<div style={{
				position: 'absolute',
				top: padding,
				left: padding,
				width: leftWidth,
				height: buttonHeight,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				zIndex: 3,
				pointerEvents: 'none',
			}}>
				{/* Контур (stroke) */}
				<span style={{
					position: 'absolute',
					color: 'transparent',
					WebkitTextStroke: `1.5px ${colors.black}`,
					zIndex: 1,
					...finalTextStyle,
				}}>{leftLabel}</span>
				{/* Заливка (fill) */}
				<span style={{
					position: 'absolute',
					WebkitTextStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					zIndex: 2,
					...finalTextStyle,
				}}>{leftLabel}</span>
			</div>
			
			{/* Кнопка RIGHT */}
			<button 
				onClick={() => onTabChange('right')}
				style={{
					position: 'absolute',
					top: padding,
					right: padding,
					width: rightWidth,
					height: buttonHeight,
					border: 'none',
					background: 'transparent',
					outline: 'none',
					cursor: 'pointer',
					zIndex: 2,
				}}>
			</button>
			
			{/* Текст RIGHT */}
			<div style={{
				position: 'absolute',
				top: padding,
				right: padding,
				width: rightWidth,
				height: buttonHeight,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				zIndex: 3,
				pointerEvents: 'none',
			}}>
				{/* Контур (stroke) */}
				<span style={{
					position: 'absolute',
					color: 'transparent',
					WebkitTextStroke: `1.5px ${colors.black}`,
					zIndex: 1,
					...finalTextStyle,
				}}>{rightLabel}</span>
				{/* Заливка (fill) */}
				<span style={{
					position: 'absolute',
					WebkitTextStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					zIndex: 2,
					...finalTextStyle,
				}}>{rightLabel}</span>
			</div>
		</div>
	);
}

