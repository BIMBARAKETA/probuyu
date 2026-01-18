import type { ReactElement } from 'react'; 
import React from 'react';
import { colors } from '../../core/app_colors';
import currencyIcon1 from '../../assets/common/attack.png';
import currencyIcon2 from '../../assets/common/defend.png';
import currencyIcon3 from '../../assets/common/coin.png';
import ProfileModal from './ProfileModal';
import { useNavigation } from '../../contexts/NavigationContext';
import { Button } from './index';
import cloudIcon from '../../assets/top-bottom-bar-icons/cloud.svg';
import { BoldTitle } from '../../core/text_styles';
// import type { BoostResponse } from '../../api/game';
// import { BoostCard } from './BoostCard';

interface Currency {
	icon: string;
	amount: number;
	type: 'xp' | 'gold' | 'other';
}

interface UserProfileHeaderProps {
	username: string;
	level: number;
	avatarUrl?: string;
	currencies: Currency[];
	// boosts?: BoostResponse[];
	onOpenTalent?: () => void;
	onOpenEconomy?: () => void;
	onOpenReferral?: () => void;
	onOpenSettings?: () => void;
	onOpenHelp?: () => void;
	onOpenClans?: () => void;
	isUserInFaction?: boolean;
}

// Export currency icons for use in other components
export const currencyIcons = {
	icon1: currencyIcon1,
	icon2: currencyIcon2,
	icon3: currencyIcon3,
};

