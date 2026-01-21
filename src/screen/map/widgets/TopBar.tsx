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
import skullIcon from '../../../assets/common/skull.png';
import trophyIcon from '../../../assets/common/trophy.png';
import CaptureReportWidget from '../../../shared/widgets/CaptureReportWidget';
import DefeatModal from './DefeatModal';
import VictoryModal from './VictoryModal';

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
	const [captureReportState, setCaptureReportState] = useState<'closed' | 'win' | 'lose'>('closed');
	const [lastShownType, setLastShownType] = useState<'win' | 'lose'>('lose');
	const [showDefeatModal, setShowDefeatModal] = useState(false);
	const [showVictoryModal, setShowVictoryModal] = useState(false);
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
				
				{/* Player Avatar */}
				{username && (
					<PlayerAvatar 
						username={username}
						level={level || 1}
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
				{/* Кнопка Defeat */}
				<div
					onClick={() => setShowDefeatModal(true)}
					style={{
						width: 32,
						height: 32,
						borderRadius: '50%',
						background: colors.blue_bright_container,
						border: `1px solid ${colors.black}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						cursor: 'pointer',
						boxShadow: `inset 0 -2px 0 ${colors.blue_shadow}`,
						transition: 'transform 0.1s',
						overflow: 'hidden',
					}}
					onMouseDown={(e) => {
						e.currentTarget.style.transform = 'translateY(2px)';
					}}
					onMouseUp={(e) => {
						e.currentTarget.style.transform = 'translateY(0)';
					}}
					onMouseLeave={(e) => {
						e.currentTarget.style.transform = 'translateY(0)';
					}}
				>
					<img src={skullIcon} alt="Skull" style={{ width: 24, height: 24 }} />
				</div>

				{/* Кнопка Victory */}
				<div
					onClick={() => setShowVictoryModal(true)}
					style={{
						width: 32,
						height: 32,
						borderRadius: '50%',
						background: colors.blue_bright_container,
						border: `1px solid ${colors.black}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						cursor: 'pointer',
						boxShadow: `inset 0 -2px 0 ${colors.blue_shadow}`,
						transition: 'transform 0.1s',
						overflow: 'hidden',
					}}
					onMouseDown={(e) => {
						e.currentTarget.style.transform = 'translateY(2px)';
					}}
					onMouseUp={(e) => {
						e.currentTarget.style.transform = 'translateY(0)';
					}}
					onMouseLeave={(e) => {
						e.currentTarget.style.transform = 'translateY(0)';
					}}
				>
					<img src={trophyIcon} alt="Trophy" style={{ width: 24, height: 24 }} />
				</div>

				{/* Кнопка Capture Report */}
				<div
					onClick={() => {
						if (captureReportState === 'closed') {
							const nextType = lastShownType === 'win' ? 'lose' : 'win';
							setCaptureReportState(nextType);
							setLastShownType(nextType);
						} else {
							setCaptureReportState('closed');
						}
					}}
					style={{
						width: 32,
						height: 32,
						borderRadius: '50%',
						background: colors.blue_bright_container,
						border: `1px solid ${colors.black}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						cursor: 'pointer',
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontSize: 18,
						color: colors.white,
						WebkitTextStroke: `1px ${colors.black}`,
						boxShadow: `inset 0 -2px 0 ${colors.blue_shadow}`,
						transition: 'transform 0.1s',
					}}
					onMouseDown={(e) => {
						e.currentTarget.style.transform = 'translateY(2px)';
					}}
					onMouseUp={(e) => {
						e.currentTarget.style.transform = 'translateY(0)';
					}}
					onMouseLeave={(e) => {
						e.currentTarget.style.transform = 'translateY(0)';
					}}
				>
					📊
				</div>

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
				// onOpenTasks={() => { 
				// 	setCurrentScreen('EVENT'); 
				// 	setShowProfile(false); 
				// }}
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

		{/* Capture Report Widget */}
		{captureReportState !== 'closed' && (
			<CaptureReportWidget 
				type={captureReportState}
				onClose={() => {
					if (captureReportState === 'win') {
						setCaptureReportState('closed');
					} else if (captureReportState === 'lose') {
						setCaptureReportState('closed');
					}
				}} 
			/>
		)}

		{/* Defeat Modal */}
		{showDefeatModal && typeof document !== 'undefined' && createPortal(
			<DefeatModal onClose={() => setShowDefeatModal(false)} />,
			document.body
		)}

		{/* Victory Modal */}
		{showVictoryModal && typeof document !== 'undefined' && createPortal(
			<VictoryModal onClose={() => setShowVictoryModal(false)} />,
			document.body
		)}

		{/* Economy / Referral / Settings теперь открываются как полноценные экраны через currentScreen */}
	</>
	);
}
