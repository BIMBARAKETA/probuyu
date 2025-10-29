import type { ReactElement } from 'react';
import React, { useState, useRef, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import type { NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { TabSwitcher, MemberCardContainer, Button, UserProfileHeader, currencyIcons } from '../../../shared/widgets';
import { fetchUserProfile, type UserProfile } from '../../../api/game';
import BuyChest from './submodals/BuyChest';
import basicChestIcon from '../../../assets/chests/basic_chest.png';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';
import { DonationThinText, BoldTitle } from '../../../core/text_styles';

interface ChestModalProps {
	onClose: () => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
	onShowChestOpening: () => void;
	userProfile?: UserProfile | null;
}

export default function ChestModal({ 
	onShowChestOpening,
	userProfile
}: ChestModalProps): ReactElement {
	
	// Состояние для переключения между GENERAL и FACTION
	const [activeTab, setActiveTab] = useState<'general' | 'faction'>('general');
	
	// Состояние для сабмодала BuyChest
	const [showBuyChestModal, setShowBuyChestModal] = useState(false);
	
	// Реф для квадрата с монеткой
	const priceBoxRef = useRef<HTMLDivElement>(null);
	
	// Состояние для ширины кнопки
	const [buttonWidth, setButtonWidth] = useState(206);
    const [profile, setProfile] = useState<UserProfile | null>(null);
	
	// Вычисляем ширину кнопки на основе ширины квадрата
	useEffect(() => {
		const updateButtonWidth = () => {
			if (priceBoxRef.current) {
				const priceBoxWidth = priceBoxRef.current.offsetWidth;
				// Ширина контейнера 358, квадрат слева на 24px, отступ между квадратом и кнопкой 12px, кнопка справа с отступом 12px
				// Ширина кнопки = 358 - 12 (право) - 12 (отступ) - 24 (лево квадрата) - priceBoxWidth
				const newButtonWidth = 358 - 12 - 12 - 24 - priceBoxWidth;
				console.log('Price box width:', priceBoxWidth, 'Button width:', newButtonWidth);
				setButtonWidth(newButtonWidth);
			}
		};

		// Вызываем сразу
		updateButtonWidth();

		// Создаем ResizeObserver для отслеживания изменений размера
		const resizeObserver = new ResizeObserver(() => {
			updateButtonWidth();
		});

		if (priceBoxRef.current) {
			resizeObserver.observe(priceBoxRef.current);
		}

		// Дополнительно вызываем через небольшую задержку, чтобы убедиться
		const timeoutId = setTimeout(updateButtonWidth, 0);

		return () => {
			resizeObserver.disconnect();
			clearTimeout(timeoutId);
		};
	}, []);

    // Загрузка профиля пользователя (иконки вверху как в Talent)
    useEffect(() => {
        const abort = new AbortController();
        fetchUserProfile(abort.signal)
            .then(p => setProfile(p))
            .catch(() => {})
            .finally(() => {});
        return () => abort.abort();
    }, []);
	
	const handleBuyConfirm = () => {
		// Логика покупки сундука
		console.log('Chest purchased!');
		// Закрываем модалку подтверждения
		setShowBuyChestModal(false);
		// Открываем модалку открытия сундука через колбэк
		onShowChestOpening();
	};
	
	return (
		<>
	{/* Синий фон сверху, чтобы перекрыть карту */}
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		background: colors.blue_dark_container,
		zIndex: 59,
	}} />
	
	{/* User Profile Header */}
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		zIndex: 61,
		background: colors.blue_dark_container,
	}}>
		<UserProfileHeader 
			username={userProfile?.first_name || 'Player'}
			level={userProfile?.level || 1}
			currencies={[
				{ icon: currencyIcons.icon1, amount: userProfile?.attack || 0, type: 'other' },
				{ icon: currencyIcons.icon2, amount: userProfile?.defense || 0, type: 'other' },
				{ icon: currencyIcons.icon3, amount: userProfile?.gold_balance || 0, type: 'gold' },
			]}
		/>
	</div>
	
	<div style={{
		position: 'fixed',
		top: 84,
		left: 0,
		right: 0,
		bottom: 0,
		width: '100vw',
		background: colors.blue_dark_container,
		display: 'flex',
		flexDirection: 'column',
		zIndex: 60,
		overflow: 'hidden',
		borderRadius: '10px 10px 0 0',
	}}>
        {/* User profile header above CHEST */}
        <div style={{ position: 'absolute', top: 8, left: 0, width: '100%' }}>
            <UserProfileHeader 
                username={profile?.first_name || 'Player'}
                level={profile?.level ?? 0}
                avatarUrl={undefined}
                currencies={[
                    { icon: currencyIcons.icon1, amount: profile?.attack ?? 0, type: 'gold' },
                    { icon: currencyIcons.icon2, amount: profile?.defense ?? 0, type: 'xp' },
                    { icon: currencyIcons.icon3, amount: profile?.gold_balance ?? 0, type: 'other' },
                ]}
            />
        </div>

        {/* Section header */}
        <div style={{ position: 'absolute', top: 90, left: 0, width: '100%' }}>
            <SubmenuHeader title="CHEST" />
        </div>

	{/* Переключатель GENERAL/FACTION */}
    <div style={{
        position: 'absolute',
        top: 162,
		left: '50%',
		transform: 'translateX(-50%)',
		zIndex: 10,
	}}>
		<TabSwitcher
			width={358}
			height={44}
			leftLabel="GENERAL"
			rightLabel="FACTION"
			leftWidth={175}
			rightWidth={175}
			activeTab={activeTab === 'general' ? 'left' : 'right'}
			onTabChange={(tab) => setActiveTab(tab === 'left' ? 'general' : 'faction')}
		/>
	</div>

	{/* Карточка */}
	<MemberCardContainer top={222} width={358} height={288}>
		{/* Изображение сундука */}
		<img 
			src={basicChestIcon} 
			alt="basic chest" 
			style={{
				position: 'absolute',
				top: 8,
				left: 12,
				width: 84,
				height: 84
			}} 
		/>
		
		{/* Прямоугольник для описания */}
		<div style={{
			position: 'absolute',
			top: 104,
			left: 12,
			width: 334,
			height: 112,
			background: colors.blue_dark_container,
			borderRadius: 8,
			boxShadow: 'inset 0 3px 0 rgba(0, 0, 0, 0.2)'
		}} />
		
		{/* Текст "Recruit Chest" - контур */}
		<div style={{
			...BoldTitle(),
			position: 'absolute',
			top: 26,
			left: 112,
			fontSize: 24,
			color: 'transparent',
			WebkitTextStroke: `2px ${colors.black}`,
			textStroke: `2px ${colors.black}`,
		} as React.CSSProperties}>
			Recruit Chest
		</div>
		
		{/* Текст "Recruit Chest" - заливка */}
		<div style={{
			...BoldTitle(),
			position: 'absolute',
			top: 26,
			left: 112,
			fontSize: 24,
			color: colors.white,
			WebkitTextStroke: '0 transparent',
			textStroke: '0 transparent',
			textShadow: 'none',
		} as React.CSSProperties}>
			Recruit Chest
		</div>
		
		{/* Прямоугольник с монеткой и цифрами */}
		<div 
			ref={priceBoxRef}
			style={{
				position: 'absolute',
				left: 24,
				bottom: 16,
				width: 'auto',
				height: 44,
				background: colors.blue_shadow,
				boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`,
				borderRadius: 8,
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'flex-end',
				paddingRight: 8,
				paddingLeft: 16,
				whiteSpace: 'nowrap'
			}}>
			{/* Монетка */}
			<div style={{
				position: 'absolute',
				top: '50%',
				left: -13,
				width: 26,
				height: 26,
				backgroundImage: `url(${coinIcon})`,
				backgroundSize: 'contain',
				backgroundRepeat: 'no-repeat',
				backgroundPosition: 'center',
				transform: 'translateY(-50%)'
			}} />
			{/* Текст с цифрами */}
			<div style={{
				...DonationThinText(),
				fontSize: 20,
				textTransform: 'none'
			} as React.CSSProperties}>
				250000
			</div>
		</div>
		
		{/* Кнопка Buy */}
		<div style={{
			position: 'absolute',
			right: 12,
			bottom: 16,
		}}>
			<Button 
				text="buy"
				width={buttonWidth}
				height={44}
				palette="green"
				onClick={() => setShowBuyChestModal(true)}
			/>
		</div>
	</MemberCardContainer>
	
	{/* Сабмодал BuyChest */}
	{showBuyChestModal && (
		<BuyChest
			onClose={() => setShowBuyChestModal(false)}
			onConfirm={handleBuyConfirm}
		/>
	)}
	</div>
	</>
);
}
