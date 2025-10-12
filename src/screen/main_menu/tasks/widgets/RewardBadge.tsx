import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import coinIcon from '../../../../assets/main_menu/faction_screen/coin22.png';

export type RewardType = 'xp' | 'gold' | 'fp' | 'stars';

interface RewardBadgeProps {
	type: RewardType;
	amount: number;
}

const rewardIcons: Record<RewardType, string> = {
	xp: '', // No icon for XP, just text
	gold: coinIcon,
	fp: '', // TODO: add faction points icon
	stars: '', // TODO: add stars icon
};

const rewardLabels: Record<RewardType, string> = {
	xp: 'XP',
	gold: '',
	fp: 'FP',
	stars: '',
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

