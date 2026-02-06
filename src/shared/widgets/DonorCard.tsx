import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { DonationThinTextStroke, DonationThinTextFill, BoldTitle, SmallCursiveSubTitle } from '../../core/text_styles';
import coinIcon from '../../assets/common/coin.png';

type BadgeType = 'gold' | 'silver' | 'bronze' | 'common';

interface DonorCardProps {
	rank: number;
	name: string;
	owner: string;
	amount: number;
	photo: string;
	badgeType: BadgeType;
	top?: number;
	left?: number;
	width?: number;
	amountIconSrc?: string;
}

export default function DonorCard({
	rank,
	name,
	owner,
	amount,
	photo,
	badgeType,
	top,
	left,
	width,
	amountIconSrc
}: DonorCardProps): ReactElement {
	const getBadgeColors = () => {
		switch (badgeType) {
			case 'gold':
				return {
					gradient: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
					solid: colors.gold
				};
			case 'silver':
				return {
					gradient: `linear-gradient(180deg, ${colors.silver_bright_grad} 0%, ${colors.silver_dark_grad} 100%)`,
					solid: colors.silver
				};
			case 'bronze':
				return {
					gradient: `linear-gradient(180deg, ${colors.bronze_bright_grad} 0%, ${colors.bronze_dark_grad} 100%)`,
					solid: colors.bronze
				};
			case 'common':
				return {
					gradient: `linear-gradient(180deg, ${colors.blue_cyan_grad_bright} 0%, ${colors.blue_cyan_grad_dark} 100%)`,
					solid: colors.blue_container
				};
		}
	};

	const badgeColors = getBadgeColors();

	const cardStyle: React.CSSProperties = {
		position: top !== undefined || left !== undefined ? 'absolute' : 'relative',
		...(top !== undefined && { top }),
		...(left !== undefined && { left }),
		width: width ?? 310,
		height: 62,
		background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
		borderRadius: 8,
		boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
		border: `1px solid ${colors.black}`,
		overflow: 'hidden'
	};

	return (
		<div style={cardStyle}>
			{/* Радиальная тень сверху до 40% высоты */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '40%',
				background: `radial-gradient(ellipse at center top, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 85%, transparent 86%)`,
				pointerEvents: 'none'
			}} />

		{/* Текст name - контур */}
		<div style={{
			...DonationThinTextStroke(),
			position: 'absolute',
			top: 12,
			left: 100,
			textTransform: 'none',
			fontSize: 16,
			WebkitTextStroke: `2.5px ${colors.black}`,
			textStroke: `2.5px ${colors.black}`,
			letterSpacing: '0px'
		} as React.CSSProperties}>
			{name}
		</div>
		{/* Текст name - заливка */}
		<div style={{
			...DonationThinTextFill(),
			position: 'absolute',
			top: 12,
			left: 100,
			textTransform: 'none',
			fontSize: 16,
			letterSpacing: '0px'
		} as React.CSSProperties}>
			{name}
		</div>

		{/* Текст owner - двухслойный синий текст */}
		{/* Контур */}
		<div style={{
			fontFamily: 'Bowlby One SC, cursive, sans-serif',
			fontWeight: 400,
			position: 'absolute',
			top: 31,
			left: 100,
			fontSize: 14,
			lineHeight: `${14}px`,
			color: 'transparent',
			WebkitTextStroke: `2.5px ${colors.blue_font}`,
			textStroke: `2.5px ${colors.blue_font}`,
			letterSpacing: '0.5px',
			willChange: 'transform',
			backfaceVisibility: 'hidden',
			WebkitBackfaceVisibility: 'hidden'
		} as React.CSSProperties}>
			{owner}
		</div>
		{/* Заливка */}
		<div style={{
			fontFamily: 'Bowlby One SC, cursive, sans-serif',
			fontWeight: 400,
			position: 'absolute',
			top: 31,
			left: 100,
			fontSize: 14,
			lineHeight: `${14}px`,
			WebkitTextStroke: '0 transparent',
			textStroke: '0 transparent',
			textShadow: 'none',
			color: colors.white,
			letterSpacing: '0.5px',
			willChange: 'transform',
			backfaceVisibility: 'hidden',
			WebkitBackfaceVisibility: 'hidden'
		} as React.CSSProperties}>
			{owner}
		</div>

			{/* Внутренний прямоугольник с суммой */
			/* Иконка может быть переопределена через amountIconSrc (по умолчанию монета) */}
			<div style={{
				position: 'absolute',
				top: 8,
				right: 12,
				width: 'auto',
				height: 40,
				background: colors.blue_shadow,
				boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
				borderRadius: 8,
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'flex-end',
				paddingRight: 8,
				paddingLeft: 16,
				whiteSpace: 'nowrap'
			}}>
				{/* Coin */}
				<div style={{
					position: 'absolute',
					top: '50%',
					left: -13,
					width: 26,
					height: 26,
					backgroundImage: `url(${amountIconSrc || coinIcon})`,
					backgroundSize: 'contain',
					backgroundRepeat: 'no-repeat',
					backgroundPosition: 'center',
					transform: amountIconSrc ? 'translateY(-50%)' : 'translateY(-50%) scaleX(-1)'
				}} />
				{/* Wrapper для двухслойного текста суммы */}
				<div style={{ position: 'relative' }}>
					{/* Текст суммы - контур */}
					<div style={{
						...DonationThinTextStroke(),
						fontSize: 13,
						textTransform: 'none',
						WebkitTextStroke: `2.5px ${colors.black}`,
						textStroke: `2.5px ${colors.black}`,
						letterSpacing: '0px'
					} as React.CSSProperties}>
						{amount}
					</div>
					{/* Текст суммы - заливка */}
					<div style={{
						...DonationThinTextFill(),
						fontSize: 13,
						textTransform: 'none',
						letterSpacing: '0px',
						position: 'absolute',
						top: 0,
						left: 0
					} as React.CSSProperties}>
						{amount}
					</div>
				</div>
			</div>

			{/* Бейдж с рангом */}
			<div style={{
				position: 'absolute',
				top: 10,
				left: 10,
				width: 36,
				height: 36,
				background: badgeColors.gradient,
				border: `2px solid ${colors.blue_elem_shadow_bright}`,
				borderRadius: 10,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center'
			}}>
				<div style={{
					width: 32,
					height: 32,
					background: badgeColors.solid,
					borderRadius: 8,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center'
				}}>
					<div style={{
						...BoldTitle(),
						fontSize: 20,
						letterSpacing: '-1px',
						textAlign: 'center'
					} as React.CSSProperties}>
						{rank}
					</div>
				</div>
			</div>

			{/* Квадрат с фото */}
			<div style={{
				position: 'absolute',
				top: 10,
				left: 54,
				width: 36,
				height: 36,
				border: `2px solid ${colors.blue_elem_shadow_bright}`,
				borderRadius: 10,
				backgroundImage: `url(${photo})`,
				backgroundSize: 'cover',
				backgroundPosition: 'center',
				backgroundRepeat: 'no-repeat'
			}} />
		</div>
	);
}


