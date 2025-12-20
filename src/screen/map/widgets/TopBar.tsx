import type { ReactElement, RefObject } from 'react';
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { BoldTitle } from '../../../core/text_styles';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import coinIcon from '../../../assets/common/coin.png';
import { Button as GreenButton } from '../../../shared/widgets';
import cloudIcon from '../../../assets/top-bottom-bar-icons/cloud.svg';
import ProfileModal from '../../../shared/widgets/ProfileModal';
import { useNavigation } from '../../../contexts/NavigationContext';
import { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import NotifyDebugScreen from '../../main_menu/notify_debug/NotifyDebugScreen';

function TopBarBackground(): ReactElement {
	return (
		<div style={{ 
			position: 'absolute', 
			top: 0, 
			left: 0,
			right: 0,
			width: '100%', 
			height: 68, 
			background: colors.blue_panel, 
			boxShadow: `inset 0 -6px 0 ${colors.blue_panel_shadow}, inset 0 -7px 0 ${colors.blue_panel_shadow_bright}`,
			zIndex: 1
		}} />
	);
}

function CoinDisplay({ amount = 0, showChatButton = true }: { amount?: number; showChatButton?: boolean }): ReactElement {
	// Форматируем число: максимум 4 цифры, если больше - сокращаем до "k"
	const formatAmount = (num: number): string => {
		if (num >= 10000) {
			// Если 10000 или больше, показываем в формате "12k"
			const thousands = Math.floor(num / 1000);
			return `${thousands}k`;
		} else {
			// Если меньше 10000, показываем как есть без пробелов
			return num.toString();
		}
	};
	
	const formattedAmount = formatAmount(amount);
	
	// Если кнопка чата скрыта, сдвигаем панель вправо
	const rightPosition = showChatButton ? '68px' : '16px';
	
	return (
		<div style={{ position: 'absolute', right: rightPosition, top: '16px', zIndex: 2, transition: 'right 0.3s ease' }}>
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
					{formattedAmount}
				</div>
			</div>
		</div>
	);
}

function CoinIcon({ showChatButton = true }: { showChatButton?: boolean }): ReactElement {
	// Если кнопка чата скрыта, сдвигаем иконку вправо
	const rightPosition = showChatButton ? 'calc(68px + 79px - 12px)' : 'calc(16px + 79px - 12px)';
	
	return (
		<img 
			src={coinIcon} 
			alt="Coin" 
			style={{ 
				position: 'absolute', 
				top: 15, 
				right: rightPosition,
				transform: 'scaleX(-1)', 
				width: 32, 
				height: 32, 
				zIndex: 3,
				transition: 'right 0.3s ease'
			}} 
		/>
	);
}

function PlayerAvatar({ 
	username, 
	level, 
	avatarUrl,
	onClick 
}: { 
	username: string; 
	level: number; 
	avatarUrl?: string;
	onClick?: () => void;
}): ReactElement {
	return (
		<div 
			style={{
				position: 'absolute',
				left: '16px',
				top: '6px', // Выравниваем центр аватарки с центром панели с монеткой (панель: top 16px, высота 28px, центр 30px; аватарка: высота 48px, центр 24px, значит top = 30 - 24 = 6px)
				width: '153px',
				height: '48px',
				cursor: onClick ? 'pointer' : 'default',
				zIndex: 3
			}}
			onClick={onClick}
		>
			{/* Username + Level container */}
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
	isUserInFaction = true,
	onOpenClans,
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
	isUserInFaction?: boolean;
	onOpenClans?: () => void;
	onOpenSeasonalPrize?: () => void;
	onOpenSeason7?: () => void;
	menuRef?: RefObject<HTMLDivElement | null>;
	onToggleMenu?: () => void;
}): ReactElement {
	const [showProfile, setShowProfile] = useState(false);
	const [showNotifyDebug, setShowNotifyDebug] = useState(false);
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
			<div style={{ position: 'relative', width: '100%' }}>
				<TopBarBackground />
				<CoinDisplay amount={goldBalance} showChatButton={isUserInFaction} />
				<CoinIcon showChatButton={isUserInFaction} />
				
				{/* Player Avatar */}
				{username && (
					<PlayerAvatar 
						username={username}
						level={level || 1}
						avatarUrl={avatarUrl}
						onClick={() => setShowProfile(true)}
					/>
				)}
				
			{/* Кнопки справа */}
		<div style={{ 
			position: 'absolute', 
			right: '16px',
			top: '8px', // Выравниваем центр кнопок с центром панели с монеткой (панель: top 16px, высота 28px, центр 30px; кнопки: высота 44px, центр 22px, значит top = 30 - 22 = 8px)
			display: 'flex', 
			alignItems: 'center', 
			gap: 8,
			zIndex: 3
		}}>
			{onOpenClans && isUserInFaction && (
				<GreenButton 
					onClick={onOpenClans}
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
					// Debug screen removed
					setShowProfile(false);
				}}
				onOpenNotifyDebug={() => {
					setShowProfile(false);
					setShowNotifyDebug(true);
				}}
				onQuit={() => { 
					// TODO: Добавить логику выхода
					// console.log('Quit clicked');
					setShowProfile(false);
				}}
			/>,
			document.body
		)}

		{/* Notify Debug Screen - рендерим через Portal */}
		{showNotifyDebug && typeof document !== 'undefined' && createPortal(
			<NotifyDebugScreen 
				onClose={() => setShowNotifyDebug(false)}
			/>,
			document.body
		)}

		{/* Economy / Referral / Settings теперь открываются как полноценные экраны через currentScreen */}
	</>
	);
}
