import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import background from '../../../assets/main_menu/menu_background.png';
import { fetchUserProfile, type UserProfile } from '../../../api/game';
import { tokenManager } from '../../../mock/tokens';
import ConfirmBuyStars from './ConfirmBuyStars';
import { fetchPacks, createInvoice, type Pack } from '../../../api/stars';

// ShopModal не принимает пропсов (мобильный сценарий, без Esc-закрытия)

interface ShopCardProps {
	top: number;
	left?: number;
	right?: number;
	text?: string;
	currencyText?: string;
	onBuyClick?: () => void;
}

function ShopCard({ top, left, right, text, currencyText = 'stars', onBuyClick }: ShopCardProps): ReactElement {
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
			
			{/* Текст "1.0 TON" - контур */}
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
			} as React.CSSProperties}>
				1.0 TON
			</div>
			{/* Текст "1.0 TON" - заливка */}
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
			} as React.CSSProperties}>
				1.0 TON
			</div>
			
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

    React.useEffect(() => {
        const abort = new AbortController();
        fetchUserProfile(abort.signal)
            .then(setProfile)
            .catch(() => setProfile(null));
        fetchPacks(abort.signal)
            .then(setPacks)
            .catch(() => setPacks([]));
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
            return () => abort.abort();
        });
        return unsubscribe;
    }, []);

    // Esc не обрабатываем — Telegram WebApp мобильный сценарий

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
                                    <ShopCard top={12} left={12} text="100" onBuyClick={() => {
                                        const pack = packs.find(p => p.app_stars_amount === 100) || packs[0];
                                        if (pack) setConfirmPack(pack);
                                    }} />
                                    <ShopCard top={12} left={125.5} text="500" onBuyClick={() => {
                                        const pack = packs.find(p => p.app_stars_amount === 500) || packs.find(p => p.app_stars_amount && p.app_stars_amount > 100);
                                        if (pack) setConfirmPack(pack);
                                    }} />
                                    <ShopCard top={12} right={12} text="1000" onBuyClick={() => {
                                        const pack = packs.find(p => p.app_stars_amount === 1000) || packs[packs.length - 1];
                                        if (pack) setConfirmPack(pack);
                                    }} />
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
									
									<ShopCard top={42} left={12} text="100" currencyText="gold" />
									<ShopCard top={42} left={125.5} text="500" currencyText="gold" />
									<ShopCard top={42} right={12} text="1000" currencyText="gold" />
									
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
									
									<ShopCard top={268} left={12} text="100" currencyText="points" />
									<ShopCard top={268} left={125.5} text="500" currencyText="points" />
									<ShopCard top={268} right={12} text="1000" currencyText="points" />
									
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
									
									<ShopCard top={494} left={12} text="100" currencyText="points" />
									<ShopCard top={494} left={125.5} text="500" currencyText="points" />
									<ShopCard top={494} right={12} text="1000" currencyText="points" />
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
        </>
    );
}

