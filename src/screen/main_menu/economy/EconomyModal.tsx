import type { ReactElement } from 'react';
import React, { useEffect, useState } from 'react';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { Button, UserProfileHeader, currencyIcons } from '../../../shared/widgets';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import ProgressBar from '../../../shared/widgets/progress/ProgressBar';
import WithdrawStarsModal from './WithdrawStarsModal';
import { ButtonMaskOverlay, NotifyBanner } from '../../../shared/widgets';
import background from '../../../assets/main_menu/menu_background.png';
import coinIcon from '../../../assets/common/coin.png?url';
import starIcon from '../../../assets/common/star.png?url';
import bookIcon from '../../../assets/chests/book.svg?url';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';
import { fetchUserProfile, type UserProfile } from '../../../api/game';
import { ContentContainer } from '../../../shared/widgets/containers';

interface EconomyModalProps {
    onClose?: () => void;
    userProfile?: UserProfile;
    activeMenuItem?: NavItemKey;
    onNavigate?: (item: NavItemKey) => void;
}

export default function EconomyModal({ userProfile: _userProfile, activeMenuItem = 'SHOP', onNavigate }: EconomyModalProps): ReactElement {
    void activeMenuItem;
    void onNavigate;
    const [showWithdraw, setShowWithdraw] = useState(false);
    const [showWithdrawOverlay, setShowWithdrawOverlay] = useState(false);
    const [notifyVisible, setNotifyVisible] = useState(false);
    const [notifyPalette, setNotifyPalette] = useState<'green' | 'red'>('green');
    const [notifyText, setNotifyText] = useState('');
    
    
    const [profile, setProfile] = useState<UserProfile | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        
        const loadData = async () => {
            try {
                // Загрузка профиля
                const userProfile = await fetchUserProfile(controller.signal);
                setProfile(userProfile);
                console.log('📊 Economy: Profile loaded', userProfile);
                
            } catch (error) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    console.error('❌ Economy: Failed to load data', error);
                }
            }
        };
        
        loadData();
        
        return () => {
            controller.abort();
        };
    }, []);

    const starsBalance = profile?.stars ?? 0;
	return (
		<>
			<style>{`
				.economy-scroll-panel::-webkit-scrollbar {
					display: none;
				}
			`}</style>

			{/* Background */}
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
					username={profile?.username || profile?.first_name || 'Player'}
					level={profile?.level ?? 0}
					avatarUrl={profile?.photo_url}
					currencies={[
						{ icon: currencyIcons.icon1, amount: profile?.attack ?? 0, type: 'other' },
						{ icon: currencyIcons.icon2, amount: profile?.defense ?? 0, type: 'other' },
						{ icon: currencyIcons.icon3, amount: profile?.gold_balance ?? 0, type: 'gold' },
					]}
				/>
			</div>

			{/* Main content container with header */}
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
				<SubmenuHeader title="ECONOMY" />

				{/* Блок баннеров */}
				<div style={{ position: 'absolute', top: 86, left: 0, right: 0, zIndex: 100 }}>
					<NotifyBanner 
						text={notifyText}
						palette={notifyPalette}
						isVisible={notifyVisible}
						onClose={() => setNotifyVisible(false)}
						zIndex={100}
					/>
				</div>
				
			{/* Scrollable Content */}
			<div 
				className="economy-scroll-panel"
				style={{
					position: 'absolute',
					top: 64,
					left: 0,
					right: 0,
					bottom: 76, // скроллпанель до верхней границы футера
					overflowY: 'auto',
					overflowX: 'hidden',
					scrollbarWidth: 'none',
					msOverflowStyle: 'none',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					paddingBottom: 0,
				} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
			>
				{/* Currency Balance */}
				<ContentContainer
					title="Currency balance"
					width={358}
					height={270}
					variant="type1"
					position="relative"
					marginTop={24}
					marginBottom={24}
					flexShrink={0}
				>
					{/* Пятый прямоугольник на контейнере - 1-я карточка (Gold) */}
				<div style={{
						position: 'absolute',
						top: 52,
						left: 8,
						width: 167,
						height: 66,
						background: colors.blue_container,
					border: `1px solid ${colors.black}`,
						borderRadius: 8,
						boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
					overflow: 'hidden',
						zIndex: 25
					}}>
						{/* 1-я карточка: coin 26x26 (top:18, left:12) */}
						<img
							src={coinIcon}
							alt="coin"
							style={{
								position: 'absolute',
								top: 18,
								left: 12,
								transform: 'scaleX(-1)',
								width: 26,
								height: 26,
								pointerEvents: 'none'
							}}
						/>
						{/* Тексты для 1-й карточки */}
						<div style={{
							...SmallTextStroke(),
							position: 'absolute',
							top: 6,
							left: 46,
							fontSize: 12,
						} as React.CSSProperties}>Gold</div>
						<div style={{
							...SmallTextFill(),
							position: 'absolute',
							top: 6,
							left: 46,
							fontSize: 12,
							color: colors.blue_font_outline,
							textShadow: `0px 1px 0px ${colors.blue_font}`
						} as React.CSSProperties}>Gold</div>
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 24,
							left: 46,
							fontSize: 18,
						} as React.CSSProperties}>{profile?.gold_balance ?? 0}</div>
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 24,
							left: 46,
							fontSize: 18,
						} as React.CSSProperties}>{profile?.gold_balance ?? 0}</div>
					</div>

					{/* Шестой прямоугольник на контейнере - 2-я карточка (Stars) */}
						<div style={{
							position: 'absolute',
						top: 52,
						left: 183,
						width: 167,
						height: 66,
						background: colors.blue_container,
						border: `1px solid ${colors.black}`,
						borderRadius: 8,
						boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
						overflow: 'hidden',
						zIndex: 25
					}}>
						{/* 2-я карточка: star.svg 26x26 (top:18, left:12) */}
						<img
							src={starIcon}
							alt="star"
							style={{
								position: 'absolute',
								top: 18,
								left: 12,
								width: 26,
								height: 26,
								pointerEvents: 'none'
							}}
						/>
						{/* Тексты для 2-й карточки */}
						<div style={{
							...SmallTextStroke(),
							position: 'absolute',
							top: 6,
							left: 46,
							fontSize: 12,
						} as React.CSSProperties}>Stars</div>
						<div style={{
							...SmallTextFill(),
							position: 'absolute',
							top: 6,
							left: 46,
							fontSize: 12,
							color: colors.blue_font_outline,
							textShadow: `0px 1px 0px ${colors.blue_font}`
						} as React.CSSProperties}>Stars</div>
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 24,
							left: 46,
							fontSize: 18,
						} as React.CSSProperties}>{profile?.stars ?? 0}</div>
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 24,
							left: 46,
							fontSize: 18,
						} as React.CSSProperties}>{profile?.stars ?? 0}</div>
						</div>

					{/* Третий прямоугольник на контейнере - 3-я карточка (Talent Points) */}
						<div style={{
							position: 'absolute',
							top: 114,
							left: 8,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
						zIndex: 25
						}}>
                            {/* 3-я карточка: book.svg 28x28 (top:17, left:12) */}
                            <img
                                src={bookIcon}
                                alt="book"
                                style={{
                                    position: 'absolute',
                                    top: 17,
                                    left: 12,
                                    width: 28,
                                    height: 28,
                                    pointerEvents: 'none'
                                }}
                            />
                            {/* Тексты для 3-й карточки */}
                            <div style={{
                                ...SmallTextStroke(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                            } as React.CSSProperties}>Talent Points</div>
                            <div style={{
                                ...SmallTextFill(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.blue_font}`
                            } as React.CSSProperties}>Talent Points</div>
                            <div style={{
                                ...MediumValueTextStroke(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>{profile?.talent_points ?? 0}</div>
                            <div style={{
                                ...MediumValueTextFill(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>{profile?.talent_points ?? 0}</div>
						</div>

					{/* Четвертый прямоугольник на контейнере - 4-я карточка (Faction Points) */}
						<div style={{
							position: 'absolute',
							top: 114,
							left: 183,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
						zIndex: 25
						}}>
                            {/* 4-я карточка: gerb.png 23x28 (top:17, left:12) */}
                            <img
                                src={gerbIcon}
                                alt="gerb"
                                style={{
                                    position: 'absolute',
                                    top: 17,
                                    left: 12,
                                    width: 23,
                                    height: 28,
                                    pointerEvents: 'none'
                                }}
                            />
                            {/* Тексты для 4-й карточки */}
                            <div style={{
                                ...SmallTextStroke(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                            } as React.CSSProperties}>Faction Points</div>
                            <div style={{
                                ...SmallTextFill(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.blue_font}`
                            } as React.CSSProperties}>Faction Points</div>
                            <div style={{
                                ...MediumValueTextStroke(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>{profile?.faction_points ?? 0}</div>
                            <div style={{
                                ...MediumValueTextFill(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>{profile?.faction_points ?? 0}</div>
						</div>


					{/* Седьмой прямоугольник на контейнере - XP прогресс-бар */}
						<div style={{
							position: 'absolute',
							top: 188,
							left: 8,
							width: 342,
							height: 68,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
						zIndex: 25
						}}>
							{/* Текст "XP" - контур */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 6,
								left: 12,
								fontSize: 18,
							} as React.CSSProperties}>
								{profile?.experience ?? 0} XP
							</div>
							{/* Текст "XP" - заливка */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 6,
								left: 12,
								fontSize: 18,
							} as React.CSSProperties}>
								{profile?.experience ?? 0} XP
							</div>
							{/* Прогресс-бар 318x12 (top: 40, left: 12) */}
							<ProgressBar progress={Math.min(100, ((profile?.experience ?? 0) / 100) * 100)} top={40} left={11} length={320} height={14} zIndex={50} />
						</div>
				</ContentContainer>

				{/* Withdraw Stars */}
				<div style={{
					position: 'relative',
					width: 358,
					height: 280,
					background: colors.blue_container,
					border: `1px solid ${colors.black}`,
					borderRadius: 8,
					boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
					overflow: 'hidden',
					marginBottom: 24,
					flexShrink: 0,
				}}>
						{/* Текст "Withdraw stars" - контур */}
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 16,
							left: 12,
							fontSize: 18,
						} as React.CSSProperties}>
							Withdraw stars
						</div>
						{/* Текст "Withdraw stars" - заливка */}
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 16,
							left: 12,
							fontSize: 18,
						} as React.CSSProperties}>
							Withdraw stars
						</div>
						
						{/* Кнопка "Withdraw" */}
                        <Button
							text="Withdraw"
							width={334}
							height={44}
							top={54}
							left={12}
							palette="green"
                            onClick={() => setShowWithdraw(true)}
						/>
                        {/* Оверлей на кнопку Withdraw */}
                        <ButtonMaskOverlay
                            top={54}
                            left={12}
                            width={334}
                            height={44}
                            isVisible={showWithdrawOverlay}
                            zIndex={20}
                            onClick={() => {
                                setNotifyPalette('red');
                                setNotifyText('Withdrawal unavailable.\n\n21-day holding period has not yet passed.');
                                setNotifyVisible(true);
                            }}
                        />
						
						{/* Горизонтальная линия */}
						<div style={{
							position: 'absolute',
							top: 114,
							left: 12,
							width: 334,
							height: 1,
							background: colors.blue_light_bright_container
						}} />
						
						{/* Текст "Holding Period Rules" - контур */}
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 126,
							left: 12,
							fontSize: 18,
						} as React.CSSProperties}>
							Holding Period Rules
						</div>
						{/* Текст "Holding Period Rules" - заливка */}
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 126,
							left: 12,
							fontSize: 18,
						} as React.CSSProperties}>
							Holding Period Rules
						</div>
						
						{/* Контейнер для текста правил */}
						<div style={{
							position: 'absolute',
							top: 156,
							left: 12,
							width: 334,
							wordWrap: 'break-word',
							whiteSpace: 'normal',
							overflow: 'hidden'
						}}>
							{/* Текст правил - контур */}
							<div style={{
								...MediumValueTextStroke(),
								fontSize: 12,
								lineHeight: '1.4',
								color: 'transparent',
								WebkitTextStroke: `2px ${colors.black}`
							} as React.CSSProperties}>
								• Stars must be held for 21 days before withdrawal<br/>
								• Exchange rates may fluctuate during holding period<br/>
								• Minimum withdrawal: 50 Stars<br/>
								Processing time: 2-4 hours after completion
							</div>
							{/* Текст правил - заливка */}
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 0,
								left: 0,
								fontSize: 12,
								lineHeight: '1.4',
								WebkitTextStroke: '0 transparent',
								textShadow: 'none'
							} as React.CSSProperties}>
								• Stars must be held for 21 days before withdrawal<br/>
								• Exchange rates may fluctuate during holding period<br/>
								• Minimum withdrawal: 50 Stars<br/>
								Processing time: 2-4 hours after completion
                            </div>
                </div>
                    </div>
                
                </div>
                
                {showWithdraw && (
                    <WithdrawStarsModal 
                        onClose={() => setShowWithdraw(false)} 
                        starsBalance={starsBalance} 
                        onConfirm={() => {
                            setShowWithdraw(false);
                            setShowWithdrawOverlay(true);
                            setNotifyPalette('green');
                            setNotifyText('Withdrawal successful. Funds will arrive shortly.');
                            setNotifyVisible(true);
                            window.setTimeout(() => {
                                setNotifyVisible(false);
                            }, 3000);
                        }}
                    />
                )}
                
			</div>
			{/* Bottom Navigation теперь рендерится глобально через GlobalMainMenuFooter */}
		</>
	);
}
