import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { BoldTitle } from '../../core/text_styles';

export type RankBadgeType = 'gold' | 'silver' | 'bronze' | 'common';

interface RankBadgeProps {
	rank: string | number;
	badgeType: RankBadgeType;
	top?: number;
	left?: number;
	/** Inner solid square size in px. Outer (gradient) square = size + 8 (4px gap each side). Default: 32 */
	size?: number;
}

export function getRankBadgeExtraWidth(rank: string | number): number {
	const displayRank = String(rank);
	return Math.max(0, displayRank.length - 2) * 16;
}

export default function RankBadge({ rank, badgeType, top = 10, left = 10, size = 32 }: RankBadgeProps): ReactElement {
	const getBadgeColors = () => {
		switch (badgeType) {
			case 'gold':
				return {
					gradient: colors.gold,
					solid: colors.gold
				};
			case 'silver':
				return {
					gradient: colors.silver,
					solid: colors.silver
				};
			case 'bronze':
				return {
					gradient: colors.bronze,
					solid: colors.bronze
				};
			case 'common':
				return {
					gradient: colors.blue_container,
					solid: colors.blue_container
				};
		}
	};

	const badgeColors = getBadgeColors();
	const displayRank = String(rank);
	const extraWidth = getRankBadgeExtraWidth(rank);
	const innerWidth = size + extraWidth;
	const outerWidth = innerWidth + 8;
	const outerHeight = size + 8;
	const glareWidth = Math.max(38, innerWidth + 6);

	return (
		<div style={{
			position: 'absolute',
			top,
			left,
			width: outerWidth,
			height: outerHeight,
			background: badgeColors.gradient,
			borderRadius: 10,
			border: `2px solid ${colors.blue_elem_shadow_bright}`,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			overflow: 'hidden',
		}}>
			{/* Белая маска: сверху прозрачная, снизу 26% */}
			<div style={{
				position: 'absolute',
				inset: 0,
				background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.26) 100%)',
				borderRadius: 10,
				pointerEvents: 'none',
				zIndex: 0,
			}} />
		<div style={{
			position: 'relative',
			width: innerWidth,
			height: size,
			background: badgeColors.solid,
			borderRadius: 8,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			overflow: 'hidden',
			flexShrink: 0,
			zIndex: 1,
		}}>
				{/* Эллипс-блик */}
				<div style={{
					position: 'absolute',
					top: 'calc(50% - 8px)',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					width: glareWidth,
					height: 22,
					background: 'rgba(255, 255, 255, 0.26)',
					borderRadius: '50%',
					pointerEvents: 'none',
				}} />
				{/* Контур числа */}
				<div style={{
					...BoldTitle(),
					fontSize: 20,
					letterSpacing: '-1px',
					textAlign: 'center',
					color: 'transparent',
					WebkitTextStroke: `2px ${colors.black}`,
					position: 'absolute',
					zIndex: 1,
				} as React.CSSProperties}>
					{displayRank}
				</div>
				{/* Заливка числа */}
				<div style={{
					...BoldTitle(),
					fontSize: 20,
					letterSpacing: '-1px',
					textAlign: 'center',
					position: 'relative',
					zIndex: 2,
				} as React.CSSProperties}>
					{displayRank}
				</div>
			</div>
		</div>
	);
}

