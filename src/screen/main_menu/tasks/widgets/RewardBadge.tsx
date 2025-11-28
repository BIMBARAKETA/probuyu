import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import coinIcon from '../../../../assets/common/coin.png';
import attackIcon from '../../../../assets/common/attack.png';
import defenseIcon from '../../../../assets/common/defend.png';
import starIcon from '../../../../assets/common/star.png';

export type RewardType = 'xp' | 'gold' | 'fp' | 'stars' | 'attack' | 'defense' | 'talent';

interface RewardBadgeProps {
	type: RewardType;
	amount: number;
}

const rewardIcons: Record<RewardType, string> = {
	xp: '', // No icon for XP, just text
	gold: coinIcon,
	fp: '', // TODO: add faction points icon
	stars: starIcon,
	attack: attackIcon,
	defense: defenseIcon,
	talent: '', // No icon for talent points
};

const rewardLabels: Record<RewardType, string> = {
	xp: 'XP',
	gold: '',
	fp: 'FP',
	stars: '', // используем PNG-иконку вместо символа
	attack: '',
	defense: '',
	talent: 'TP',
};

export default function RewardBadge({ type, amount }: RewardBadgeProps): ReactElement {
	const icon = rewardIcons[type];
	const label = rewardLabels[type];
	const hasIcon = !!icon;

	return (
		<div style={{
			display: 'flex',
			alignItems: 'center',
			gap: '4px',
		}}>
			{/* Icon (if available) */}
			{hasIcon && (
				<div style={{
					width: '20px',
					height: '20px',
					backgroundImage: `url(${icon})`,
					backgroundSize: 'cover',
					backgroundPosition: 'center',
					transform: type === 'attack' ? 'scaleX(-1)' : type === 'gold' ? 'scaleX(-1)' : 'none',
				}} />
			)}

			{/* Amount + Label */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				fontSize: '16px',
				lineHeight: '20px',
				color: colors.white,
				textShadow: `0px 0.5px 0px ${colors.blue_font}`,
				WebkitTextStroke: `1px ${colors.black}`,
			}}>
				+{amount} {label}
			</div>
		</div>
	);
}

