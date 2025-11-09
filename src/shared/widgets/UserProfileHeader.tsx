import type { ReactElement } from 'react'; 
import React from 'react';
import { colors } from '../../core/app_colors';
import currencyIcon1 from '../../assets/common/attack.png';
import currencyIcon2 from '../../assets/common/defend.png';
import currencyIcon3 from '../../assets/common/coin.png';
import ProfileModal from './ProfileModal';
import TalentModal from '../../screen/main_menu/talent/TalentModal';
import EconomyModal from '../../screen/main_menu/economy/EconomyModal';
import ReferalModal from '../../screen/main_menu/referal/ReferalModal';
import SettingsModal from '../../screen/main_menu/settings/SettingsModal';
import { useNavigation } from '../../contexts/NavigationContext';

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
	onOpenTalent?: () => void;
	onOpenEconomy?: () => void;
	onOpenReferral?: () => void;
	onOpenSettings?: () => void;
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
	onOpenTalent,
	onOpenEconomy,
	onOpenReferral,
	onOpenSettings,
}: UserProfileHeaderProps): ReactElement {
    const [showProfile, setShowProfile] = React.useState(false);
    const [showTalent, setShowTalent] = React.useState(false);
    const [showEconomy, setShowEconomy] = React.useState(false);
    const [showReferal, setShowReferal] = React.useState(false);
    const [showSettings, setShowSettings] = React.useState(false);
    const { activeItem, setActiveItem } = useNavigation();
return (
    <>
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

			{/* Right: Currencies (width: 181px) */}
			<div style={{
				width: '181px',
				display: 'flex',
				flexDirection: 'row',
				justifyContent: 'flex-end',
				alignItems: 'center',
				gap: '12px',
				overflow: 'visible',
			}}>
				{currencies.map((currency, index) => (
					<div key={index} style={{
						display: 'flex',
						alignItems: 'center',
						gap: '10px',
						padding: '4px 4px 4px 16px',
						background: 'rgba(0, 0, 0, 0.4)',
						border: `0.5px solid ${colors.black}`,
						borderRadius: '4px',
						boxShadow: 'inset 0px 8px 0px 0px rgba(255, 255, 255, 0.1)',
						height: '20px',
						position: 'relative',
						overflow: 'visible',
						clipPath: 'none',
					}}>
						{/* Currency icon (absolute positioned to the left, outside the border-radius container) */}
						<div style={{
							position: 'absolute',
							left: index === 0 ? '-9px' : '-9px',
							top: '-1px',
							width: '22px',
							height: '22px',
							backgroundImage: `url(${currency.icon})`,
							backgroundSize: 'contain',
							backgroundPosition: 'center',
							backgroundRepeat: 'no-repeat',
							zIndex: 10,
						}} />
						<div style={{
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontWeight: 400,
							fontSize: '12px',
							lineHeight: '16px',
							color: colors.white,
							textShadow: `0px 0.5px 0px ${colors.black}`,
							WebkitTextStroke: `0.7px ${colors.black}`,
						}}>
							{currency.amount}
						</div>
					</div>
				))}
			</div>
    </div>
        {showProfile && (
			<ProfileModal 
				onClose={() => setShowProfile(false)}
				username={username}
				level={level}
                currencies={currencies}
                avatarUrl={avatarUrl}
				onOpenTalent={onOpenTalent ?? (() => { setShowTalent(true); setShowProfile(false); })}
				onOpenEconomy={onOpenEconomy ?? (() => { setShowEconomy(true); setShowProfile(false); })}
				onOpenReferral={onOpenReferral ?? (() => { setShowReferal(true); setShowProfile(false); })}
                onOpenSettings={onOpenSettings ?? (() => { setShowSettings(true); setShowProfile(false); })}
			/>
		)}

		{showTalent && (
			<TalentModal 
				activeMenuItem={activeItem}
				onNavigate={(item) => { setActiveItem(item); setShowTalent(false); }}
			/>
		)}
		{showEconomy && (
			<EconomyModal 
				activeMenuItem={activeItem}
				onNavigate={(item) => { setActiveItem(item); setShowEconomy(false); }}
			/>
		)}
		{showReferal && (
			<ReferalModal 
				activeMenuItem={activeItem}
				onNavigate={(item) => { setActiveItem(item); setShowReferal(false); }}
			/>
		)}
        {showSettings && (
            <SettingsModal
                activeMenuItem={activeItem}
                onNavigate={(item) => { setActiveItem(item); setShowSettings(false); }}
            />
        )}
    </>
);
}
