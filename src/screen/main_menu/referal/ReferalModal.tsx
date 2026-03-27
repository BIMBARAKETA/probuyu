import type { ReactElement } from 'react';
import React, { useState } from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill, DonationThinText, DonationThinTextStroke, DonationThinTextFill, BoldTitle } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';
import copyIcon from '../../../assets/main_menu/copyicon.svg?url';
import starIcon from '../../../assets/common/star.png?url';
import ProgressBar from '../../../shared/widgets/progress/ProgressBar';
import eliteChestIcon from '../../../assets/chests/elite_chest.png?url';
import LightEffect from '../../../shared/widgets/LightEffect';
import top1don from '../../../assets/profile_photos/top1don.jpg';
import top2don from '../../../assets/profile_photos/top2don.jpg';
import top3don from '../../../assets/profile_photos/top3don.jpg';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import background from '../../../assets/main_menu/menu_background.png';
import type { UserProfile, Referral } from '../../../api/game';
import { fetchReferrals, fetchUserProfile } from '../../../api/game';
import { ContentContainer } from '../../../shared/widgets/containers';
import { tokenManager } from '../../../mock/tokens';
import { useTranslation } from '../../../localization';

interface ReferalModalProps {
    onClose?: () => void;
	userProfile?: UserProfile;
	activeMenuItem?: NavItemKey;
	onNavigate?: (item: NavItemKey) => void;
}

