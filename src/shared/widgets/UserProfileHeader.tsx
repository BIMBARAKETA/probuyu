import type { ReactElement } from 'react'; 
import React, { useState } from 'react';
import { colors } from '../../core/app_colors';
import currencyIcon1 from '../../assets/common/attack.png';
import currencyIcon2 from '../../assets/common/defend.png';
import currencyIcon3 from '../../assets/common/coin.png';
import ProfileModal from './ProfileModal';
import { useNavigation } from '../../contexts/NavigationContext';
import { useUserProfile } from '../../contexts/UserProfileContext';
import { Button } from './index';
import cloudIcon from '../../assets/top-bottom-bar-icons/cloud.svg';
import { BoldTitle } from '../../core/text_styles';
import starIcon from '../../assets/common/star.png';
import { getXpProgress } from '../../utils/xp';
// import type { BoostResponse } from '../../api/game';
// import { BoostCard } from './BoostCard';

interface Currency {
	icon: string;
	amount: number;
	type: 'xp' | 'gold' | 'other';
}

type ScreenType = 'MAP' | 'FACTION' | 'CHEST' | 'SHOP' | 'EVENT' | 'TALENT' | 'SETTINGS' | 'ECONOMY' | 'REFERRAL' | 'EVENTS' | 'HELP' | 'SEASONAL_PRIZE' | 'COALITIONS_LIST' | 'CHAT' | string;

interface UserProfileHeaderProps {
	username?: string;
	level?: number;
	avatarUrl?: string;
	isUserInFaction?: boolean;
	currencies?: Currency[];
	// Текущий экран для определения каких валют показывать
	currentScreen?: ScreenType;
	// Опциональные пропсы для переопределения (для особых случаев)
	customCurrencies?: Currency[];
	currencyTypeToDisplay?: 'xp' | 'gold' | 'other'; // Какой тип валюты отображать (по умолчанию 'gold')
	// boosts?: BoostResponse[];
	onOpenTalent?: () => void;
	onOpenEconomy?: () => void;
	onOpenSettings?: () => void;
	onOpenHelp?: () => void;
	onOpenClans?: () => void;
}

// Export currency icons for use in other components
export const currencyIcons = {
	icon1: currencyIcon1,
	icon2: currencyIcon2,
	icon3: currencyIcon3,
};

export default function UserProfileHeader({ 
	currentScreen,
	customCurrencies,
	currencyTypeToDisplay,
	// boosts,
	onOpenTalent,
	onOpenEconomy,
	onOpenSettings,
	onOpenHelp,
	onOpenClans,
}: UserProfileHeaderProps): ReactElement {
    const [showProfile, setShowProfile] = useState(false);
    const { profile, isUserInFaction, factionLoading } = useUserProfile(); // Используем глобальный кэшированный профиль и статус фракции
    const { setCurrentScreen } = useNavigation();
    
    // Если onOpenClans не передан, используем функцию по умолчанию для открытия экрана CHAT
    const handleOpenClans = onOpenClans || (() => {
		// Проверяем, что пользователь в фракции перед открытием чата
		if (isUserInFaction) {
			setCurrentScreen('CHAT');
		} else {
			console.warn('⚠️ Attempted to open chat but user is not in faction');
		}
	});
	
	// Формируем массив валют в зависимости от экрана
	let currencies: Currency[];
	let defaultCurrencyType: 'xp' | 'gold' | 'other' = 'gold';
	
	if (customCurrencies) {
		// Если переданы custom currencies - используем их
		currencies = customCurrencies;
	} else if (currentScreen === 'CHEST') {
		// Для экрана CHEST показываем только звезды
		currencies = [
			{ icon: starIcon, amount: profile?.stars ?? 0, type: 'other' as const },
		];
		defaultCurrencyType = 'other';
	} else if (currentScreen === 'SHOP') {
		// Для экрана SHOP показываем звезды и золото
		currencies = [
			{ icon: starIcon, amount: profile?.stars ?? 0, type: 'other' as const },
			{ icon: currencyIcon3, amount: profile?.gold_balance ?? 0, type: 'gold' as const },
		];
		defaultCurrencyType = 'other';
	} else {
		// Для всех остальных экранов показываем Attack, Defense, Gold
		currencies = [
			{ icon: currencyIcon1, amount: profile?.attack ?? 0, type: 'other' as const },
			{ icon: currencyIcon2, amount: profile?.defense ?? 0, type: 'other' as const },
			{ icon: currencyIcon3, amount: profile?.gold_balance ?? 0, type: 'gold' as const },
		];
	}
	
	// Используем переданный currencyTypeToDisplay или дефолтный для экрана
	const finalCurrencyType = currencyTypeToDisplay || defaultCurrencyType;
	
	// Находим нужную валюту в currencies по типу
	const displayCurrency = currencies.find(c => c.type === finalCurrencyType);
	const displayAmount = displayCurrency?.amount || 0;
	
	const username = profile?.first_name || 'Player';
	const level = profile?.level || 1;
	const experience = profile?.experience ?? 0;
	const avatarUrl = profile?.photo_url;
	const xp = getXpProgress(experience, level);
	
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
	const formattedAmount = formatAmount(displayAmount);
	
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
		position: 'relative',
		display: 'flex',
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'flex-end',
		padding: '0px 16px 18px',
		width: '100%',
		height: 'calc(72px + var(--safe-area-top))',
		paddingTop: 'var(--safe-area-top)',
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
						{/* Progress fill — реальный XP прогресс */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: `${xp.progressPercent}%`,
							height: '100%',
							background: colors.green,
							border: `0.5px solid ${colors.black}`,
							borderRadius: '4px',
							boxShadow: 'inset 0px 2px 0px 0px rgba(255, 255, 255, 0.5)',
							transition: 'width 0.3s ease',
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
				{/* Валюта */}
				<div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
					{/* Иконка валюты */}
					<img 
						src={displayCurrency?.icon || currencyIcon3} 
						alt="Currency" 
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
				
				{/* Кнопка чата (показываем только после загрузки статуса фракции) */}
				{/* ВРЕМЕННО ОТКЛЮЧЕНО
				{!factionLoading && isUserInFaction && (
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
				*/}
			</div>
		</div>
        {showProfile && (
			<ProfileModal 
				onClose={() => setShowProfile(false)}
				username={username}
				level={level}
				experience={experience}
                currencies={currencies}
                avatarUrl={avatarUrl}
				// Открываем все экраны профиля через глобальную навигацию,
				// чтобы меню работало одинаково на всех экранах
				onOpenTasks={() => { 
					setCurrentScreen('EVENT'); 
					setShowProfile(false); 
				}}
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
			onOpenSettings={onOpenSettings ?? (() => { 
				setCurrentScreen('SETTINGS');
				setShowProfile(false);
			})}
			onOpenHelp={onOpenHelp ?? (() => {
				setCurrentScreen('HELP');
				setShowProfile(false);
			})}
			/>
		)}
    </>
);
}
