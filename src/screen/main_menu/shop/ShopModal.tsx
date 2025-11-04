import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';
import starIcon from '../../../assets/main_menu/star.svg?url';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import background from '../../../assets/main_menu/menu_background.png';
import { fetchUserProfile, type UserProfile } from '../../../api/game';
import { tokenManager } from '../../../mock/tokens';
import ConfirmBuyStars from './ConfirmBuyStars';
import { fetchPacks, createInvoice, type Pack } from '../../../api/stars';
import { fetchCatalog, purchaseItem, type ShopItem } from '../../../api/shop';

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
}

function ShopCard({ top, left, right, text, currencyText = 'stars', onBuyClick, priceLabel, priceIconSrc }: ShopCardProps): ReactElement {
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
			
			{/* Текст валюты - контур */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				position: 'absolute',
				top: 84,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 14,
				color: 'transparent',
				WebkitTextStroke: `3px ${colors.blue_font}`,
				textStroke: `3px ${colors.blue_font}`,
			} as React.CSSProperties}>
				{currencyText}
			</div>
			{/* Текст валюты - заливка */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				position: 'absolute',
				top: 84,
				left: '50%',
				transform: 'translateX(-50%)',
				fontSize: 14,
				color: colors.blue_font_outline,
				WebkitTextStroke: '0 transparent',
				textStroke: '0 transparent',
			} as React.CSSProperties}>
				{currencyText}
			</div>
			
			{/* Стоимость */}
			{priceLabel && (
				<>
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						position: 'absolute',
						top: 108,
						left: '50%',
						transform: 'translateX(-50%)',
						fontSize: 14,
						color: 'transparent',
						WebkitTextStroke: `2px ${colors.black}`,
						textStroke: `2px ${colors.black}`,
						whiteSpace: 'nowrap',
						display: 'flex',
						alignItems: 'center',
						gap: 6,
					} as React.CSSProperties}>
						{priceLabel}
						{priceIconSrc && (<img src={priceIconSrc} alt="price" style={{ width: 16, height: 16, transform: 'translateY(-1px)' }} />)}
					</div>
					<div style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						position: 'absolute',
						top: 108,
						left: '50%',
						transform: 'translateX(-50%)',
						fontSize: 14,
						color: colors.white,
						WebkitTextStroke: '0 transparent',
						textStroke: '0 transparent',
						whiteSpace: 'nowrap',
						display: 'flex',
						alignItems: 'center',
						gap: 6,
					} as React.CSSProperties}>
						{priceLabel}
						{priceIconSrc && (<img src={priceIconSrc} alt="price" style={{ width: 16, height: 16, transform: 'translateY(-1px)' }} />)}
					</div>
				</>
			)}
			
			<Button
				text="buy"
				width={91}
				height={36}
				left={8}
				top={132}
				palette="green"
				onClick={onBuyClick || (() => {})}
			/>
		</div>
	);
}

