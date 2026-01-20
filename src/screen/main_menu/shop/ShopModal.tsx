import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MediumValueTextStroke, MediumValueTextFill, DonationThinText, SmallCursiveSubTitle } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';
import starIcon from '../../../assets/common/star.png?url';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import background from '../../../assets/main_menu/menu_background.png';
import { fetchUserProfile, fetchBoosts, purchaseBoost, type UserProfile, type Boost } from '../../../api/game';
import { tokenManager } from '../../../mock/tokens';
import ConfirmBuyStars from './ConfirmBuyStars';
import { fetchPacks, createInvoice, type Pack } from '../../../api/stars';
import { fetchCatalog, purchaseItem, type ShopItem } from '../../../api/shop';
import { ContentContainer } from '../../../shared/widgets/containers';
import { TabSwitcher, MemberCardContainer } from '../../../shared/widgets';
import ConfirmPurchase from '../boosts/submodals/confirm_purchase';
import NotifyBanner from '../../../shared/widgets/active_elements/NotifyBanner';
import { useTranslation } from '../../../localization';
import attackIcon from '../../../assets/common/attack.png?url';
import defenceIcon from '../../../assets/common/defend.png?url';
import coinIcon from '../../../assets/common/coin.png?url';
import miniLightningIcon from '../../../assets/chests/minilightning.svg?url';
import chestIcon from '../../../assets/main_menu/chest_icon.png?url';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png?url';
import talentIcon from '../../../assets/common/talent.png?url';
import starCurrencyIcon from '../../../assets/common/star.png';

// ShopModal не принимает пропсов (мобильный сценарий, без Esc-закрытия)

	interface ShopCardProps {
	top: number;
	left?: number;
	right?: number;
	text?: string;
	currencyText?: string;
	onBuyClick?: () => void;
    priceLabel?: string;
    priceIconSrc?: string;
	showTalentIcon?: boolean;
}

