import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import type { BoostResponse } from '../../api/game';
import attackIcon from '../../assets/common/attack.png';
import defenceIcon from '../../assets/common/defend.png';
import coinIcon from '../../assets/common/coin.png';
import miniLightningIcon from '../../assets/chests/minilightning.svg';

export function BoostCard({ boost }: { boost: BoostResponse }): ReactElement {
	const [timeRemaining, setTimeRemaining] = React.useState<string>('');

	React.useEffect(() => {
		const updateTimer = () => {
			if (!boost.expires_at) {
				setTimeRemaining('');
				return;
			}

			const now = new Date().getTime();
			const expires = new Date(boost.expires_at).getTime();
			const diff = Math.max(0, expires - now);

			if (diff === 0) {
				setTimeRemaining('00:00:00');
				return;
			}

			const hours = Math.floor(diff / (1000 * 60 * 60));
			const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
			const seconds = Math.floor((diff % (1000 * 60)) / 1000);

			setTimeRemaining(
				`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
			);
		};

		updateTimer();
		const interval = setInterval(updateTimer, 1000);

		return () => clearInterval(interval);
	}, [boost.expires_at]);

	// Определяем иконку и текст в зависимости от типа буста
	const icon = boost.attack_percentage != null
		? attackIcon
		: boost.defense_percentage != null
			? defenceIcon
			: boost.gold_percentage != null
				? coinIcon
				: boost.faction_attack_percentage != null
					? miniLightningIcon
					: attackIcon;

	const boostText = boost.attack_percentage != null
		? `+${boost.attack_percentage}% ATTACK`
		: boost.defense_percentage != null
			? `+${boost.defense_percentage}% DEFENCE`
			: boost.gold_percentage != null
				? `+${boost.gold_percentage}% GOLD`
				: boost.faction_attack_percentage != null
					? `+${boost.faction_attack_percentage}% FACTION ATTACK`
					: 'BOOST';

	return (
		<div style={{
			position: 'relative',
			width: 140,
			height: 60,
			background: 'linear-gradient(180deg, rgba(70, 130, 250, 0.6) 0%, rgba(5, 73, 194, 0.6) 100%)',
			border: `1px solid ${colors.white}`,
			borderRadius: 8,
			boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.2)',
			display: 'flex',
			alignItems: 'center',
			padding: '8px 12px',
			gap: '8px',
		}}>
			{/* Иконка */}
			<div style={{
				width: 32,
				height: 32,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				flexShrink: 0,
			}}>
				<img 
					src={icon} 
					alt="boost" 
					style={{ 
						width: 32, 
						height: 32,
						filter: boost.attack_percentage != null 
							? 'grayscale(1) brightness(0.8)' 
							: boost.defense_percentage != null
								? 'hue-rotate(20deg) saturate(1.2)'
								: 'none',
					}} 
				/>
			</div>

			{/* Текст и таймер */}
			<div style={{
				display: 'flex',
				flexDirection: 'column',
				gap: '4px',
				flex: 1,
				minWidth: 0,
			}}>
				{/* Процент буста */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '14px',
					lineHeight: '16px',
					color: colors.white,
					WebkitTextStroke: `1px ${colors.black}`,
					textShadow: `0px 1px 0px ${colors.black}`,
					whiteSpace: 'nowrap',
					overflow: 'hidden',
					textOverflow: 'ellipsis',
				}}>
					{boostText}
				</div>

				{/* Таймер */}
				{timeRemaining && (
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '12px',
						lineHeight: '14px',
						color: colors.white,
						WebkitTextStroke: `1px ${colors.black}`,
						textShadow: `0px 1px 0px ${colors.black}`,
					}}>
						{timeRemaining}
					</div>
				)}
			</div>
		</div>
	);
}

