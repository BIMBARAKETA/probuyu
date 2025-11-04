import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { BoldTitle } from '../../core/text_styles';

export type RankBadgeType = 'gold' | 'silver' | 'bronze' | 'blue' | 'common';

interface RankBadgeProps {
	rank: string | number;
	badgeType: RankBadgeType;
	top?: number;
	left?: number;
}

export default function RankBadge({ rank, badgeType, top = 10, left = 10 }: RankBadgeProps): ReactElement {
	const getBadgeColors = () => {
		switch (badgeType) {
			case 'gold':
				return {
					gradient: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
					solid: colors.gold
				};
		case 'silver':
			return {
				gradient: `linear-gradient(180deg, ${colors.silver_dark_grad} 0%, ${colors.silver_bright_grad} 100%)`,
				solid: colors.silver
			};
		case 'bronze':
			return {
				gradient: `linear-gradient(180deg, ${colors.bronze_dark_grad} 0%, ${colors.bronze_bright_grad} 100%)`,
				solid: colors.bronze
			};
		case 'blue':
			return {
				gradient: `linear-gradient(180deg, ${colors.blue_container} 0%, ${colors.blue_light_bright_container} 100%)`,
				solid: colors.blue_container
			};
		case 'common':
			return {
				gradient: colors.green,
				solid: colors.green
			};
		}
	};

	const badgeColors = getBadgeColors();

	return (
		<div style={{
			position: 'absolute',
			top,
			left,
			width: 36,
			height: 36,
			background: badgeColors.gradient,
			borderRadius: 10,
			boxShadow: `0 0 0 2px ${colors.blue_elem_shadow_bright}`,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center'
		}}>
		<div style={{
			position: 'relative',
			width: 32,
			height: 32,
			background: badgeColors.solid,
			borderRadius: 8,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			overflow: 'hidden'
		}}>
		{/* Эллипс */}
		<div style={{
			position: 'absolute',
			top: 'calc(50% - 14px)',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			width: 80,
			height: 31,
			background: 'rgba(255, 255, 255, 0.26)',
			borderRadius: '50%',
		}} />
			
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '-1px',
				textAlign: 'center',
				position: 'relative',
				zIndex: 1
			} as React.CSSProperties}>
				{rank}
			</div>
		</div>
		</div>
	);
}