export default function ShopModal(): ReactElement {
    const [profile, setProfile] = React.useState<UserProfile | null>(null);
    const [packs, setPacks] = React.useState<Pack[]>([]);
    const [confirmPack, setConfirmPack] = React.useState<Pack | null>(null);
    const [catalog, setCatalog] = React.useState<ShopItem[]>([]);
    const [confirmItem, setConfirmItem] = React.useState<ShopItem | null>(null);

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
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 61 }}>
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
                <SubmenuHeader title="SHOP" />

                {/* Скроллпанель содержимого */}
                <div 
                    className="shop-scroll-panel"
                    style={{
                        position: 'absolute',
                        top: 64,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        scrollbarWidth: 'none',
                        msOverflowStyle: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        paddingTop: 24,
                        paddingBottom: 100,
                    } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
                >
                    <div style={{
                        width: 359,
                        background: 'transparent',
                        position: 'relative',
                        minHeight: 'calc(100% - 24px)',
                        paddingBottom: 24,
                    }}>
							{/* Контейнер "Premium Currency - Stars" */}
							<div style={{
								position: 'absolute',
								top: 0,
								width: 358,
								height: 262,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "Premium Currency - Stars" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Premium Currency - Stars
								</div>
								{/* Текст "Premium Currency - Stars" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Premium Currency - Stars
								</div>
								
								{/* Прямоугольник с градиентом */}
                                <div 
									className="referal-referrals-scroll-panel"
									style={{
										position: 'absolute',
										bottom: 0,
										left: 0,
										width: 358,
										height: 208,
										background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
										padding: '8px',
									}}
								>
                                    <ShopCard top={12} left={12} text={packs[0]?.app_stars_amount ? String(packs[0].app_stars_amount) : '—'} priceLabel={packs[0] ? `${packs[0].xtr_amount} TGS` : undefined} onBuyClick={() => { if (packs[0]) setConfirmPack(packs[0]); }} />
                                    <ShopCard top={12} left={125.5} text={packs[1]?.app_stars_amount ? String(packs[1].app_stars_amount) : '—'} priceLabel={packs[1] ? `${packs[1].xtr_amount} TGS` : undefined} onBuyClick={() => { if (packs[1]) setConfirmPack(packs[1]); }} />
                                    <ShopCard top={12} right={12} text={packs[2]?.app_stars_amount ? String(packs[2].app_stars_amount) : '—'} priceLabel={packs[2] ? `${packs[2].xtr_amount} TGS` : undefined} onBuyClick={() => { if (packs[2]) setConfirmPack(packs[2]); }} />
								</div>
							</div>

							{/* Контейнер "In Game - Currencies" */}
							<div style={{
								position: 'absolute',
								top: 286,
								width: 358,
								height: 744,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "In Game - Currencies" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									In Game - Currencies
								</div>
								{/* Текст "In Game - Currencies" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									In Game - Currencies
								</div>
								{/* Прямоугольник с градиентом */}
								<div 
									className="referal-referrals-scroll-panel"
									style={{
										position: 'absolute',
										bottom: 0,
										left: 0,
										width: 358,
										height: 690,
										background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
										padding: '8px',
									}}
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
										gold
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
										gold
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
										Talent XP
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
										Talent XP
									</div>
									
                                    <ShopCard top={268} left={12} text={userTalentItems[0] ? String(userTalentItems[0].amount) : '—'} currencyText="points" priceLabel={userTalentItems[0] ? String(userTalentItems[0].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (userTalentItems[0]) setConfirmItem(userTalentItems[0]); }} />
                                    <ShopCard top={268} left={125.5} text={userTalentItems[1] ? String(userTalentItems[1].amount) : '—'} currencyText="points" priceLabel={userTalentItems[1] ? String(userTalentItems[1].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (userTalentItems[1]) setConfirmItem(userTalentItems[1]); }} />
                                    <ShopCard top={268} right={12} text={userTalentItems[2] ? String(userTalentItems[2].amount) : '—'} currencyText="points" priceLabel={userTalentItems[2] ? String(userTalentItems[2].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (userTalentItems[2]) setConfirmItem(userTalentItems[2]); }} />
									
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
										Faction Points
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
										Faction Points
									</div>
									
                                    <ShopCard top={494} left={12} text={factionTalentItems[0] ? String(factionTalentItems[0].amount) : '—'} currencyText="points" priceLabel={factionTalentItems[0] ? String(factionTalentItems[0].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (factionTalentItems[0]) setConfirmItem(factionTalentItems[0]); }} />
                                    <ShopCard top={494} left={125.5} text={factionTalentItems[1] ? String(factionTalentItems[1].amount) : '—'} currencyText="points" priceLabel={factionTalentItems[1] ? String(factionTalentItems[1].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (factionTalentItems[1]) setConfirmItem(factionTalentItems[1]); }} />
                                    <ShopCard top={494} right={12} text={factionTalentItems[2] ? String(factionTalentItems[2].amount) : '—'} currencyText="points" priceLabel={factionTalentItems[2] ? String(factionTalentItems[2].star_cost) : undefined} priceIconSrc={starIcon} onBuyClick={() => { if (factionTalentItems[2]) setConfirmItem(factionTalentItems[2]); }} />
								</div>
							</div>

							{/* Контейнер "Battle Boosters" */}
							<div style={{
								position: 'absolute',
								top: 1054,
								width: 358,
								height: 118,
								background: colors.blue_light_bright_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 12,
								overflow: 'hidden',
							}}>
								{/* Текст "Battle Boosters" - контур */}
								<div style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Battle Boosters
								</div>
								{/* Текст "Battle Boosters" - заливка */}
								<div style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 10,
									left: 16,
									fontSize: 18,
								} as React.CSSProperties}>
									Battle Boosters
								</div>
								{/* Прямоугольник с градиентом */}
								<div 
									className="referal-referrals-scroll-panel"
									style={{
										position: 'absolute',
										bottom: 0,
										left: 0,
										width: 358,
										height: 64,
										background: `linear-gradient(to bottom, ${colors.blue_shadow}, ${colors.blue_grad_medium})`,
										padding: '8px',
									}}
								>
									<Button
										text="buy boosts"
										width={334}
										height={36}
										left={12}
										top={14}
										palette="green"
										onClick={() => {}}
									/>
								</div>
							</div>
                    </div>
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
        </>
    );
}

