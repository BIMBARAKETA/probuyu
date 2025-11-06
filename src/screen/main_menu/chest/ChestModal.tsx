import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import background from '../../../assets/main_menu/menu_background.png';
import { TabSwitcher, MemberCardContainer, Button, UserProfileHeader, currencyIcons } from '../../../shared/widgets';
import type { UserProfile, Lootbox, PurchaseLootboxResponse } from '../../../api/game';
import { fetchLootboxes, purchaseLootbox } from '../../../api/game';
import BuyChest from './submodals/BuyChest';
import basicChestIcon from '../../../assets/chests/basic_chest.png';
import warChestIcon from '../../../assets/chests/war_chest.png';
import eliteChestIcon from '../../../assets/chests/elite_chest.svg';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';
import { DonationThinText, BoldTitle } from '../../../core/text_styles';

interface ChestModalProps {
	onClose: () => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
	onShowChestOpening: (purchaseResult: PurchaseLootboxResponse) => void;
	userProfile?: UserProfile | null;
}

export default function ChestModal({ 
	onShowChestOpening,
	userProfile,
	activeMenuItem: _activeMenuItem,
	onNavigate: _onNavigate
}: ChestModalProps): ReactElement {
	void _activeMenuItem;
	void _onNavigate;
	
	// Состояние для переключения между GENERAL и FACTION
	const [activeTab, setActiveTab] = useState<'general' | 'faction'>('general');
	
    // Состояние для сабмодала BuyChest
    const [showBuyChestModal, setShowBuyChestModal] = useState(false);
    const [selectedLootbox, setSelectedLootbox] = useState<Lootbox | null>(null);
	
    // Фиксированная ширина кнопки (для списка карточек)
    const BUTTON_WIDTH = 206;
	
	// Состояние для лутбоксов
	const [lootboxes, setLootboxes] = useState<Lootbox[]>([]);
	const [isLoadingLootboxes, setIsLoadingLootboxes] = useState(false);
	const [lootboxesError, setLootboxesError] = useState<string | null>(null);
	
	// Загрузка лутбоксов при монтировании
	useEffect(() => {
		const abort = new AbortController();
		setIsLoadingLootboxes(true);
		
		fetchLootboxes(abort.signal)
			.then(data => {
				console.log('📦 Lootboxes loaded:', data);
				setLootboxes(data);
				setIsLoadingLootboxes(false);
			})
			.catch(err => {
				console.error('Failed to load lootboxes:', err);
				setLootboxesError(err.message);
				setIsLoadingLootboxes(false);
			});
		
		return () => abort.abort();
	}, []);
	
    // Подбор изображения по коду лутбокса
    const getChestImage = (code?: string): string => {
        if (!code) return basicChestIcon;
        const lc = code.toLowerCase();
        if (lc.includes('war')) return warChestIcon;
        if (lc.includes('elite')) return eliteChestIcon as unknown as string;
        return basicChestIcon;
    };
	
    const handleBuyConfirm = async () => {
        const target = selectedLootbox || currentLootbox;
        if (!target) return;
		
		const abort = new AbortController();
		try {
            console.log(`🎁 Purchasing lootbox: ${target.code}`);
			
            const result = await purchaseLootbox(target.code, abort.signal);
			
			console.log(`✅ Purchase successful:`, result);
			
			// Закрываем модалку подтверждения
			setShowBuyChestModal(false);
            setSelectedLootbox(null);
			
			// Открываем модалку открытия сундука через колбэк, передавая результат
			onShowChestOpening(result);
		} catch (error) {
			console.error('❌ Failed to purchase lootbox:', error);
			// TODO: Показать уведомление об ошибке
			setShowBuyChestModal(false);
            setSelectedLootbox(null);
		}
	};
	
	// Форматирование награды для отображения
	const formatReward = (gift: any): string => {
		if (!gift) return 'UNKNOWN REWARD';
		
		if (gift.kind === 'boost') {
			if (gift.boost_id === 1) {
				return 'SMALL BOOST (+10% ATK/DEF 30M)';
			} else if (gift.boost_id === 2) {
				return 'SUPER BOOST (+50% ATK/DEF 1H)';
			} else if (gift.boost_id === 3) {
				return 'BOOST #3';
			} else if (gift.boost_id === 4) {
				return 'BOOST #4';
			}
			return `BOOST #${gift.boost_id || '?'}`;
		} else if (gift.kind === 'drop') {
			const dropType = gift.drop_type;
			if (dropType === 'gold') {
				return 'GOLD';
			} else if (dropType === 'essence') {
				return 'RARE ESSENSE';
			} else if (dropType === 'talent_points') {
				return 'TALENT POINTS';
			} else if (dropType === 'experience') {
				return 'EXPERIENCE';
			} else if (dropType === 'stars') {
				return 'STARS';
			} else if (dropType === 'faction_points') {
				return 'FACTION POINTS';
			} else if (dropType === 'attack') {
				return 'ATTACK';
			} else if (dropType === 'defense') {
				return 'DEFENSE';
			}
			return `${(dropType || 'UNKNOWN').toUpperCase()}`;
		} else if (gift.kind === 'bundle') {
			return 'BUNDLE';
		}
		return 'UNKNOWN REWARD';
	};
	
	// Получаем первый активный лутбокс
	const currentLootbox = lootboxes.find(lb => lb.is_active) || lootboxes[0];
	
	return (
		<>
	{/* Синий фон сверху, чтобы перекрыть карту */}
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: colors.blue_dark_container,
		background: `url(${background}) repeat`,
		backgroundSize: 'contain',
		zIndex: 59,
	}} />
	
    {/* User Profile Header */}
    <div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		zIndex: 61,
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
		<SubmenuHeader title="CHEST" />

	{/* Переключатель GENERAL/FACTION */}
    <div style={{
        position: 'absolute',
        top: 88,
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

    {/* Список карточек */}
    <div style={{ position: 'absolute', top: 152, left: 0, right: 0, bottom: 80, overflowY: 'auto', overflowX: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {isLoadingLootboxes ? (
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				color: colors.white,
				fontSize: 16,
			}}>
				Loading...
			</div>
        ) : lootboxesError ? (
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				color: colors.red,
				fontSize: 14,
				textAlign: 'center',
			}}>
				Error: {lootboxesError}
			</div>
        ) : !lootboxes || lootboxes.length === 0 ? (
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				color: colors.white,
				fontSize: 16,
			}}>
				No chests available
			</div>
		) : (
        <>
            {lootboxes.map((lb, idx) => (
                <MemberCardContainer key={lb.id} top={152 + idx * (288 + 12) - 152} width={358} height={288}>
                    {/* Изображение сундука */}
                    <img 
                        src={getChestImage(lb.code)} 
                        alt="chest" 
                        style={{ position: 'absolute', top: 8, left: 12, width: 84, height: 84 }} 
                    />

                    {/* Описание и вероятности */}
                    <div style={{ position: 'absolute', top: 104, left: 12, width: 334, height: 112, background: colors.blue_dark_container, borderRadius: 8, boxShadow: 'inset 0 3px 0 rgba(0, 0, 0, 0.2)', padding: '8px 12px', overflowY: 'auto' }}>
                        {(() => {
                            if (!lb || !lb.config) {
                                return (
                                    <div style={{ ...DonationThinText(), fontSize: 14, color: colors.white } as React.CSSProperties}>Config not available</div>
                                );
                            }
                            let rewardItems: Array<{ gift: any; probability: number }> = [];
                            if (Array.isArray((lb.config as any).reward_pool)) {
                                const rewardPool = (lb.config as any).reward_pool;
                                rewardItems = rewardPool
                                    .filter((item: any) => item && item.reward)
                                    .map((item: any) => ({ gift: item.reward, probability: item.chance || 0 }));
                            } else if (Array.isArray(lb.config.rewards)) {
                                rewardItems = lb.config.rewards
                                    .filter((reward) => reward && reward.gift)
                                    .map((reward) => ({ gift: reward.gift, probability: reward.probability || 0 }));
                            }
                            if (rewardItems.length === 0) {
                                return (
                                    <div style={{ ...DonationThinText(), fontSize: 14, color: colors.white } as React.CSSProperties}>No rewards configured</div>
                                );
                            }
                            return rewardItems.map((rewardItem, i2) => (
                                <div key={i2} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: i2 < rewardItems.length - 1 ? 4 : 0 }}>
                                    <div style={{ ...DonationThinText(), fontSize: 14, color: colors.white, textTransform: 'uppercase' } as React.CSSProperties}>
                                        {formatReward(rewardItem.gift)}
                                    </div>
                                    <div style={{ ...DonationThinText(), fontSize: 14, color: colors.white } as React.CSSProperties}>
                                        {Math.round((rewardItem.probability || 0) * 100)}%
                                    </div>
                                </div>
                            ));
                        })()}
                    </div>

                    {/* Название сундука */}
                    <div style={{ ...BoldTitle(), position: 'absolute', top: 26, left: 112, fontSize: 20, color: 'transparent', WebkitTextStroke: `2px ${colors.black}`, textStroke: `2px ${colors.black}` } as React.CSSProperties}>
                        {lb.config.title ? lb.config.title.toUpperCase() : 'CHEST'}
                    </div>
                    <div style={{ ...BoldTitle(), position: 'absolute', top: 26, left: 112, fontSize: 20, color: colors.white, WebkitTextStroke: '0 transparent', textStroke: '0 transparent', textShadow: 'none' } as React.CSSProperties}>
                        {lb.config.title ? lb.config.title.toUpperCase() : 'CHEST'}
                    </div>

                    {/* Цена */}
                    <div style={{ position: 'absolute', left: 24, bottom: 16, width: 'auto', height: 44, background: colors.blue_shadow, boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, paddingLeft: 16, whiteSpace: 'nowrap' }}>
                        <div style={{ position: 'absolute', top: '50%', left: -13, width: 26, height: 26, backgroundImage: `url(${coinIcon})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', transform: 'translateY(-50%)' }} />
                        <div style={{ ...DonationThinText(), fontSize: 20, textTransform: 'none' } as React.CSSProperties}>
                            {lb.config.price ?? 0}
                        </div>
                    </div>

                    {/* Кнопка Buy */}
                    <div style={{ position: 'absolute', right: 12, bottom: 16 }}>
                        <Button 
                            text="buy"
                            width={BUTTON_WIDTH}
                            height={44}
                            palette="green"
                            onClick={() => { setSelectedLootbox(lb); setShowBuyChestModal(true); }}
                        />
                    </div>
                </MemberCardContainer>
            ))}
            {/* Спейсер, чтобы последний лутбокс можно было прокрутить над нижним меню */}
            <div style={{ width: 358, height: 200 }} />
        </>
        )}
    </div>
	
	{/* Сабмодал BuyChest */}
    {showBuyChestModal && (selectedLootbox || currentLootbox) && (
		<BuyChest
			onClose={() => setShowBuyChestModal(false)}
			onConfirm={handleBuyConfirm}
		/>
	)}
	</div>
	
	{/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}
	</>
);
}