export default function UserProfileHeader({ 
	username, 
	level, 
	avatarUrl, 
	currencies,
	// boosts,
	onOpenTalent,
	onOpenEconomy,
	onOpenReferral,
	onOpenSettings,
	onOpenHelp,
	onOpenClans,
	isUserInFaction = true,
}: UserProfileHeaderProps): ReactElement {
    const [showProfile, setShowProfile] = React.useState(false);
    const { setCurrentScreen } = useNavigation();
    
    // Если onOpenClans не передан, используем функцию по умолчанию для открытия экрана CHAT
    const handleOpenClans = onOpenClans || (() => {
		setCurrentScreen('CHAT');
	});
	
	// Находим золото в currencies
	const goldCurrency = currencies.find(c => c.type === 'gold');
	const goldAmount = goldCurrency?.amount || 0;
	
	// Форматируем число: максимум 4 цифры, если больше - сокращаем до "k"
	const formatAmount = (num: number): string => {
		const floored = Math.floor(num); // Округляем вниз до целого
		if (floored >= 10000) {
			const thousands = Math.floor(floored / 1000);
			return `${thousands}k`;
		} else {
			return floored.toString();
		}
	};
	const formattedGold = formatAmount(goldAmount);
	
	// // Фильтруем только активные бусты (с expires_at в будущем)
	// const activeBoosts = boosts?.filter(boost => {
	// 	if (!boost.expires_at) return false;
	// 	const expiresAt = new Date(boost.expires_at).getTime();
	// 	const now = new Date().getTime();
	// 	return expiresAt > now;
	// }) || [];
	
	return (
    <>
		{/* Header */}
		<div style={{
			display: 'flex',
			flexDirection: 'row',
			justifyContent: 'space-between',
			alignItems: 'center',
			gap: '74px',
			padding: '12px 16px 0px',
			width: '100%',
			boxSizing: 'border-box',
			cursor: 'pointer',
		}} onClick={() => setShowProfile(true)}>
			{/* Left: Avatar + Username + Level Block */}
			<div style={{
				width: '153px',
				height: '48px',
				position: 'relative',
			}}>
				{/* Username + Level container (position: x: 32, y: 3) - FIRST (zIndex: 1) */}
				<div style={{
					position: 'absolute',
					left: '32px',
					top: '3px',
					display: 'flex',
					flexDirection: 'column',
					gap: '8px',
					padding: '6px 6px 6px 24px',
					background: 'rgba(0, 0, 0, 0.4)',
					border: `0.5px solid ${colors.black}`,
					borderRadius: '0px 6px 6px 0px',
					boxShadow: 'inset 0px 8px 0px 0px rgba(255, 255, 255, 0.1)',
					zIndex: 1,
				}}>
					{/* Username text */}
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '12px',
						lineHeight: '16px',
						color: colors.white,
						textShadow: `0px 0.5px 0px ${colors.black}`,
						WebkitTextStroke: `1px ${colors.black}`,
					}}>
						{username}
					</div>

					{/* Level progress bar */}
					<div style={{
						width: '91px',
						height: '6px',
						background: 'rgba(0, 0, 0, 0.4)',
						border: `0.5px solid ${colors.black}`,
						borderRadius: '4px',
						boxShadow: 'inset 0px 4px 0px 0px rgba(255, 255, 255, 0.1)',
						position: 'relative',
					}}>
						{/* Progress fill (mocked at 60%) */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: '56px', // ~60% of 91px
							height: '100%',
							background: colors.green,
							border: `0.5px solid ${colors.black}`,
							borderRadius: '4px',
							boxShadow: 'inset 0px 2px 0px 0px rgba(255, 255, 255, 0.5)',
						}} />

						{/* Level badge on top */}
						<div style={{
							position: 'absolute',
							top: '-3px',
							left: 0,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							padding: '0px 2px',
							background: colors.green,
							border: `0.5px solid ${colors.black}`,
							borderRadius: '2px',
							boxShadow: 'inset 0px 4px 0px 0px rgba(255, 255, 255, 0.4)',
						}}>
							<span style={{
								fontFamily: 'Bowlby One SC, cursive, sans-serif',
								fontWeight: 400,
								fontSize: '10px',
								lineHeight: '12px',
								color: colors.white,
								textShadow: `0px 0.5px 0px ${colors.black}`,
								WebkitTextStroke: `0.5px ${colors.black}`,
							}}>
								{level}
							</span>
						</div>
					</div>
				</div>

				{/* Green frame with avatar (position: x: 0, y: 0) - SECOND (zIndex: 2, on top) */}
				<div style={{
					position: 'absolute',
					left: 0,
					top: 0,
					padding: '2px',
					background: colors.green,
					borderRadius: '10px',
					zIndex: 2,
				}}>
					<div style={{
						width: '44px',
						height: '44px',
						backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none',
						backgroundColor: colors.gray1,
						backgroundSize: 'cover',
						backgroundPosition: 'center',
						borderRadius: '8px',
						border: `1px solid ${colors.black}`,
					}} />
				</div>
			</div>

			{/* Right: Монетки и кнопка чата */}
			<div style={{
				display: 'flex',
				flexDirection: 'row',
				justifyContent: 'flex-end',
				alignItems: 'center',
				gap: '12px',
			}}>
				{/* Монетки */}
				<div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
					{/* Иконка монетки */}
					<img 
						src={currencyIcon3} 
						alt="Coin" 
						style={{ 
							position: 'absolute',
							left: '-12px',
							transform: 'scaleX(-1)',
							width: 32, 
							height: 32, 
							zIndex: 3
						}} 
					/>
					{/* Панель с значением */}
					<div style={{ position: 'relative', overflow: 'hidden', borderRadius: 8, width: 79, height: 28, border: `0.5px solid ${colors.black}` }}>
						<div style={{ position: 'absolute', top: 7.5, left: 1, width: 79, height: 28, background: colors.blue_elem_shadow, borderRadius: 8 }} />
						<div style={{ width: 79, height: 28, background: colors.blue_elem_dark, borderRadius: 8 }} />
						<div style={{ 
							...BoldTitle({ 
								position: { top: 7, right: 12, bottom: 8, left: 28 }
							}),
							fontSize: 16,
							lineHeight: '20px',
							letterSpacing: '0px',
							WebkitTextStroke: `0.5px ${colors.black}`,
							textStroke: `0.5px ${colors.black}`,
							display: 'flex', 
							alignItems: 'center', 
							justifyContent: 'flex-start',
							pointerEvents: 'none'
						} as React.CSSProperties}>
							{formattedGold}
						</div>
					</div>
				</div>
				
				{/* Кнопка чата */}
				{isUserInFaction && (
					<Button 
						onClick={handleOpenClans}
						iconSrc={cloudIcon}
						iconAlt="Cloud"
						iconWidth={24}
						iconHeight={24}
						width={44}
						height={44}
						iconOffsetTop={2}
						palette="blue"
					/>
				)}
			</div>
		</div>
        {showProfile && (
			<ProfileModal 
				onClose={() => setShowProfile(false)}
				username={username}
				level={level}
                currencies={currencies}
                avatarUrl={avatarUrl}
				// Открываем все экраны профиля через глобальную навигацию,
				// чтобы меню работало одинаково на всех экранах
				// onOpenTasks={() => { 
				// 	setCurrentScreen('EVENT'); 
				// 	setShowProfile(false); 
				// }}
				onOpenTalent={onOpenTalent ?? (() => { 
					setCurrentScreen('TALENT'); 
					setShowProfile(false); 
				})}
				onOpenEvents={() => {
					setCurrentScreen('EVENTS');
					setShowProfile(false);
				}}
				onOpenEconomy={onOpenEconomy ?? (() => { 
					setCurrentScreen('ECONOMY');
					setShowProfile(false);
				})}
				onOpenReferral={onOpenReferral ?? (() => { 
					setCurrentScreen('REFERRAL');
					setShowProfile(false);
				})}
				onOpenSettings={onOpenSettings ?? (() => { 
					setCurrentScreen('SETTINGS');
					setShowProfile(false);
				})}
				onOpenHelp={onOpenHelp ?? (() => {
					// Debug screen removed
					setShowProfile(false);
				})}
			/>
		)}
    </>
);
}
