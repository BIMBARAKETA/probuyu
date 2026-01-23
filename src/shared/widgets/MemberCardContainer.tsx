import type { ReactElement, ReactNode } from 'react';
import { colors } from '../../core/app_colors';

interface MemberCardContainerProps {
	top: number;
	width: number;
	height: number;
	children?: ReactNode;
}

export default function MemberCardContainer({ top, width, height, children }: MemberCardContainerProps): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top,
			left: '50%',
			transform: 'translateX(-50%)',
			width,
			height,
			background: colors.blue_container,
			border: `1px solid ${colors.black}`,
			borderRadius: 8,
			boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
			overflow: 'hidden',
			willChange: 'transform',
			backfaceVisibility: 'hidden',
			WebkitBackfaceVisibility: 'hidden',
			WebkitFontSmoothing: 'antialiased',
			MozOsxFontSmoothing: 'grayscale'
		} as React.CSSProperties}>
			{/* Радиальная тень сверху */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: `${height * 0.5}px`,
				background: `radial-gradient(ellipse 100% 100% at 50% 0%, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 75%, transparent 75%)`,
				pointerEvents: 'none'
			}} />
			{children}
		</div>
	);
}

