import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { MemberCardContainer } from '../../../shared/widgets';
import { DonationThinText, SmallCursiveSubTitle } from '../../../core/text_styles';
import { fetchBoosts, fetchUserProfile, purchaseBoost, type Boost, type UserProfile } from '../../../api/game';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import ConfirmPurchase from './submodals/confirm_purchase';
import NotifyBanner from '../../../shared/widgets/active_elements/NotifyBanner';
import attackIcon from '../../../assets/common/attack.png?url';
import defenceIcon from '../../../assets/common/defend.png?url';
import coinIcon from '../../../assets/common/coin.png?url';
import miniLightningIcon from '../../../assets/chests/minilightning.svg?url';
import chestIcon from '../../../assets/main_menu/chest_icon.png?url';
import starIcon from '../../../assets/common/star.png?url';
import background from '../../../assets/main_menu/menu_background.png';
import { tokenManager } from '../../../mock/tokens';
import { useTranslation } from '../../../localization';

interface BoostsModalProps {
	onClose: () => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
}

export default function BoostsModal({ onClose, activeMenuItem, onNavigate }: BoostsModalProps): ReactElement {
	void activeMenuItem;
	void onNavigate;
	const { t, language } = useTranslation();
	const [boosts, setBoosts] = React.useState<Boost[]>([]);
	const [loading, setLoading] = React.useState<boolean>(true);
    const [profile, setProfile] = React.useState<UserProfile | null>(null);
    const [selectedBoost, setSelectedBoost] = React.useState<Boost | null>(null);
    const [notify, setNotify] = React.useState<{ text: string; palette: 'green' | 'red'; visible: boolean }>({ text: '', palette: 'green', visible: false });

	// Позволяем закрывать модалку по ESC, чтобы использовать onClose
	React.useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [onClose]);

	React.useEffect(() => {
		const abort = new AbortController();
		setLoading(true);
		fetchBoosts(abort.signal)
			.then(setBoosts)
			.catch(() => setBoosts([]))
			.finally(() => setLoading(false));
		fetchUserProfile(abort.signal)
			.then(setProfile)
			.catch(() => setProfile(null));
		return () => abort.abort();
	}, []);

	// Listen for token changes and reload profile
	React.useEffect(() => {
		const unsubscribe = tokenManager.onTokenChange(() => {
			// console.log('🔄 [BoostsModal] Token changed, reloading profile...');
			const abort = new AbortController();
			
			fetchUserProfile(abort.signal)
				.then(profile => {
					setProfile(profile);
					// console.log(`✅ [BoostsModal] Profile updated: ${profile.first_name}`);
				})
				.catch(error => {
					if (abort.signal.aborted) return;
					console.error('❌ [BoostsModal] Failed to reload profile:', error);
				});
			
			// Also reload boosts
			setLoading(true);
			fetchBoosts(abort.signal)
				.then(setBoosts)
				.catch(() => setBoosts([]))
				.finally(() => setLoading(false));
			
			return () => abort.abort();
		});

		return unsubscribe;
	}, []);
	
	return (
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		zIndex: 39,
	}}>
		{/* Фоновая подложка с гексагонами только под header */}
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

		{/* User Profile Header фиксирован сверху */}
		<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			right: 0,
			zIndex: 61,
			overflow: 'visible',
		}}>
			<UserProfileHeader 
				username={profile?.first_name || 'Player'}
				level={profile?.level ?? 0}
				avatarUrl={profile?.photo_url}
				currencies={[
					{ icon: currencyIcons.icon1, amount: profile?.attack ?? 0, type: 'gold' },
					{ icon: currencyIcons.icon2, amount: profile?.defense ?? 0, type: 'xp' },
					{ icon: currencyIcons.icon3, amount: profile?.gold_balance ?? 0, type: 'other' },
				]}
			/>
		</div>

		{/* Main content container с закругленными углами */}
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
			<SubmenuHeader title="BOOSTS" />

			{/* Scrollable Content */}
			<div 
				className="boosts-scroll-panel"
				style={{
					position: 'absolute',
					top: 64,
					left: 0,
					right: 0,
					bottom: 0,
					overflowY: 'scroll',
					overflowX: 'hidden',
					scrollbarWidth: 'none',
					msOverflowStyle: 'none',
					WebkitOverflowScrolling: 'touch',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					paddingTop: 24,
					paddingBottom: 300,
				} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string; WebkitOverflowScrolling?: string }}
			>
				{/* Динамические карточки с сервера */}
				{loading && (
					<div style={{ ...DonationThinText(), color: colors.white, padding: 16, textAlign: 'center' } as React.CSSProperties}>Loading…</div>
				)}
				{!loading && boosts.length === 0 && (
					<div style={{ ...DonationThinText(), color: colors.white, padding: 16, textAlign: 'center' } as React.CSSProperties}>Нет бустов</div>
				)}
			{!loading && boosts.map((boost) => {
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
					? `+${boost.attack_percentage}% ATTACK`
					: boost.defense_percentage != null
						? `+${boost.defense_percentage}% DEFENCE`
						: boost.gold_percentage != null
							? `+${boost.gold_percentage}% GOLD`
							: boost.faction_attack_percentage != null
								? `+${boost.faction_attack_percentage}% FACTION ATTACK`
								: 'BOOST';
                return (
					<div key={boost.id} style={{ position: 'relative', width: 358, height: 64, marginBottom: 12, flexShrink: 0 }}>
                    <MemberCardContainer top={0} width={358} height={64}>
						<img src={icon} alt="boost" style={{ position: 'absolute', top: 14, left: 12, width: 28, height: 28, transform: boost.attack_percentage != null ? 'scaleX(-1)' : 'none' }} />
				<div style={{
							...DonationThinText(), position: 'absolute', top: 9, left: 52, fontSize: 15, color: colors.white, textShadow: `0px 1.5px 0px ${colors.black}`,
					} as React.CSSProperties}>
							{boost.title}
				</div>
				<div style={{
							...SmallCursiveSubTitle(), position: 'absolute', bottom: 10, left: 52, fontSize: language === 'ru' ? 14 : 16, color: colors.blue_cyan_grad_bright, WebkitTextStroke: `0.3px ${colors.black}`, letterSpacing: '0.3px',
				} as React.CSSProperties}>
							{subtitle}
				</div>
                        <div onClick={() => setSelectedBoost(boost)} style={{
                            position: 'absolute', top: 8, right: 12, width: 'auto', height: 44, background: colors.blue_shadow, boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, paddingLeft: 16, whiteSpace: 'nowrap', cursor: 'pointer'
                        }}>
							<img src={starIcon} alt="star" style={{ position: 'absolute', top: '50%', left: -13, width: 26, height: 26, transform: 'translateY(-50%)' }} />
							<div style={{ ...DonationThinText(), fontSize: 13, textTransform: 'none' } as React.CSSProperties}>
								{boost.cost}
					</div>
				</div>
                        {/* Clickable overlay to open confirm on entire row */}
                        <div onClick={() => setSelectedBoost(boost)} style={{ position: 'absolute', inset: 0, cursor: 'pointer', zIndex: 5, background: 'transparent' }} />
			</MemberCardContainer>
					</div>
				);
			})}
			</div>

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
		</div>

		{/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}

		{/* CSS для скрытия scrollbar */}
		<style>{`
			.boosts-scroll-panel::-webkit-scrollbar {
				display: none;
			}
		`}</style>
	</div>
	);
}

