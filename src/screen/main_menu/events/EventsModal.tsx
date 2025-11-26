import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { UserProfileHeader, currencyIcons } from '../../../shared/widgets';
import { ContentContainer } from '../../../shared/widgets/containers';
import Button from '../../../shared/widgets/active_elements/Button';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import type { UserProfile } from '../../../api/game';
import { fetchUserProfile } from '../../../api/game';
import background from '../../../assets/main_menu/menu_background.png';

interface EventsModalProps {
	onClose: () => void;
	activeMenuItem: NavItemKey;
	onNavigate: (item: NavItemKey) => void;
	userProfile?: UserProfile | null;
	onOpenSeasonalPrizeScreen?: () => void;
}

export default function EventsModal({ 
	onClose,
	userProfile: _userProfile,
	activeMenuItem: _activeMenuItem,
	onNavigate: _onNavigate,
	onOpenSeasonalPrizeScreen,
}: EventsModalProps): ReactElement {
	void _activeMenuItem;
	void _onNavigate;

	const [profile, setProfile] = useState<UserProfile | null>(null);

	useEffect(() => {
		const controller = new AbortController();
		
		const loadData = async () => {
			try {
				const userProfile = await fetchUserProfile(controller.signal);
				setProfile(userProfile);
			} catch (error) {
				if (error instanceof Error && error.name !== 'AbortError') {
					console.error('❌ Events: Failed to load data', error);
				}
			}
		};
		
		loadData();
		
		return () => {
			controller.abort();
		};
	}, []);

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
				overflow: 'visible',
			}}>
				<UserProfileHeader 
					username={profile?.first_name || 'Player'}
					level={profile?.level || 1}
					avatarUrl={profile?.photo_url}
					currencies={[
						{ icon: currencyIcons.icon1, amount: profile?.attack || 0, type: 'other' },
						{ icon: currencyIcons.icon2, amount: profile?.defense || 0, type: 'other' },
						{ icon: currencyIcons.icon3, amount: profile?.gold_balance || 0, type: 'gold' },
					]}
				/>
			</div>
			
			{/* Основной контент: режимы Events / Seasonal Prize */}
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
			}}>
				<SubmenuHeader title="Events" />

				{/* Scroll Panel 358x390 (видимая область), контент можно скроллить */}
				<div
					className="events-scroll-panel"
					style={{
						position: 'absolute',
						top: 64,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 358,
						height: 390,
						overflowY: 'auto',
						overflowX: 'hidden',
					} as React.CSSProperties}
				>
					<style>{`
						.events-scroll-panel::-webkit-scrollbar {
							display: none;
						}
					`}</style>

					<div
						style={{
							position: 'relative',
							width: 358,
							height: '100%',
						}}
					>
						{/* Верхний контейнер с правилами сезона */}
						<ContentContainer
							title="Rules of the season"
							width={358}
							height={262}
							top={8}
							innerRectWidth={358}
							innerRectHeight={218}
							innerRectLeft={0}
							innerRectShadows={<></>}
						>
							{/* Non-prime time */}
							<div
								style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 20,
									left: 12,
									right: 12,
									fontSize: 14,
									lineHeight: '18px',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									zIndex: 10,
								} as React.CSSProperties}
							>
								Non-prime time (Daily, except Mon/Wed/Fri 19:00–20:00 and Sat)
							</div>
							<div
								style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 20,
									left: 12,
									right: 12,
									fontSize: 14,
									lineHeight: '18px',
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: 'none',
									color: '#ffffff',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									zIndex: 11,
								} as React.CSSProperties}
							>
								Non-prime time (Daily, except Mon/Wed/Fri 19:00–20:00 and Sat)
							</div>

							{/* Faction can capture up to 10 cells per day. */}
							<div
								style={{
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									position: 'absolute',
									top: 56,
									left: 12,
									fontSize: 12,
									color: 'transparent',
									WebkitTextStroke: `1px ${colors.blue_font}`,
									textStroke: `1px ${colors.blue_font}`,
									zIndex: 11,
								} as React.CSSProperties}
							>
								Faction can capture up to 10 cells per day.
							</div>
							<div
								style={{
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									position: 'absolute',
									top: 56,
									left: 12,
									fontSize: 12,
									color: colors.blue_font_outline,
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: `0px 0.5px 0px ${colors.blue_font}`,
									zIndex: 12,
								} as React.CSSProperties}
							>
								Faction can capture up to 10 cells per day.
							</div>

							{/* Prime time (100) */}
							<div
								style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 100,
									left: 12,
									right: 12,
									fontSize: 14,
									lineHeight: '18px',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									zIndex: 10,
								} as React.CSSProperties}
							>
								Prime time (Mon/Wed/Fri 19:00–20:00)
							</div>
							<div
								style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 100,
									left: 12,
									right: 12,
									fontSize: 14,
									lineHeight: '18px',
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: 'none',
									color: '#ffffff',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									zIndex: 11,
								} as React.CSSProperties}
							>
								Prime time (Mon/Wed/Fri 19:00–20:00)
							</div>

							{/* Faction can capture up to 100 cells per hour */}
							<div
								style={{
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									position: 'absolute',
									top: 118,
									left: 12,
									fontSize: 12,
									color: 'transparent',
									WebkitTextStroke: `1px ${colors.blue_font}`,
									textStroke: `1px ${colors.blue_font}`,
									zIndex: 11,
								} as React.CSSProperties}
							>
								Faction can capture up to 100 cells per hour
							</div>
							<div
								style={{
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									position: 'absolute',
									top: 118,
									left: 12,
									fontSize: 12,
									color: colors.blue_font_outline,
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: `0px 0.5px 0px ${colors.blue_font}`,
									zIndex: 12,
								} as React.CSSProperties}
							>
								Faction can capture up to 100 cells per hour
							</div>

							{/* Prime time (162) */}
							<div
								style={{
									...MediumValueTextStroke(),
									position: 'absolute',
									top: 162,
									left: 12,
									right: 12,
									fontSize: 14,
									lineHeight: '18px',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									zIndex: 10,
								} as React.CSSProperties}
							>
								Prime time (Mon/Wed/Fri 19:00–20:00)
							</div>
							<div
								style={{
									...MediumValueTextFill(),
									position: 'absolute',
									top: 162,
									left: 12,
									right: 12,
									fontSize: 14,
									lineHeight: '18px',
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: 'none',
									color: '#ffffff',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									zIndex: 11,
								} as React.CSSProperties}
							>
								Prime time (Mon/Wed/Fri 19:00–20:00)
							</div>

							{/* Горизонтальные линии */}
							<div
								style={{
									position: 'absolute',
									bottom: 70,
									left: '50%',
									transform: 'translateX(-50%)',
									width: 334,
									height: 1,
									background: colors.blue_light_bright_container,
								}}
							/>
							<div
								style={{
									position: 'absolute',
									bottom: 132,
									left: '50%',
									transform: 'translateX(-50%)',
									width: 334,
									height: 1,
									background: colors.blue_light_bright_container,
								}}
							/>
						</ContentContainer>

						{/* Кнопка ниже верхнего контейнера */}
						<div
							style={{
								position: 'absolute',
								top: 294,
								left: 0,
								width: 358,
							}}
						>
							<Button
								text="Seasonal Prize"
								width={358}
								height={44}
								palette="darkblue"
								onClick={() => {
									onClose();
									if (onOpenSeasonalPrizeScreen) {
										onOpenSeasonalPrizeScreen();
									}
								}}
							/>
						</div>

						{/* Нижний контейнер Top Factions */}
						<ContentContainer
							title="Top Factions"
							width={358}
							height={392}
							top={362}
							innerRectWidth={358}
							innerRectHeight={348}
							innerRectLeft={0}
							innerRectShadows={<></>}
						>
							{/* TODO: заполнить контентом при необходимости */}
							<></>
						</ContentContainer>
					</div>
				</div>
			</div>
		</>
	);
}

