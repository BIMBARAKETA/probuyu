import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import background from '../../../assets/main_menu/menu_background.png';
import { MemberCardContainer, Button } from '../../../shared/widgets';
import type { UserProfile, Lootbox, PurchaseLootboxResponse } from '../../../api/game';
import { fetchLootboxes, purchaseLootbox } from '../../../api/game';
import BuyChest from './submodals/BuyChest';
import basicChestIcon from '../../../assets/chests/basic_chest.png';
import warChestIcon from '../../../assets/chests/war_chest.png';
import eliteChestIcon from '../../../assets/chests/elite_chest.png';
import starIcon from '../../../assets/common/star.png';
import { DonationThinText, BoldTitle } from '../../../core/text_styles';
import { useTranslation } from '../../../localization';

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
	// Состояние для сабмодала BuyChest
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// Локализованное название сундука по коду
	const getChestTitle = (lb: Lootbox): string => {
		const code = (lb.code || '').toLowerCase();
		if (code.includes('elite')) return t('footer_menu/chest/name/elite');
		if (code.includes('war')) return t('footer_menu/chest/name/war');
		if (code.includes('basic')) return t('footer_menu/chest/name/basic');

		// Для русского используем серверный title (он задан по-русски)
		if (language === 'ru' && lb.config?.title) {
			return lb.config.title;
		}

		// Для английского и прочих языков — дефолтное локализованное имя,
		// чтобы не застревать на русском заголовке
		return t('footer_menu/chest/name/default');
	};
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
		setLootboxesError(null);
		
		fetchLootboxes(abort.signal)
			.then(data => {
				// Проверяем, не был ли запрос отменен
				if (!abort.signal.aborted) {
					// console.log('📦 Lootboxes loaded:', data);
					setLootboxes(data);
					setIsLoadingLootboxes(false);
				}
			})
			.catch(err => {
				// Игнорируем AbortError - это нормальное поведение при cleanup
				if (err.name === 'AbortError') {
					// console.log('📦 Lootboxes fetch aborted (component unmounted)');
					return;
				}
				// Обрабатываем только реальные ошибки
				if (!abort.signal.aborted) {
					console.error('Failed to load lootboxes:', err);
					setLootboxesError(err.message);
					setIsLoadingLootboxes(false);
				}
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
			// console.log(`🎁 Purchasing lootbox: ${target.code}`);
			
			const result = await purchaseLootbox(target.code, abort.signal);
			
			// console.log(`✅ Purchase successful:`, result);
			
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
	
	// Форматирование награды для отображения (с локализацией)
	const formatReward = (gift: any): string => {
		if (!gift) return t('footer_menu/chest/reward/unknown_reward');
		
		if (gift.kind === 'boost') {
			if (gift.boost_id === 1) {
				return t('footer_menu/chest/reward/boost_small');
			} else if (gift.boost_id === 2) {
				return t('footer_menu/chest/reward/boost_super');
			} else if (gift.boost_id === 3) {
				return t('footer_menu/chest/reward/boost_generic', { id: 3 });
			} else if (gift.boost_id === 4) {
				return t('footer_menu/chest/reward/boost_generic', { id: 4 });
			}
			const id = gift.boost_id || '?';
			return t('footer_menu/chest/reward/boost_generic', { id });
		} else if (gift.kind === 'drop') {
			const dropType = gift.drop_type;
			switch (dropType) {
				case 'gold':
					return t('footer_menu/chest/reward/gold');
				case 'essence':
					return t('footer_menu/chest/reward/rare_essence');
				case 'talent_points':
					return t('footer_menu/chest/reward/talent_points');
				case 'experience':
					return t('footer_menu/chest/reward/experience');
				case 'stars':
					return t('footer_menu/chest/reward/stars');
				case 'faction_points':
					return t('footer_menu/chest/reward/faction_points');
				case 'attack':
					return t('footer_menu/chest/reward/attack');
				case 'defense':
					return t('footer_menu/chest/reward/defense');
				default:
					return t('footer_menu/chest/reward/unknown_reward');
			}
		} else if (gift.kind === 'bundle') {
			return t('footer_menu/chest/reward/bundle');
		}
		return t('footer_menu/chest/reward/unknown_reward');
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
	
	<div style={{
		position: 'fixed',
		top: 'calc(122px + var(--safe-area-top))',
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
		<style>{`
			.chest-scroll-panel::-webkit-scrollbar { display: none; }
			.chest-description-scroll-panel::-webkit-scrollbar { display: none; }
		`}</style>
		<SubmenuHeader title={t('footer_menu/chest/title')} />

	{/* Список карточек */}
	<div 
		className="chest-scroll-panel"
		style={{ 
			position: 'absolute', 
			top: 64, 
			left: 0, 
			right: 0, 
			bottom: 94, 
			overflowY: 'auto', 
			overflowX: 'hidden', 
			display: 'flex', 
			flexDirection: 'column', 
			alignItems: 'flex-start',
			scrollbarWidth: 'none',
			msOverflowStyle: 'none',
		} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}>
		{isLoadingLootboxes ? (
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}>
				{/* Контур (stroke) */}
				<div style={{
					...DonationThinText(),
					fontSize: 16,
					color: 'transparent',
					WebkitTextStroke: `2px ${colors.black}`,
					textStroke: `2px ${colors.black}`,
					position: 'absolute',
				} as React.CSSProperties}>
					{t('footer_menu/chest/loading')}
				</div>
				{/* Заливка (fill) */}
				<div style={{
					...DonationThinText(),
					fontSize: 16,
					color: colors.white,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					position: 'absolute',
				} as React.CSSProperties}>
					{t('footer_menu/chest/loading')}
				</div>
			</div>
		) : lootboxesError ? (
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				textAlign: 'center',
			}}>
				{/* Контур (stroke) */}
				<div style={{
					...DonationThinText(),
					fontSize: 14,
					color: 'transparent',
					WebkitTextStroke: `2px ${colors.black}`,
					textStroke: `2px ${colors.black}`,
					position: 'absolute',
				} as React.CSSProperties}>
					Error: {lootboxesError}
				</div>
				{/* Заливка (fill) */}
				<div style={{
					...DonationThinText(),
					fontSize: 14,
					color: colors.red,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					position: 'absolute',
				} as React.CSSProperties}>
					Error: {lootboxesError}
				</div>
			</div>
		) : !lootboxes || lootboxes.length === 0 ? (
			<div style={{
				position: 'absolute',
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}>
				{/* Контур (stroke) */}
				<div style={{
					...DonationThinText(),
					fontSize: 16,
					color: 'transparent',
					WebkitTextStroke: `2px ${colors.black}`,
					textStroke: `2px ${colors.black}`,
					position: 'absolute',
				} as React.CSSProperties}>
					{t('footer_menu/chest/empty')}
				</div>
				{/* Заливка (fill) */}
				<div style={{
					...DonationThinText(),
					fontSize: 16,
					color: colors.white,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					position: 'absolute',
				} as React.CSSProperties}>
					{t('footer_menu/chest/empty')}
				</div>
			</div>
	) : (
		<div style={{ position: 'relative', width: '100%', height: lootboxes.length * 300 + 36, display: 'flex', justifyContent: 'center' }}>
			<div style={{ position: 'relative', width: 358 }}>
			{lootboxes.map((lb, idx) => (
				<MemberCardContainer key={lb.id} top={24 + idx * (288 + 12)} width={358} height={288}>
					{/* Изображение сундука */}
					<img 
						src={getChestImage(lb.code)} 
						alt="chest" 
						style={{ position: 'absolute', top: 8, left: 12, width: 84, height: 84 }} 
					/>

					{/* Описание и вероятности */}
					<div 
						className="chest-description-scroll-panel"
						style={{ 
							position: 'absolute', 
							top: 104, 
							left: 12, 
							width: 334, 
							height: 112, 
							background: colors.blue_dark_container, 
							borderRadius: 8, 
							boxShadow: 'inset 0 3px 0 rgba(0, 0, 0, 0.2)', 
							padding: '8px 12px', 
							overflowY: 'auto',
							scrollbarWidth: 'none',
							msOverflowStyle: 'none',
						} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}>
						{(() => {
							if (!lb || !lb.config) {
								return (
									<div style={{ ...DonationThinText(), fontSize: 14, color: colors.white, WebkitTextStroke: '0 transparent', textStroke: '0 transparent' } as React.CSSProperties}>{t('footer_menu/chest/config_not_available')}</div>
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
									<div style={{ ...DonationThinText(), fontSize: isRussian ? 12 : 14, color: colors.white, WebkitTextStroke: '0 transparent', textStroke: '0 transparent' } as React.CSSProperties}>{t('footer_menu/chest/no_rewards_configured')}</div>
								);
							}
						return rewardItems.map((rewardItem, i2) => (
							<div key={i2} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: i2 < rewardItems.length - 1 ? 4 : 0 }}>
								<div style={{ ...DonationThinText(), fontSize: isRussian ? 12 : 14, color: colors.white, textTransform: 'uppercase', WebkitTextStroke: '0 transparent', textStroke: '0 transparent' } as React.CSSProperties}>
									{formatReward(rewardItem.gift)}
								</div>
								<div style={{ ...DonationThinText(), fontSize: 14, color: colors.white, whiteSpace: 'nowrap', WebkitTextStroke: '0 transparent', textStroke: '0 transparent' } as React.CSSProperties}>
									{Math.round((rewardItem.probability || 0) * 100)} %
								</div>
							</div>
						));
						})()}
					</div>

					{/* Название сундука — центрировано по высоте иконки (84px) */}
					<div
						style={{
							position: 'absolute',
							top: 8, // начало на высоте иконки
							left: 112,
							height: 84, // такая же высота, как у иконки
							display: 'flex',
							alignItems: 'center',
						}}
					>
						{/* Контур (stroke) */}
						<div
							style={{
								...BoldTitle(),
								fontSize: 20,
								color: 'transparent',
								WebkitTextStroke: '2.5px #000000',
								textStroke: '2.5px #000000',
								textTransform: 'none',
								position: 'absolute',
							} as React.CSSProperties}
						>
							{getChestTitle(lb).toUpperCase()}
						</div>
						{/* Заливка (fill) */}
						<div
							style={{
								...BoldTitle(),
								fontSize: 20,
								color: colors.white,
								WebkitTextStroke: '0 transparent',
								textStroke: '0 transparent',
								textTransform: 'none',
								position: 'absolute',
							} as React.CSSProperties}
						>
							{getChestTitle(lb).toUpperCase()}
						</div>
						{/* Невидимый для размера */}
						<div
							style={{
								...BoldTitle(),
								fontSize: 20,
								textTransform: 'none',
								visibility: 'hidden',
							} as React.CSSProperties}
						>
							{getChestTitle(lb).toUpperCase()}
						</div>
					</div>

				{/* Цена (звёзды вместо монеток) */}
				<div style={{ position: 'absolute', left: 24, bottom: 16, width: 'auto', height: 44, background: colors.blue_shadow, boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, paddingLeft: 16, whiteSpace: 'nowrap' }}>
					<div style={{ position: 'absolute', top: '50%', left: -13, width: 26, height: 26, backgroundImage: `url(${starIcon})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', transform: 'translateY(-50%)' }} />
					<div style={{ ...DonationThinText(), fontSize: 20, textTransform: 'none', color: colors.white, WebkitTextStroke: '0 transparent', textStroke: '0 transparent' } as React.CSSProperties}>
						{lb.config.price ?? 0}
					</div>
				</div>

					{/* Кнопка Buy */}
					<div style={{ position: 'absolute', right: 12, bottom: 16 }}>
						<Button 
							text={t('footer_menu/chest/button/buy')}
							width={BUTTON_WIDTH}
							height={44}
							palette="green"
							onClick={() => { setSelectedLootbox(lb); setShowBuyChestModal(true); }}
						/>
					</div>
				</MemberCardContainer>
		))}
		{/* Пустой блок для создания пространства внизу */}
		<div style={{ 
			position: 'absolute', 
			top: 24 + lootboxes.length * 300, 
			width: '100%', 
			height: 12 
		}} />
			</div>
		</div>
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