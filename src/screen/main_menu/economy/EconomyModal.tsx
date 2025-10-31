import type { ReactElement } from 'react';
import React, { useEffect, useState } from 'react';
import { colors } from '../../../core/app_colors';
// NavItemKey и onNavigate не требуются типобезопасно в этой модалке
import SubmenuHeader from '../widgets/SubmenuHeader';
import { Button } from '../../../shared/widgets';
import ProgressBar from '../../../shared/widgets/progress/ProgressBar';
import WithdrawStarsModal from './WithdrawStarsModal';
import { ButtonMaskOverlay, NotifyBanner } from '../../../shared/widgets';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg?url';
import starIcon from '../../../assets/main_menu/star.svg?url';
import bookIcon from '../../../assets/chests/book.svg?url';
import gerbIcon from '../../../assets/main_menu/faction_screen/gerb.png';
import arrowIcon from '../../../assets/tile-info/arrow.svg?url';
import basicChestIcon from '../../../assets/chests/basic_chest.png?url';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';
import { fetchUserProfile, fetchUserBoosts, type UserProfile } from '../../../api/game';

interface EconomyModalProps {
    onClose: () => void;
    activeMenuItem?: string;
    onNavigate?: (item: any) => void;
}

export default function EconomyModal({ onClose }: EconomyModalProps): ReactElement {
    const [showWithdraw, setShowWithdraw] = useState(false);
    const [showWithdrawOverlay, setShowWithdrawOverlay] = useState(false);
    const [notifyVisible, setNotifyVisible] = useState(false);
    const [notifyPalette, setNotifyPalette] = useState<'green' | 'red'>('green');
    const [notifyText, setNotifyText] = useState('');
    
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [purchasedBoostsCount, setPurchasedBoostsCount] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        
        const loadData = async () => {
            try {
                // Загрузка профиля
                const userProfile = await fetchUserProfile(controller.signal);
                setProfile(userProfile);
                console.log('📊 Economy: Profile loaded', userProfile);
                
                // Загрузка бустов
                const userBoosts = await fetchUserBoosts(controller.signal);
                const purchased = userBoosts.filter(boost => boost.status === 'PURCHASED').length;
                setPurchasedBoostsCount(purchased);
                console.log(`⚡ Economy: User boosts loaded, PURCHASED: ${purchased}`);
                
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
			<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			width: '100%',
			height: '100%',
			zIndex: 39,
		}} onClick={onClose}>
			<div style={{
				position: 'fixed',
				bottom: 0,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 390,
				maxWidth: '100vw',
				height: 'calc(100vh - 0px)',
				background: colors.blue_dark_container,
				display: 'flex',
				flexDirection: 'column',
				zIndex: 40,
				overflow: 'hidden',
			}} onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <SubmenuHeader 
                    title="Economy" 
                />
                {/* Блок баннеров - на 22px ниже верха контейнера (42-20=22) */}
                <div style={{ position: 'absolute', top: 20, left: 0, right: 0, zIndex: 100 }}>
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
						top: 88,
						left: 0,
						right: 0,
						bottom: 27,
						overflowY: 'auto',
						overflowX: 'hidden',
						scrollbarWidth: 'none', // Firefox
						msOverflowStyle: 'none', // IE and Edge
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						paddingBottom: 24,
					} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
				>
					{/* Currency Balance */}
					<div style={{
						position: 'relative',
						width: 358,
						height: 420,
						background: colors.blue_light_bright_container,
						border: `1px solid ${colors.black}`,
						borderRadius: 12,
						overflow: 'hidden',
						marginTop: 24,
						marginBottom: 24,
					}}>
						{/* Текст "Currency balance" - контур */}
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 8,
							left: 16,
							fontSize: 18,
						} as React.CSSProperties}>
							Currency balance
						</div>
						{/* Текст "Currency balance" - заливка */}
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 8,
							left: 16,
							fontSize: 18,
						} as React.CSSProperties}>
							Currency balance
						</div>

                        {/* Прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 84,
							left: 8,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
						}}>
                            {/* 5-я карточка: arrow.svg 23x26 (top:18, left:12) */}
                            <img 
                                src={arrowIcon}
                                alt="arrow"
                                style={{
                                    position: 'absolute',
                                    top: 18,
                                    left: 12,
                                    width: 23,
                                    height: 26,
                                    pointerEvents: 'none'
                                }}
                            />
                            {/* Тексты для 5-й карточки */}
                            <div style={{
                                ...SmallTextStroke(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                            } as React.CSSProperties}>Boosts</div>
                            <div style={{
                                ...SmallTextFill(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.blue_font}`
                            } as React.CSSProperties}>Boosts</div>
                            <div style={{
                                ...MediumValueTextStroke(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>{purchasedBoostsCount}</div>
                            <div style={{
                                ...MediumValueTextFill(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>{purchasedBoostsCount}</div>
						</div>

						{/* Второй прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 84,
							left: 183,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
						}}>
                            {/* 6-я карточка: basic_chest.png 28x28 (top:17, left:12) */}
                            <img
                                src={basicChestIcon}
                                alt="chest"
                                style={{
                                    position: 'absolute',
                                    top: 17,
                                    left: 12,
                                    width: 28,
                                    height: 28,
                                    pointerEvents: 'none'
                                }}
                            />
                            {/* Тексты для 6-й карточки */}
                            <div style={{
                                ...SmallTextStroke(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                            } as React.CSSProperties}>Lootboxes</div>
                            <div style={{
                                ...SmallTextFill(),
                                position: 'absolute',
                                top: 6,
                                left: 46,
                                fontSize: 12,
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.blue_font}`
                            } as React.CSSProperties}>Lootboxes</div>
                            <div style={{
                                ...MediumValueTextStroke(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>5</div>
                            <div style={{
                                ...MediumValueTextFill(),
                                position: 'absolute',
                                top: 24,
                                left: 46,
                                fontSize: 18,
                            } as React.CSSProperties}>5</div>
						</div>

						{/* Третий прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 158,
							left: 8,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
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

						{/* Четвертый прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 158,
							left: 183,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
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

						{/* Пятый прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 232,
							left: 8,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
						}}>
                            {/* 1-я карточка: coin 26x26 (top:18, left:12) */}
                            <img
                                src={coinIcon}
                                alt="coin"
                                style={{
                                    position: 'absolute',
                                    top: 18,
                                    left: 12,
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

						{/* Шестой прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 232,
							left: 183,
							width: 167,
							height: 66,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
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

						{/* Седьмой прямоугольник на контейнере */}
						<div style={{
							position: 'absolute',
							bottom: 8,
							left: 8,
							width: 342,
							height: 68,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							overflow: 'hidden',
							zIndex: 10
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

						{/* Внутренний прямоугольник */}
						<div style={{
							position: 'absolute',
							bottom: 0,
							left: 0,
							width: 358,
							height: 306,
							background: colors.blue_shadow,
						}} />
					</div>

					{/* Withdraw Stars */}
					<div style={{
						position: 'relative',
						width: 358,
						height: 350,
						background: colors.blue_container,
						border: `1px solid ${colors.black}`,
						borderRadius: 8,
						boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
						overflow: 'hidden',
						marginBottom: 24,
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
						
						{/* Текст "Holding Period Rules" - контур */}
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 132,
							left: 12,
							fontSize: 18,
						} as React.CSSProperties}>
							Holding Period Rules
						</div>
						{/* Текст "Holding Period Rules" - заливка */}
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 132,
							left: 12,
							fontSize: 18,
						} as React.CSSProperties}>
							Holding Period Rules
						</div>
						
						{/* Горизонтальная линия */}
						<div style={{
							position: 'absolute',
							top: 114,
							left: 12,
							width: 112,
							height: 1,
							background: colors.blue_light_bright_container
						}} />
						
						{/* Контейнер для текста правил */}
						<div style={{
							position: 'absolute',
							bottom: 20,
							left: 12,
							width: 334,
							height: 96,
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
		</div>
		</>
	);
}