function ShopCard({ top, left, right, text, currencyText = 'stars', onBuyClick, priceLabel, priceIconSrc, showTalentIcon }: ShopCardProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	
	// Локализация текста валюты
	const localizedCurrency = currencyText === 'stars' 
		? t('footer_menu/shop/shop/currency/stars')
		: currencyText === 'gold'
			? t('footer_menu/shop/shop/currency/gold')
			: currencyText === 'points'
				? t('footer_menu/shop/shop/currency/points')
				: currencyText;
	return (
		<div style={{
			position: 'absolute',
			top,
			...(left !== undefined ? { left } : {}),
			...(right !== undefined ? { right } : {}),
			width: 107,
			height: 180,
			background: colors.light_blue_outline,
			border: `1px solid ${colors.black}`,
			borderRadius: 8,
			zIndex: 1,
		}}>
			{/* Иконки звездочек только для карточек со stars */}
			{currencyText === 'stars' && (
				<>
					{/* Иконка звездочки 32x32 */}
					<img 
						src={starIcon} 
						alt="star" 
						style={{ 
							position: 'absolute',
							top: 10,
							right: 25,
							width: 32,
							height: 32,
							transform: 'rotate(-7deg)',
							zIndex: 2,
						}} 
					/>
					{/* Иконка звездочки 20x20 */}
					<img 
						src={starIcon} 
						alt="star" 
						style={{ 
							position: 'absolute',
							top: 19,
							left: 26,
							width: 20,
							height: 20,
							zIndex: 2,
						}} 
					/>
				</>
			)}
			{/* Иконки монеток только для карточек с gold */}
			{currencyText === 'gold' && (
				<>
					{/* Иконка монетки 36x36 */}
					<img 
						src={coinIcon} 
						alt="coin" 
						style={{ 
							position: 'absolute',
							top: 8,
							right: 27,
							width: 36,
							height: 36,
							transform: 'rotate(90deg)',
							zIndex: 2,
						}} 
					/>
					{/* Иконка монетки 22x22 */}
					<img 
						src={coinIcon} 
						alt="coin" 
						style={{ 
							position: 'absolute',
							top: 26,
							left: 27,
							width: 22,
							height: 22,
							zIndex: 2,
						}} 
					/>
				</>
			)}
			{/* Иконка talent только для карточек Talent XP */}
			{showTalentIcon && (
				<img 
					src={talentIcon} 
					alt="talent" 
					style={{ 
						position: 'absolute',
						top: 8,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 40,
						height: 40,
						zIndex: 2,
					}} 
				/>
			)}
			{/* Иконка gerb только для карточек с points (Faction Points) */}
			{currencyText === 'points' && !showTalentIcon && (
				<img 
					src={gerbIcon} 
					alt="gerb" 
					style={{ 
						position: 'absolute',
						top: 8,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 32,
						height: 40,
						zIndex: 2,
					}} 
				/>
			)}
			{/* Текст - контур */}
			{text && (
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					top: 56,
					left: '50%',
					transform: 'translateX(-50%)',
					fontSize: 24,
					color: 'transparent',
					WebkitTextStroke: `3px ${colors.black}`,
					textStroke: `3px ${colors.black}`,
				} as React.CSSProperties}>
					{text}
				</div>
			)}
			{/* Текст - заливка */}
			{text && (
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 56,
					left: '50%',
					transform: 'translateX(-50%)',
					fontSize: 24,
					color: colors.white,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
				} as React.CSSProperties}>
					{text}
				</div>
			)}
			
			{/* Текст валюты */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				position: 'absolute',
				top: 84,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 14,
				color: colors.blue_font_outline,
				textShadow: `-1px -1px 0 ${colors.blue_font}, 1px -1px 0 ${colors.blue_font}, -1px 1px 0 ${colors.blue_font}, 1px 1px 0 ${colors.blue_font}`,
			} as React.CSSProperties}>
				{localizedCurrency.toUpperCase()}
			</div>
			
			{/* Стоимость */}
			{priceLabel && (
				<>
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						position: 'absolute',
						top: 106,
						left: '50%',
						transform: 'translateX(-50%)',
						fontSize: 16,
						color: 'transparent',
						WebkitTextStroke: `2px ${colors.black}`,
						textStroke: `2px ${colors.black}`,
						whiteSpace: 'nowrap',
						display: 'flex',
						alignItems: 'center',
						gap: 6,
					} as React.CSSProperties}>
						{priceLabel}
						{priceIconSrc && (<img src={priceIconSrc} alt="price" style={{ width: 18, height: 18, transform: 'translateY(-1px)' }} />)}
					</div>
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						position: 'absolute',
						top: 106,
						left: '50%',
						transform: 'translateX(-50%)',
						fontSize: 16,
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						whiteSpace: 'nowrap',
						display: 'flex',
						alignItems: 'center',
						gap: 6,
					} as React.CSSProperties}>
						{priceLabel}
						{priceIconSrc && (<img src={priceIconSrc} alt="price" style={{ width: 18, height: 18, transform: 'translateY(-1px)' }} />)}
					</div>
				</>
			)}
			
			<Button
				text={t('footer_menu/shop/shop/button/buy')}
				width={91}
				height={36}
				left={8}
				top={132}
				palette="green"
				fontSize={isRussian ? 14 : undefined}
				onClick={onBuyClick || (() => {})}
			/>
		</div>
	);
}

