import type { ReactElement } from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import sectionBg from '../../../assets/main_menu/sectionbg.svg';
import { useTranslation } from '../../../localization';

interface SubmenuHeaderProps {
	title: string;
}

export default function SubmenuHeader({ title }: SubmenuHeaderProps): ReactElement {
	const { language } = useTranslation();
	const isRussian = language === 'ru';
	
	// Определяем размер шрифта на основе языка
	const fontSize = isRussian ? 'calc(var(--font-size-title) + 2px)' : 'var(--font-size-title)';
	
	return (
		<div style={{
			width: '100%',
			height: 64,
			background: `linear-gradient(180deg, ${colors.blue_grad_bright} 0%, ${colors.blue_grad_dark} 100%)`,
			position: 'relative',
			overflow: 'hidden',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
		}}>
			{/* Картинка sectionbg по центру */}
			<img 
				src={sectionBg} 
				alt="Section Background" 
				style={{
					width: '299px',
					height: '48px',
					zIndex: 1,
				}} 
			/>
			
			{/* Надпись по центру прямоугольника */}
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				zIndex: 5,
				width: '100%',
				height: '100%',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}>
				{/* Контур (stroke) */}
				<h3 style={{
					...BoldTitle({ position: undefined }),
					margin: 0,
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					whiteSpace: 'nowrap',
					zIndex: 1,
					fontSize: fontSize
				} as React.CSSProperties}>{title}</h3>
				{/* Заливка (fill) */}
				<h3 style={{
					...BoldTitle({ position: undefined }),
					margin: 0,
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					whiteSpace: 'nowrap',
					zIndex: 2,
					fontSize: fontSize
				} as React.CSSProperties}>{title}</h3>
			</div>
			
			{/* Эллипс на верхней грани */}
			<div style={{
				position: 'absolute',
				top: '-11px',
				left: '50%',
				transform: 'translateX(-50%)',
				width: '446px',
				height: '42px',
				background: 'rgba(255, 255, 255, 0.3)',
				borderRadius: '50%',
				pointerEvents: 'none',
				zIndex: 0,
			}} />
			
			{/* Белая тень сверху (толстая) */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				right: 0,
				height: '16px',
				background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, transparent 100%)',
				pointerEvents: 'none',
				zIndex: 1,
			}} />
			
			{/* Белая тень сверху (тонкая) */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				right: 0,
				height: '3px',
				background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0%, transparent 100%)',
				pointerEvents: 'none',
				zIndex: 2,
			}} />
			
			{/* Белая тень снизу (тонкая) */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				right: 0,
				height: '3px',
				background: 'linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.5) 100%)',
				pointerEvents: 'none',
				zIndex: 4,
			}} />
			
			{/* Белая тень снизу (толстая) */}
			<div style={{
				position: 'absolute',
				bottom: 0,
				left: 0,
				right: 0,
				height: '16px',
				background: 'linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.2) 100%)',
				pointerEvents: 'none',
				zIndex: 3,
			}} />
		</div>
	);
}

