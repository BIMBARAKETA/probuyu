import type { ReactElement, RefObject } from 'react';
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { BoldTitle } from '../../../core/text_styles';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import coinIcon from '../../../assets/common/coin.png';
import ProfileModal from '../../../shared/widgets/ProfileModal';
import { useNavigation } from '../../../contexts/NavigationContext';
import { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import attackIcon from '../../../assets/common/attack.png';
import defendIcon from '../../../assets/common/defend.png';

function TopBarBackground(): ReactElement {
	return (
		<div style={{ 
			position: 'absolute', 
			top: 0, 
			left: 0,
			right: 0,
			width: '100%', 
			height: '100%', 
			background: colors.blue_panel, 
			boxShadow: `inset 0 -6px 0 ${colors.blue_panel_shadow}, inset 0 -7px 0 ${colors.blue_panel_shadow_bright}`,
			zIndex: 0
		}} />
	);
}

// Компонент для отображения значения с иконкой (как монетки)
function StatDisplay({ amount = 0, iconSrc, iconAlt = '' }: { amount?: number; iconSrc: string; iconAlt?: string }): ReactElement {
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
	
	const formattedAmount = formatAmount(amount);
	
	return (
		<div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
			{/* Иконка */}
			<img 
				src={iconSrc} 
				alt={iconAlt} 
				style={{ 
					position: 'absolute',
					left: '-12px',
					transform: iconSrc === coinIcon ? 'scaleX(-1)' : 'none',
					width: 32, 
					height: 32, 
					zIndex: 3
				}} 
			/>
			{/* Панель с значением */}
			<div style={{ position: 'relative', overflow: 'hidden', borderRadius: 8, minWidth: 79, height: 28, border: `0.5px solid ${colors.black}`, display: 'inline-block' }}>
				<div style={{ position: 'absolute', top: 7.5, left: 1, right: 0, height: 28, background: colors.blue_elem_shadow, borderRadius: 8 }} />
				<div style={{ minWidth: 79, height: 28, background: colors.blue_elem_dark, borderRadius: 8, paddingLeft: 24, paddingRight: 10, boxSizing: 'border-box', display: 'inline-block' }}>
					<span style={{ visibility: 'hidden', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 16, whiteSpace: 'nowrap' }}>{formattedAmount}</span>
				</div>
				<div style={{ 
					...BoldTitle({ 
						position: { top: 7, right: 10, bottom: 8, left: 24 }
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
					{formattedAmount}
				</div>
			</div>
		</div>
	);
}

function PlayerAvatar({ 
	avatarUrl,
	onClick 
}: { 
	avatarUrl?: string;
	onClick?: () => void;
}): ReactElement {
	return (
		<div 
			style={{
				position: 'absolute',
				left: '16px',
				top: '6px',
				width: '48px',
				height: '48px',
				cursor: onClick ? 'pointer' : 'default',
				zIndex: 3
			}}
			onClick={onClick}
		>
			{/* Green frame with avatar */}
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
	);
}

export default function TopBar({ 
	goldBalance = 0,
	username,
	level,
	avatarUrl,
	attack,
	defense,
	onOpenSeasonalPrize,
	onOpenSeason7,
	menuRef,
	onToggleMenu
}: { 
	goldBalance?: number;
	username?: string;
	level?: number;
	avatarUrl?: string;
	attack?: number;
	defense?: number;
	onOpenSeasonalPrize?: () => void;
	onOpenSeason7?: () => void;
	menuRef?: RefObject<HTMLDivElement | null>;
	onToggleMenu?: () => void;
}): ReactElement {
	const [showProfile, setShowProfile] = useState(false);
	const { setHasNonMainModalOpen, setCurrentScreen } = useNavigation();
	void onOpenSeasonalPrize;
	void onOpenSeason7;
	void menuRef;
	void onToggleMenu;

	// Здесь non-main модалки не используются (Economy/Referral/Settings стали экранами),
	// поэтому просто помечаем, что дополнительных модалок нет
	React.useEffect(() => {
		setHasNonMainModalOpen(false);
	}, [setHasNonMainModalOpen]);

	return (
		<>
			<div style={{ position: 'relative', width: '100%', height: 'calc(68px + var(--safe-area-top))', paddingTop: 'var(--safe-area-top)', boxSizing: 'border-box' }}>
				<TopBarBackground />
				
				{/* Player Avatar */}
				{username && (
					<PlayerAvatar 
						avatarUrl={avatarUrl}
						onClick={() => setShowProfile(true)}
					/>
				)}
				
				{/* Полоса с показателями: атака, защита, монетки */}
				<div style={{ 
					position: 'absolute', 
					right: '16px',
					top: '16px',
					display: 'flex', 
					alignItems: 'center', 
					gap: '12px',
					zIndex: 3
				}}>
					{/* Атака */}
					{attack !== undefined && (
						<StatDisplay amount={attack} iconSrc={attackIcon} iconAlt="Attack" />
					)}
					
					{/* Защита */}
					{defense !== undefined && (
						<StatDisplay amount={defense} iconSrc={defendIcon} iconAlt="Defense" />
					)}
					
					{/* Монетки */}
					<StatDisplay amount={goldBalance} iconSrc={coinIcon} iconAlt="Coin" />
				</div>
			</div>

		{/* Profile Modal - рендерим через Portal для центрирования */}
		{showProfile && username && typeof document !== 'undefined' && createPortal(
			<ProfileModal 
				onClose={() => setShowProfile(false)}
				username={username}
				level={level || 1}
				currencies={[
					{ icon: currencyIcons.icon1, amount: attack || 0, type: 'other' },
					{ icon: currencyIcons.icon2, amount: defense || 0, type: 'other' },
					{ icon: currencyIcons.icon3, amount: goldBalance || 0, type: 'gold' },
				]}
				avatarUrl={avatarUrl}
				onOpenTasks={() => { 
					setCurrentScreen('EVENT'); 
					setShowProfile(false); 
				}}
				onOpenTalent={() => { setCurrentScreen('TALENT'); setShowProfile(false); }}
				onOpenEvents={() => { 
					setCurrentScreen('EVENTS'); 
					setShowProfile(false);
				}}
				onOpenEconomy={() => { 
					setCurrentScreen('ECONOMY'); 
					setShowProfile(false); 
				}}
				onOpenReferral={() => { 
					setCurrentScreen('REFERRAL'); 
					setShowProfile(false); 
				}}
				onOpenSettings={() => { 
					setCurrentScreen('SETTINGS'); 
					setShowProfile(false); 
				}}
				onOpenHelp={() => { 
					setCurrentScreen('HELP');
					setShowProfile(false);
				}}
				onQuit={() => { 
					// TODO: Добавить логику выхода
					// console.log('Quit clicked');
					setShowProfile(false);
				}}
			/>,
		document.body
	)}

	{/* Economy / Referral / Settings теперь открываются как полноценные экраны через currentScreen */}
	
	</>
	);
}