export default function ShopModal(): ReactElement {
    const [activeTab, setActiveTab] = React.useState<'shop' | 'boosts'>('shop');
    const [profile, setProfile] = React.useState<UserProfile | null>(null);
    const [packs, setPacks] = React.useState<Pack[]>([]);
    const [confirmPack, setConfirmPack] = React.useState<Pack | null>(null);
    const [catalog, setCatalog] = React.useState<ShopItem[]>([]);
    const [confirmItem, setConfirmItem] = React.useState<ShopItem | null>(null);
    const [boosts, setBoosts] = React.useState<Boost[]>([]);
    const [loadingBoosts, setLoadingBoosts] = React.useState<boolean>(true);
    const [selectedBoost, setSelectedBoost] = React.useState<Boost | null>(null);
    const [notify, setNotify] = React.useState<{ text: string; palette: 'green' | 'red'; visible: boolean }>({ text: '', palette: 'green', visible: false });
	const { t, language } = useTranslation();

    React.useEffect(() => {
        const abort = new AbortController();
        fetchUserProfile(abort.signal)
            .then(setProfile)
            .catch(() => setProfile(null));
        fetchPacks(abort.signal)
            .then(setPacks)
            .catch(() => setPacks([]));
        fetchCatalog(abort.signal)
            .then(setCatalog)
            .catch(() => setCatalog([]));
        setLoadingBoosts(true);
        fetchBoosts(abort.signal)
            .then(setBoosts)
            .catch(() => setBoosts([]))
            .finally(() => setLoadingBoosts(false));
        return () => abort.abort();
    }, []);

    React.useEffect(() => {
        const unsubscribe = tokenManager.onTokenChange(() => {
            const abort = new AbortController();
            fetchUserProfile(abort.signal)
                .then(setProfile)
                .catch(() => setProfile(null));
            fetchPacks(abort.signal)
                .then(setPacks)
                .catch(() => setPacks([]));
            fetchCatalog(abort.signal)
                .then(setCatalog)
                .catch(() => setCatalog([]));
            setLoadingBoosts(true);
            fetchBoosts(abort.signal)
                .then(setBoosts)
                .catch(() => setBoosts([]))
                .finally(() => setLoadingBoosts(false));
            return () => abort.abort();
        });
        return unsubscribe;
    }, []);


    const goldItems = React.useMemo(() => (
        catalog
            .filter(i => i.item_type === 'USER_GOLD')
            .sort((a, b) => a.amount - b.amount)
    ), [catalog]);

    const userTalentItems = React.useMemo(() => (
        catalog
            .filter(i => i.item_type === 'USER_TALENT')
            .sort((a, b) => a.amount - b.amount)
    ), [catalog]);

    const factionTalentItems = React.useMemo(() => (
        catalog
            .filter(i => i.item_type === 'USER_FACTION_TALENT')
            .sort((a, b) => a.amount - b.amount)
    ), [catalog]);

    return (
        <>
            <style>{`
                .shop-scroll-panel::-webkit-scrollbar { display: none; }
            `}</style>

            {/* Фон как у Talent/Boosts */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: colors.blue_dark_container,
                background: `url(${background}) repeat`,
                backgroundSize: 'contain',
                zIndex: 39,
            }} />

            {/* User Profile Header */}
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 61, overflow: 'visible' }}>
                <UserProfileHeader 
                    username={profile?.first_name || 'Player'}
                    level={profile?.level ?? 0}
                    avatarUrl={profile?.photo_url}
                    currencies={[
                        // Панель со звёздами вместо атаки/дефа
                        { icon: starCurrencyIcon, amount: profile?.stars ?? 0, type: 'other' },
                        // Панель с золотом
                        { icon: currencyIcons.icon3, amount: profile?.gold_balance ?? 0, type: 'gold' },
                    ]}
                />
            </div>

            {/* Основной контейнер на всю ширину */}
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
                {/* Header внутри контента */}
                <SubmenuHeader title={t('footer_menu/shop/shop/title')} />

                {/* Переключатель SHOP/BOOSTS */}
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
                        leftLabel={t('footer_menu/shop/shop/tab_title')}
                        rightLabel={t('footer_menu/shop/boosts/tab_title')}
                        leftWidth={175}
                        rightWidth={175}
                        activeTab={activeTab === 'shop' ? 'left' : 'right'}
                        onTabChange={(tab) => setActiveTab(tab === 'left' ? 'shop' : 'boosts')}
                    />
                </div>

                {/* Скроллпанель содержимого */}
                <div 
                    className="shop-scroll-panel"
                    style={{
                        position: 'absolute',
                        top: 152,
                        left: 0,
                        right: 0,
                        bottom: 80, // место под футер
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        paddingTop: 24,
                        paddingBottom: 0, // убираем нижнюю заглушку
                    } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
                >
                    {activeTab === 'shop' ? (
                    <div style={{
                        width: 359,
                        background: 'transparent',
                        position: 'relative',
                        minHeight: '100%',
                        paddingBottom: 0,
                    }}>
							{/* Контейнер "Premium Currency - Stars" */}
							<ContentContainer
								title={t('footer_menu/shop/shop/stars_container_title')}
								width={358}
								height={262}
								top={0}
								headerFontSize={language === 'ru' ? 14 : 18}
							>
                                <ShopCard top={12} left={12} text={packs[0]?.app_stars_amount ? String(packs[0].app_stars_amount) : '—'} priceLabel={packs[0] ? `${packs[0].xtr_amount} TGS` : undefined} onBuyClick={() => { if (packs[0]) setConfirmPack(packs[0]); }} />
                                <ShopCard top={12} left={125.5} text={packs[1]?.app_stars_amount ? String(packs[1].app_stars_amount) : '—'} priceLabel={packs[1] ? `${packs[1].xtr_amount} TGS` : undefined} onBuyClick={() => { if (packs[1]) setConfirmPack(packs[1]); }} />
                                <ShopCard top={12} right={12} text={packs[2]?.app_stars_amount ? String(packs[2].app_stars_amount) : '—'} priceLabel={packs[2] ? `${packs[2].xtr_amount} TGS` : undefined} onBuyClick={() => { if (packs[2]) setConfirmPack(packs[2]); }} />
							</ContentContainer>

							{/* Контейнер "In Game - Currencies" */}
							<ContentContainer
								title={t('footer_menu/shop/shop/game_currencies_title')}
								width={358}
								height={744}
								top={286}
							>
									{/* Текст "gold" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 12,
										left: 12,
										fontSize: 18,
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
									} as React.CSSProperties}>
										{t('footer_menu/shop/shop/gold_label')}
									</div>
									{/* Текст "gold" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 12,
										left: 12,
										fontSize: 18,
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
									} as React.CSSProperties}>
										{t('footer_menu/shop/shop/gold_label')}
									</div>
									
                                    <ShopCard top={42} left={12} text={goldItems[0] ? String(goldItems[0].amount) : '—'} currencyText="gold" priceLabel={goldItems[0] ? String(goldItems[0].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (goldItems[0]) setConfirmItem(goldItems[0]); }} />
                                    <ShopCard top={42} left={125.5} text={goldItems[1] ? String(goldItems[1].amount) : '—'} currencyText="gold" priceLabel={goldItems[1] ? String(goldItems[1].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (goldItems[1]) setConfirmItem(goldItems[1]); }} />
                                    <ShopCard top={42} right={12} text={goldItems[2] ? String(goldItems[2].amount) : '—'} currencyText="gold" priceLabel={goldItems[2] ? String(goldItems[2].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (goldItems[2]) setConfirmItem(goldItems[2]); }} />
									
									{/* Текст "Talent XP" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 238,
										left: 12,
										fontSize: 18,
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
									} as React.CSSProperties}>
										{t('footer_menu/shop/shop/talent_xp_label')}
									</div>
									{/* Текст "Talent XP" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 238,
										left: 12,
										fontSize: 18,
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
									} as React.CSSProperties}>
										{t('footer_menu/shop/shop/talent_xp_label')}
									</div>
									
                                    <ShopCard top={268} left={12} text={userTalentItems[0] ? String(userTalentItems[0].amount) : '—'} currencyText="points" priceLabel={userTalentItems[0] ? String(userTalentItems[0].star_cost) : undefined} priceIconSrc={starIcon} showTalentIcon={true} onBuyClick={() => { if (userTalentItems[0]) setConfirmItem(userTalentItems[0]); }} />
                                    <ShopCard top={268} left={125.5} text={userTalentItems[1] ? String(userTalentItems[1].amount) : '—'} currencyText="points" priceLabel={userTalentItems[1] ? String(userTalentItems[1].star_cost) : undefined} priceIconSrc={starIcon} showTalentIcon={true} onBuyClick={() => { if (userTalentItems[1]) setConfirmItem(userTalentItems[1]); }} />
                                    <ShopCard top={268} right={12} text={userTalentItems[2] ? String(userTalentItems[2].amount) : '—'} currencyText="points" priceLabel={userTalentItems[2] ? String(userTalentItems[2].star_cost) : undefined} priceIconSrc={starIcon} showTalentIcon={true} onBuyClick={() => { if (userTalentItems[2]) setConfirmItem(userTalentItems[2]); }} />
									
									{/* Текст "Faction Points" - контур */}
									<div style={{
										...MediumValueTextStroke(),
										position: 'absolute',
										top: 464,
										left: 12,
										fontSize: 18,
										color: 'transparent',
										WebkitTextStroke: `2px ${colors.black}`,
										textStroke: `2px ${colors.black}`,
									} as React.CSSProperties}>
										{t('footer_menu/shop/shop/faction_points_label')}
									</div>
									{/* Текст "Faction Points" - заливка */}
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: 464,
										left: 12,
										fontSize: 18,
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
									} as React.CSSProperties}>
										{t('footer_menu/shop/shop/faction_points_label')}
									</div>
									
									<ShopCard top={494} left={12} text={factionTalentItems[0] ? String(factionTalentItems[0].amount) : '—'} currencyText="points" priceLabel={factionTalentItems[0] ? String(factionTalentItems[0].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (factionTalentItems[0]) setConfirmItem(factionTalentItems[0]); }} />
                                    <ShopCard top={494} left={125.5} text={factionTalentItems[1] ? String(factionTalentItems[1].amount) : '—'} currencyText="points" priceLabel={factionTalentItems[1] ? String(factionTalentItems[1].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (factionTalentItems[1]) setConfirmItem(factionTalentItems[1]); }} />
                                    <ShopCard top={494} right={12} text={factionTalentItems[2] ? String(factionTalentItems[2].amount) : '—'} currencyText="points" priceLabel={factionTalentItems[2] ? String(factionTalentItems[2].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (factionTalentItems[2]) setConfirmItem(factionTalentItems[2]); }} />
							</ContentContainer>
                    </div>
                    ) : (
                        <>
                            {loadingBoosts && (
                                <div style={{ ...DonationThinText(), color: colors.white, padding: 16, textAlign: 'center' } as React.CSSProperties}>Loading…</div>
                            )}
                            {!loadingBoosts && boosts.length === 0 && (
                                <div style={{ ...DonationThinText(), color: colors.white, padding: 16, textAlign: 'center' } as React.CSSProperties}>Нет бустов</div>
                            )}
                            {!loadingBoosts && boosts.map((boost, index) => {
                                const icon = boost.attack_percentage != null
                                    ? attackIcon
                                    : boost.defense_percentage != null
                                        ? defenceIcon
                                        : boost.gold_percentage != null
                                            ? coinIcon
                                            : boost.faction_attack_percentage != null
                                                ? miniLightningIcon
                                                : chestIcon;
                                const subtitle = boost.attack_percentage != null
                                    ? `+${boost.attack_percentage}% ${t('footer_menu/shop/boosts/subtitle/attack')}`
                                    : boost.defense_percentage != null
                                        ? `+${boost.defense_percentage}% ${t('footer_menu/shop/boosts/subtitle/defence')}`
                                        : boost.gold_percentage != null
                                            ? `+${boost.gold_percentage}% ${t('footer_menu/shop/boosts/subtitle/gold')}`
                                            : boost.faction_attack_percentage != null
                                                ? `+${boost.faction_attack_percentage}% ${t('footer_menu/shop/boosts/subtitle/faction_attack')}`
                                                : t('footer_menu/shop/boosts/subtitle/random');
                                const titleKey =
                                    boost.attack_percentage != null
                                        ? 'footer_menu/shop/boosts/title/attack'
                                        : boost.defense_percentage != null
                                            ? 'footer_menu/shop/boosts/title/defence'
                                            : boost.gold_percentage != null
                                                ? 'footer_menu/shop/boosts/title/gold'
                                                : boost.faction_attack_percentage != null
                                                    ? 'footer_menu/shop/boosts/title/faction'
                                                    : 'footer_menu/shop/boosts/title/random';
                                const isLast = index === boosts.length - 1;
                                return (
                                    <div key={boost.id} style={{ position: 'relative', width: 358, height: 64, marginBottom: isLast ? 0 : 12, flexShrink: 0 }}>
                                        <MemberCardContainer top={0} width={358} height={64}>
                                            <img src={icon} alt="boost" style={{ position: 'absolute', top: 14, left: 12, width: 28, height: 28 }} />
                                            <div style={{
                                                ...DonationThinText(), position: 'absolute', top: 9, left: 52, fontSize: 17, color: colors.white, textShadow: `0px 1.5px 0px ${colors.black}`,
                                            } as React.CSSProperties}>
                                                {t(titleKey)}
                                            </div>
                                            <div style={{
                                                ...SmallCursiveSubTitle(), position: 'absolute', bottom: 8, left: 52, fontSize: language === 'ru' ? 14 : 16, color: colors.blue_cyan_grad_bright, WebkitTextStroke: `0.3px ${colors.black}`, letterSpacing: '0.3px',
                                            } as React.CSSProperties}>
                                                {subtitle}
                                            </div>
                                            <div onClick={() => setSelectedBoost(boost)} style={{
                                                position: 'absolute', top: 8, right: 12, width: 'auto', height: 44, background: colors.blue_shadow, boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, paddingLeft: 16, whiteSpace: 'nowrap', cursor: 'pointer'
                                            }}>
                                                <img src={starIcon} alt="star" style={{ position: 'absolute', top: '50%', left: -13, width: 26, height: 26, transform: 'translateY(-50%)' }} />
                                                <div style={{ ...DonationThinText(), fontSize: 15, textTransform: 'none' } as React.CSSProperties}>
                                                    {boost.cost}
                                                </div>
                                            </div>
                                            {/* Clickable overlay to open confirm on entire row */}
                                            <div onClick={() => setSelectedBoost(boost)} style={{ position: 'absolute', inset: 0, cursor: 'pointer', zIndex: 5, background: 'transparent' }} />
                                        </MemberCardContainer>
                                    </div>
                                );
                            })}
                        </>
                    )}
                </div>
            </div>
            {confirmPack && (
                <ConfirmBuyStars
                    title="confirm purchase"
                    descriptionLines={[
                        `You are about to buy ${confirmPack.app_stars_amount} Stars.`,
                        `Price: ${confirmPack.xtr_amount} XTR. Payment continues `,
						`in Telegram.`
                    ]}
                    onCancel={() => setConfirmPack(null)}
                    onConfirm={async () => {
                        try {
                            const { invoice_url } = await createInvoice(confirmPack.code);
                            if (window.Telegram?.WebApp && typeof window.Telegram.WebApp.openInvoice === 'function') {
                                window.Telegram.WebApp.openInvoice(invoice_url, () => {});
                            } else if (window.Telegram?.WebApp && typeof window.Telegram.WebApp.openLink === 'function') {
                                window.Telegram.WebApp.openLink(invoice_url);
                            } else {
                                window.open(invoice_url, '_blank');
                            }
                        } finally {
                            setConfirmPack(null);
                        }
                    }}
                />
            )}

            {confirmItem && (
                <ConfirmBuyStars
                    title="confirm purchase"
                    descriptionLines={[
                        confirmItem.title,
                        `Cost: ${confirmItem.star_cost} Stars`
                    ]}
                    onCancel={() => setConfirmItem(null)}
                    onConfirm={async () => {
                        const abort = new AbortController();
                        try {
                            await purchaseItem(confirmItem.code, abort.signal);
                            const p = await fetchUserProfile(abort.signal).catch(() => null);
                            if (p) setProfile(p);
                        } catch (e) {
                            console.error('Shop purchase failed', e);
                        } finally {
                            setConfirmItem(null);
                        }
                    }}
                />
            )}

            {selectedBoost && (
                <ConfirmPurchase 
                    title={selectedBoost.title}
                    iconSrc={(() => {
                        if (selectedBoost.attack_percentage != null) return attackIcon;
                        if (selectedBoost.defense_percentage != null) return defenceIcon;
                        if (selectedBoost.gold_percentage != null) return coinIcon;
                        if (selectedBoost.faction_attack_percentage != null) return miniLightningIcon;
                        return chestIcon;
                    })()}
                    description={(() => {
                        if (selectedBoost.attack_percentage != null) return `+${selectedBoost.attack_percentage}% ATTACK`;
                        if (selectedBoost.defense_percentage != null) return `+${selectedBoost.defense_percentage}% DEFENCE`;
                        if (selectedBoost.gold_percentage != null) return `+${selectedBoost.gold_percentage}% GOLD`;
                        if (selectedBoost.faction_attack_percentage != null) return `+${selectedBoost.faction_attack_percentage}% FACTION ATTACK`;
                        return '';
                    })()}
                    cost={selectedBoost.cost}
                    onCancel={() => setSelectedBoost(null)}
                    onConfirm={async () => {
                        const abort = new AbortController();
                        try {
                            await purchaseBoost(selectedBoost.id, abort.signal);
                            setNotify({ text: `${selectedBoost.title} ${t('notifications/boost/activated')}`, palette: 'green', visible: true });
                            const p = await fetchUserProfile(abort.signal).catch(() => null);
                            if (p) setProfile(p);
                        } catch (e: any) {
                            setNotify({ text: e?.message || t('notifications/boost/purchase_failed'), palette: 'red', visible: true });
                        } finally {
                            setSelectedBoost(null);
                        }
                    }}
                />
            )}

            <NotifyBanner 
                text={notify.text}
                palette={notify.palette}
                isVisible={notify.visible}
                offsetPx={35}
                settleOffsetPx={120}
                zIndex={1000}
                onClose={() => setNotify(prev => ({ ...prev, visible: false }))}
            />
        </>
    );
}