export default function ReferalModal({ userProfile: initialUserProfile, activeMenuItem = 'SHOP', onNavigate }: ReferalModalProps): ReactElement {
	void activeMenuItem;
	void onNavigate;
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [userProfile, setUserProfile] = React.useState<UserProfile | null>(initialUserProfile || null);
	const [referrals, setReferrals] = React.useState<Referral[]>([]);
	const [loadingReferrals, setLoadingReferrals] = React.useState<boolean>(true);
	const [isCopied, setIsCopied] = useState(false);
	const [isChestAnimating, setIsChestAnimating] = useState(false);
	const [chestScale, setChestScale] = useState(1);
	const [chestClickCount, setChestClickCount] = useState(0);
	const [isFifthClick, setIsFifthClick] = useState(false);
	const [animationKey, setAnimationKey] = useState(0);
	const pendingScaleRef = React.useRef<number | null>(null);
	const chestScaleRef = React.useRef(1);
	const chestClickCountRef = React.useRef(0);
	const pendingAnimMetaRef = React.useRef<{ targetScale: number; resetCount: boolean } | null>(null);

	React.useEffect(() => {
		chestScaleRef.current = chestScale;
	}, [chestScale]);

	// Загрузка профиля и рефералов
	React.useEffect(() => {
		const abort = new AbortController();
		
		// Загружаем профиль если не передан
		if (!initialUserProfile) {
			fetchUserProfile(abort.signal)
				.then(setUserProfile)
				.catch(() => setUserProfile(null));
		}
		
		// Загружаем рефералов
		setLoadingReferrals(true);
		fetchReferrals(abort.signal)
			.then(data => {
				setReferrals(data.referrals || []);
				setLoadingReferrals(false);
			})
			.catch(() => {
				setReferrals([]);
				setLoadingReferrals(false);
			});
		
		return () => abort.abort();
	}, [initialUserProfile]);

	// Слушаем изменения токена
	React.useEffect(() => {
		const unsubscribe = tokenManager.onTokenChange(() => {
			const abort = new AbortController();
			fetchUserProfile(abort.signal)
				.then(setUserProfile)
				.catch(() => setUserProfile(null));
			setLoadingReferrals(true);
			fetchReferrals(abort.signal)
				.then(data => {
					setReferrals(data.referrals || []);
					setLoadingReferrals(false);
				})
				.catch(() => {
					setReferrals([]);
					setLoadingReferrals(false);
				});
			return () => abort.abort();
		});
		return unsubscribe;
	}, []);

	// Получаем реальную ссылку из профиля
	const referralLink = userProfile?.referral_link || '';

	// Преобразуем рефералов в формат карточек
	const referralCards = React.useMemo(() => {
		return referrals.map((ref, index) => {
			// Определяем тип бейджа на основе ранга
			let badgeType: 'gold' | 'silver' | 'bronze' | 'common' = 'common';
			if (index === 0) badgeType = 'gold';
			else if (index === 1) badgeType = 'silver';
			else if (index === 2) badgeType = 'bronze';

			// Используем фото по умолчанию (можно будет заменить на реальные фото из профиля)
			let photo = top1don;
			if (index % 3 === 0) photo = top1don;
			else if (index % 3 === 1) photo = top2don;
			else photo = top3don;

			return {
				rank: index + 1,
				name: ref.name,
				owner: "referral",
				amount: ref.stars,
				photo,
				badgeType,
			};
		});
	}, [referrals]);

	// Вычисляем высоту контейнера в зависимости от количества карточек
	const getContainerHeight = (cardCount: number): number => {
		if (cardCount === 0) {
			// Минимальная высота для пустого списка (с текстом "Рефералов пока нет")
			return 164;
		}
		
		// Расчет высоты:
		// - Заголовок: 44px
		// - Верхний padding: 8px
		// - Карточки: cardCount * 62px
		// - Gap между карточками: (cardCount - 1) * 8px
		// - Нижний padding: 8px
		// Итого: 44 + 8 + (cardCount * 62) + ((cardCount - 1) * 8) + 8
		//      = 60 + cardCount * 70 - 8
		//      = 52 + cardCount * 70
		const calculatedHeight = 52 + cardCount * 70;
		
		// Минимальная высота 164px для красоты
		return Math.max(164, calculatedHeight);
	};

	const containerHeight = getContainerHeight(referralCards.length);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(referralLink);
			setIsCopied(true);
			setTimeout(() => {
				setIsCopied(false);
			}, 2000);
		} catch (err) {
			console.error('Failed to copy text: ', err);
		}
	};

	const handleInviteFriends = () => {
		if (!referralLink) {
			console.error('Referral link is not available');
			return;
		}
		
		if (window.Telegram?.WebApp) {
			const tg = window.Telegram.WebApp;
			const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Присоединяйся к игре!')}`;
			tg.openTelegramLink(shareUrl);
		}
	};

	const finishChestAnimation = React.useCallback(() => {
		const meta = pendingAnimMetaRef.current;
		if (!meta) {
			return;
		}
		chestScaleRef.current = meta.targetScale;
		setChestScale(meta.targetScale);
		if (meta.resetCount) {
			chestClickCountRef.current = 0;
			setChestClickCount(0);
		}
		setIsChestAnimating(false);
		setIsFifthClick(false);
		pendingScaleRef.current = null;
		pendingAnimMetaRef.current = null;
	}, []);

	const handleChestAnimationEnd = (e: React.AnimationEvent<HTMLImageElement>) => {
		if (e.target !== e.currentTarget) {
			return;
		}
		const name = e.animationName || '';
		if (!name.includes('chest-bounce')) {
			return;
		}
		finishChestAnimation();
	};

	const handleChestClick = () => {
		let baseScale = chestScaleRef.current;

		// Прерывание предыдущей анимации: pending уже мог обнулиться в колбэке таймера,
		// пока React ещё не сбросил isChestAnimating — тогда берём актуальный масштаб из ref.
		if (isChestAnimating) {
			const snap = pendingScaleRef.current ?? chestScaleRef.current;
			baseScale = snap;
			chestScaleRef.current = snap;
			setChestScale(snap);
		}

		// Если animationend не пришёл после 5-го клика, ref остаётся 5 → следующий клик даёт 6
		// и isFifth больше никогда не срабатывает. Сводим к 0..4 перед инкрементом.
		let c = chestClickCountRef.current;
		if (c >= 5) {
			c = c % 5;
			chestClickCountRef.current = c;
			setChestClickCount(c);
		}
		chestClickCountRef.current += 1;
		const nextClickCount = chestClickCountRef.current;
		const isFifth = nextClickCount === 5;

		setChestClickCount(nextClickCount);
		setIsFifthClick(isFifth);

		const newScale = isFifth ? 1 : baseScale * 1.1;
		pendingScaleRef.current = newScale;
		pendingAnimMetaRef.current = { targetScale: newScale, resetCount: isFifth };

		setAnimationKey(prev => prev + 1);
		setIsChestAnimating(true);
	};
	
	return (
		<>
			<style>{`
				.referal-scroll-panel::-webkit-scrollbar {
					display: none;
				}
				.referal-referrals-scroll-panel::-webkit-scrollbar {
					display: none;
				}
				
				@keyframes chest-bounce {
					0% {
						transform: scale(var(--base-scale));
					}
					30% {
						transform: scale(calc(var(--base-scale) * 1.2));
					}
					60% {
						transform: scale(calc(var(--base-scale) * 1.1));
					}
					100% {
						transform: scale(calc(var(--base-scale) * 1.1));
					}
				}
				
				@keyframes chest-bounce-reset {
					0% {
						transform: scale(var(--base-scale));
					}
					30% {
						transform: scale(calc(var(--base-scale) * 1.2));
					}
					60% {
						transform: scale(1);
					}
					100% {
						transform: scale(1);
					}
				}
				
				.chest-animate {
					animation: chest-bounce 0.6s ease-in-out forwards;
				}
				
				.chest-animate-reset {
					animation: chest-bounce-reset 0.6s ease-in-out forwards;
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

	{/* Main content container with header */}
	<div style={{
		position: 'fixed',
		top: 'calc(122px + var(--safe-area-top))',
		left: 0,
		right: 0,
		bottom: 94, // место под нижний футер (60px) + фоновый блок (34px) // Space for footer
		width: '100vw',
		background: colors.blue_dark_container,
		display: 'flex',
			flexDirection: 'column',
			zIndex: 60,
			overflow: 'hidden',
			borderRadius: '10px 10px 0 0',
		}}>
			<SubmenuHeader title={t('player_header/referral/title')} />
		
		{/* Scrollable Content */}
		<div 
			className="referal-scroll-panel"
			style={{
				position: 'absolute',
				top: 64,
				left: 0,
				right: 0,
				bottom: 0, // скроллпанель до низа контейнера (вплотную к футеру)
				overflowY: 'auto',
				overflowX: 'hidden',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				paddingBottom: 24,
			} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
			>
				<div style={{
					width: '100%',
					maxWidth: 390,
					background: 'transparent',
					position: 'relative',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					paddingLeft: 16,
					paddingRight: 16,
					boxSizing: 'border-box',
				}}>
					{/* Первый внутренний контейнер */}
					<div style={{
						position: 'relative',
						width: '100%',
						height: 182,
							background: `linear-gradient(to bottom, ${colors.blue_grad_bright}, ${colors.blue_container})`,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
							padding: '20px',
							marginTop: 24,
							marginBottom: 24,
						}}>
							{/* Текст "Your referral link" */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 8,
								left: 12,
								fontSize: isRussian ? 14 : 16,
							} as React.CSSProperties}>
								{t('player_header/referral/your_link')}
							</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 8,
								left: 12,
								fontSize: isRussian ? 14 : 16,
							} as React.CSSProperties}>
								{t('player_header/referral/your_link')}
							</div>

						{/* Текст "Share with friends to earn rewards" */}
						<div style={{
							...SmallTextStroke(),
							position: 'absolute',
							top: 30,
							left: 12,
							fontSize: isRussian ? 10 : 12,
						} as React.CSSProperties}>
							{t('player_header/referral/share_description')}
						</div>
						<div style={{
							...SmallTextFill(),
							position: 'absolute',
							top: 30,
							left: 12,
							fontSize: isRussian ? 10 : 12,
							color: colors.blue_font_outline,
							textShadow: `0px 1px 0px ${colors.blue_font}`
						} as React.CSSProperties}>
							{t('player_header/referral/share_description')}
						</div>

						{/* Зеленая кнопка "Invite friends" */}
						<div style={{
							position: 'absolute',
							bottom: 16,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 335,
							height: 44,
						}}>
							<Button
								text={t('player_header/referral/invite_button')}
								width={335}
								height={44}
								palette="green"
								onClick={handleInviteFriends}
							/>
						</div>

						{/* Панель для ввода текста */}
					<div style={{
						position: 'absolute',
						top: 62,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 335,
						height: 44,
					}}>
								<div style={{
									width: '100%',
									height: '100%',
									padding: '12px',
									background: `linear-gradient(180deg, ${colors.blue_shadow} 0%, ${colors.blue_grad_medium} 100%)`,
									border: `1px solid ${colors.black}`,
									borderRadius: 8,
									boxShadow: 'inset 0px 3px 0px 0px rgba(0, 0, 0, 0.25)',
									overflow: 'hidden',
									position: 'relative',
								}}>
									<div style={{
										fontFamily: 'Bowlby One SC, cursive, sans-serif',
										fontWeight: 400,
										fontSize: '16px',
										lineHeight: '20px',
										color: colors.white,
										textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000',
										whiteSpace: 'nowrap',
										width: '315px',
										maxWidth: '315px',
										overflow: 'hidden',
										textOverflow: 'ellipsis',
										paddingRight: '32px', // Место для иконки
									} as React.CSSProperties}>
										{isCopied ? t('player_header/referral/link_copied') : (referralLink || t('player_header/referral/loading'))}
									</div>
									<img
										src={copyIcon}
										alt="Copy"
										onClick={handleCopy}
										style={{
											position: 'absolute',
											right: 12,
											top: 12,
											width: 20,
											height: 20,
											cursor: 'pointer',
											pointerEvents: 'auto',
										}}
									/>
								</div>
							</div>
						</div>

						{/* Сетка карточек 2x2 */}
						<div style={{
							display: 'grid',
							gridTemplateColumns: '175px 175px',
							gridTemplateRows: '74px 74px',
							gap: '8px',
							width: 359,
							marginBottom: 24,
						}}>
							{/* Карточка 1 - левая верхняя */}
							<div style={{
								background: colors.blue_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 8,
								boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
								overflow: 'hidden',
								position: 'relative',
							}}>
						<div style={{
							...SmallTextStroke(),
							position: 'absolute',
							top: 6,
							left: 16,
							fontSize: isRussian ? 10 : 12,
						} as React.CSSProperties}>{t('player_header/referral/stats/referrals')}</div>
						<div style={{
							...SmallTextFill(),
							position: 'absolute',
							top: 6,
							left: 16,
							fontSize: isRussian ? 10 : 12,
							color: colors.blue_font_outline,
							textShadow: `0px 1px 0px ${colors.blue_font}`
						} as React.CSSProperties}>{t('player_header/referral/stats/referrals')}</div>
						<div style={{
							...MediumValueTextStroke(),
							position: 'absolute',
							top: 30,
							left: 16,
							fontSize: isRussian ? 22 : 24,
						} as React.CSSProperties}>{userProfile?.referrals_count ?? 0}</div>
						<div style={{
							...MediumValueTextFill(),
							position: 'absolute',
							top: 30,
							left: 16,
							fontSize: isRussian ? 22 : 24,
						} as React.CSSProperties}>{userProfile?.referrals_count ?? 0}</div>
							</div>

							{/* Карточка 2 - правая верхняя */}
							<div style={{
								background: colors.blue_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 8,
								boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
								overflow: 'hidden',
								position: 'relative',
							}}>
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 6,
								left: 16,
								fontSize: isRussian ? 10 : 12,
							} as React.CSSProperties}>{t('player_header/referral/stats/stars_earned')}</div>
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 6,
								left: 16,
								fontSize: isRussian ? 10 : 12,
								color: colors.blue_font_outline,
								textShadow: `0px 1px 0px ${colors.blue_font}`
							} as React.CSSProperties}>{t('player_header/referral/stats/stars_earned')}</div>
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 30,
								left: 16,
								fontSize: isRussian ? 22 : 24,
							} as React.CSSProperties}>{userProfile?.referral_total_income ?? 0}</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 30,
								left: 16,
								fontSize: isRussian ? 22 : 24,
							} as React.CSSProperties}>{userProfile?.referral_total_income ?? 0}</div>
							</div>

							{/* Карточка 3 - левая нижняя */}
							<div style={{
								background: colors.blue_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 8,
								boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
								overflow: 'hidden',
								position: 'relative',
							}}>
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 6,
								left: 16,
								fontSize: isRussian ? 10 : 12,
							} as React.CSSProperties}>{t('player_header/referral/stats/available_stars')}</div>
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 6,
								left: 16,
								fontSize: isRussian ? 10 : 12,
								color: colors.blue_font_outline,
								textShadow: `0px 1px 0px ${colors.blue_font}`
							} as React.CSSProperties}>{t('player_header/referral/stats/available_stars')}</div>
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 30,
								left: 16,
								fontSize: isRussian ? 22 : 24,
							} as React.CSSProperties}>{userProfile?.referral_available_income ?? 0}</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 30,
								left: 16,
								fontSize: isRussian ? 22 : 24,
							} as React.CSSProperties}>{userProfile?.referral_available_income ?? 0}</div>
							</div>

							{/* Карточка 4 - правая нижняя */}
							<div style={{
								background: colors.blue_container,
								border: `1px solid ${colors.black}`,
								borderRadius: 8,
								boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
								overflow: 'hidden',
								position: 'relative',
							}}>
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 6,
								left: 16,
								fontSize: isRussian ? 10 : 12,
							} as React.CSSProperties}>{t('player_header/referral/stats/stars_held')}</div>
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 6,
								left: 16,
								fontSize: isRussian ? 10 : 12,
								color: colors.blue_font_outline,
								textShadow: `0px 1px 0px ${colors.blue_font}`
							} as React.CSSProperties}>{t('player_header/referral/stats/stars_held')}</div>
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 30,
								left: 16,
								fontSize: isRussian ? 22 : 24,
							} as React.CSSProperties}>{userProfile?.referral_pending_income ?? 0}</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 30,
								left: 16,
								fontSize: isRussian ? 22 : 24,
							} as React.CSSProperties}>{userProfile?.referral_pending_income ?? 0}</div>
							</div>
						</div>

						{/* Второй внутренний контейнер */}
						<div style={{
							position: 'relative',
							width: 359,
							height: 156,
							marginBottom: 24,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: 8,
							boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
						}}>
							{/* Текст "Referral rate progress" */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 8,
								left: 12,
								fontSize: isRussian ? 14 : 18,
							} as React.CSSProperties}>
								{t('player_header/referral/progress/title')}
							</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 8,
								left: 12,
								fontSize: isRussian ? 14 : 18,
							} as React.CSSProperties}>
								{t('player_header/referral/progress/title')}
							</div>

							{/* Текст "10%" слева */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 46,
								left: 12,
								fontSize: isRussian ? 14 : 16,
							} as React.CSSProperties}>
								10%
							</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 46,
								left: 12,
								fontSize: isRussian ? 14 : 16,
							} as React.CSSProperties}>
								10%
							</div>

							{/* Текст "25%" справа */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 46,
								right: 12,
								fontSize: isRussian ? 14 : 16,
							} as React.CSSProperties}>
								25%
							</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 46,
								right: 12,
								fontSize: isRussian ? 14 : 16,
							} as React.CSSProperties}>
								25%
							</div>

							{/* Прогресс-бар */}
							<ProgressBar
								progress={userProfile?.referral_percentage ? ((userProfile.referral_percentage - 10) / 15 * 100) : 0}
								top={52}
								left={(359 - 238) / 2}
								length={238}
								height={16}
								zIndex={10}
							/>

							{/* Текст "Your current rate: X%." слева */}
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 80,
								left: 12,
								fontSize: isRussian ? 14 : 16,
								WebkitTextStroke: `2px ${colors.black}`,
								textStroke: `2px ${colors.black}`,
							} as React.CSSProperties}>
								{t('player_header/referral/progress/current_rate', { rate: userProfile?.referral_percentage ?? 10 })}
							</div>
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 80,
								left: 12,
								fontSize: isRussian ? 14 : 16,
								color: colors.white,
								textShadow: 'none',
							} as React.CSSProperties}>
								{t('player_header/referral/progress/current_rate', { rate: userProfile?.referral_percentage ?? 10 })}
							</div>

							{/* Текст "Earn more as you level up! Referral rewards grow from 10% to 25%." слева, синий */}
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 108,
								left: 12,
								fontSize: isRussian ? 8 : 12,
								lineHeight: '16px',
								textAlign: 'left',
							} as React.CSSProperties}>
								{t('player_header/referral/progress/description')}
							</div>
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 108,
								left: 12,
								fontSize: isRussian ? 8 : 12,
								lineHeight: '16px',
								color: colors.blue_font_outline,
								textShadow: `0px 1px 0px ${colors.blue_font}`,
								textAlign: 'left',
							} as React.CSSProperties}>
								{t('player_header/referral/progress/description')}
							</div>
						</div>

						{/* Третий внутренний контейнер */}
						<div style={{
							position: 'relative',
							width: 358,
							height: 64,
							marginBottom: 24,
							background: `linear-gradient(to bottom, ${colors.blue_cyan_grad_bright}, ${colors.blue_cyan_grad_dark})`,
							border: `1px solid ${colors.black}`,
							borderRadius: 12,
							boxShadow: `inset 0 -5px 0 0 ${colors.light_blue_outline}, inset 0 -6px 0 0 rgba(255, 255, 255, 0.2)`,
						}}>
							{/* Текст "Get a Elite Chest" */}
							<div style={{
								...MediumValueTextStroke(),
								position: 'absolute',
								top: 4,
								left: 12,
								fontSize: isRussian ? 14 : 18,
							} as React.CSSProperties}>
								{t('player_header/referral/reward/title')}
							</div>
							<div style={{
								...MediumValueTextFill(),
								position: 'absolute',
								top: 4,
								left: 12,
								fontSize: isRussian ? 14 : 18,
							} as React.CSSProperties}>
								{t('player_header/referral/reward/title')}
							</div>

							{/* Текст "Invite 5 friends to get your reward" */}
							<div style={{
								...SmallTextStroke(),
								position: 'absolute',
								top: 24,
								left: 12,
								fontSize: isRussian ? 8 : 12,
								WebkitTextStroke: `1.5px ${colors.blue_font}`,
								textStroke: `1.5px ${colors.blue_font}`,
							} as React.CSSProperties}>
								{t('player_header/referral/reward/description')}
							</div>
							<div style={{
								...SmallTextFill(),
								position: 'absolute',
								top: 24,
								left: 12,
								fontSize: isRussian ? 8 : 12,
								color: colors.blue_font_outline,
								textShadow: 'none',
							} as React.CSSProperties}>
								{t('player_header/referral/reward/description')}
							</div>

							{/* Иконка Elite Chest */}
							<img
								key={animationKey}
								src={eliteChestIcon}
								alt="Elite Chest"
								className={isChestAnimating ? (isFifthClick ? 'chest-animate-reset' : 'chest-animate') : ''}
								onClick={handleChestClick}
								onAnimationEnd={handleChestAnimationEnd}
								style={{
									position: 'absolute',
									top: -17,
									right: 4,
									width: 77,
									height: 77,
									zIndex: 2,
									cursor: 'pointer',
									...(isChestAnimating ? {} : { transform: `scale(${chestScale})` }),
									transformOrigin: 'center',
									['--base-scale' as any]: chestScale,
									willChange: 'transform',
								}}
							/>

							{/* Light Effect по центру сундука */}
							<LightEffect
								size={100}
								top={-29} // -17 + 77/2 - 100/2 = -17 + 38.5 - 50 = -28.5 ≈ -29
								left={262} // (358 - 4 - 77/2) - 100/2 = 315.5 - 50 = 265.5 ≈ 266, затем -4 = 262
								animate={true}
							/>
						</div>

						{/* Четвертый внутренний контейнер - Your referrals */}
						<ContentContainer
							title={t('player_header/referral/list/title')}
							width={358}
							minHeight={containerHeight}
							position="relative"
							marginBottom={0}
							enableScroll={true}
							headerFontSize={isRussian ? 16 : 18}
							>
								{loadingReferrals ? (
									<div style={{
										...MediumValueTextFill(),
										position: 'absolute',
										top: '50%',
										left: '50%',
										transform: 'translate(-50%, -50%)',
										fontSize: isRussian ? 16 : 18,
										color: colors.white,
									} as React.CSSProperties}>
										{t('player_header/referral/loading')}
									</div>
								) : referralCards.length > 0 ? (
									/* Карточки рефералов */
									<div style={{
										display: 'flex',
										flexDirection: 'column',
										gap: 8,
										width: '100%',
										alignItems: 'center',
									}}>
										{referralCards.map((card) => (
											<div
												key={card.rank}
												style={{
													position: 'relative',
													width: 342,
													height: 62,
													background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
													borderRadius: 8,
													boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
													border: `1px solid ${colors.black}`,
													overflow: 'hidden',
												}}
											>
												{/* Радиальная тень сверху до 40% высоты */}
												<div style={{
													position: 'absolute',
													top: 0,
													left: 0,
													width: '100%',
													height: '40%',
													background: `radial-gradient(ellipse at center top, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 85%, transparent 86%)`,
													pointerEvents: 'none'
												}} />
												
												{/* Бейдж с рангом */}
												{(() => {
													const getBadgeColors = () => {
														switch (card.badgeType) {
															case 'gold':
																return {
																	gradient: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
																	solid: colors.gold
																};
															case 'silver':
																return {
																	gradient: `linear-gradient(180deg, ${colors.silver_bright_grad} 0%, ${colors.silver_dark_grad} 100%)`,
																	solid: colors.silver
																};
															case 'bronze':
																return {
																	gradient: `linear-gradient(180deg, ${colors.bronze_bright_grad} 0%, ${colors.bronze_dark_grad} 100%)`,
																	solid: colors.bronze
																};
															case 'common':
																return {
																	gradient: `linear-gradient(180deg, ${colors.blue_cyan_grad_bright} 0%, ${colors.blue_cyan_grad_dark} 100%)`,
																	solid: colors.blue_container
																};
														}
													};
													const badgeColors = getBadgeColors();
													return (
														<div style={{
															position: 'absolute',
															top: 10,
															left: 10,
															width: 36,
															height: 36,
															background: badgeColors.gradient,
															border: `2px solid ${colors.blue_elem_shadow_bright}`,
															borderRadius: 10,
															display: 'flex',
															alignItems: 'center',
															justifyContent: 'center'
														}}>
															<div style={{
																width: 32,
																height: 32,
																background: badgeColors.solid,
																borderRadius: 8,
																display: 'flex',
																alignItems: 'center',
																justifyContent: 'center'
															}}>
																<div style={{
																	...BoldTitle(),
																	fontSize: 20,
																	letterSpacing: '-1px',
																	textAlign: 'center'
																} as React.CSSProperties}>
																	{card.rank}
																</div>
															</div>
														</div>
													);
												})()}

												{/* Квадрат с фото */}
												<div style={{
													position: 'absolute',
													top: 10,
													left: 54,
													width: 36,
													height: 36,
													border: `2px solid ${colors.blue_elem_shadow_bright}`,
													borderRadius: 10,
													backgroundImage: `url(${card.photo})`,
													backgroundSize: 'cover',
													backgroundPosition: 'center',
													backgroundRepeat: 'no-repeat'
												}} />

											{/* Текст "user" - stroke */}
											<div style={{
												...DonationThinTextStroke(),
												position: 'absolute',
												top: 18,
												left: 100,
												textTransform: 'none',
												fontSize: 16,
												WebkitTextStroke: `2px ${colors.black}`,
												textStroke: `2px ${colors.black}`,
											} as React.CSSProperties}>
												{card.name}
											</div>
											{/* Текст "user" - fill */}
											<div style={{
												...DonationThinTextFill(),
												position: 'absolute',
												top: 18,
												left: 100,
												textTransform: 'none',
												fontSize: 16,
											} as React.CSSProperties}>
												{card.name}
											</div>

												{/* Внутренний прямоугольник с суммой */}
												<div style={{
													position: 'absolute',
													top: 8,
													right: 12,
													width: 'auto',
													height: 40,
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
											{/* Star */}
											<img src={starIcon} alt="star" style={{ position: 'absolute', top: '50%', left: -13, width: 26, height: 26, transform: 'translateY(-50%)' }} />
											
											{/* Обертка для двухслойного текста суммы */}
											<div style={{ position: 'relative' }}>
												{/* Текст суммы - stroke */}
												<div style={{
													...DonationThinTextStroke(),
													fontSize: 13,
													textTransform: 'none'
												} as React.CSSProperties}>
													{card.amount}
												</div>
												{/* Текст суммы - fill (поверх stroke) */}
												<div style={{
													...DonationThinTextFill(),
													position: 'absolute',
													top: 0,
													left: 0,
													fontSize: 13,
													textTransform: 'none'
												} as React.CSSProperties}>
													{card.amount}
												</div>
											</div>
												</div>
											</div>
										))}
									</div>
								) : (
									/* Текст "No referrals yet" - контур */
									<>
										<div style={{
											...MediumValueTextStroke(),
											position: 'absolute',
											top: '50%',
											left: 0,
											right: 0,
											transform: 'translateY(-50%)',
											fontSize: isRussian ? 16 : 18,
											textAlign: 'center',
										} as React.CSSProperties}>
											{t('player_header/referral/list/empty')}
										</div>
										<div style={{
											...MediumValueTextFill(),
											position: 'absolute',
											top: '50%',
											left: 0,
											right: 0,
											transform: 'translateY(-50%)',
											fontSize: isRussian ? 16 : 18,
											color: colors.white,
											textShadow: 'none',
											textAlign: 'center',
										} as React.CSSProperties}>
											{t('player_header/referral/list/empty')}
										</div>
									</>
								)}
						</ContentContainer>
			</div>
		</div>

		{/* Bottom Navigation теперь рендерится глобально через GlobalMainMenuFooter */}
		</div>
		</>
	);
}

