import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle, DonationThinTextFill, DonationThinTextStroke, MediumValueTextFill, MediumValueTextStroke, SmallCursiveSubTitle } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TimeWithBg } from '../../../shared/widgets/status';
import { NotifyBanner, ScrollPanel } from '../../../shared/widgets';
import { createPortal } from 'react-dom';
import coinIcon from '../../../assets/common/coin.png';
import top1don from '../../../assets/profile_photos/top1don.jpg';
import top2don from '../../../assets/profile_photos/top2don.jpg';
import top3don from '../../../assets/profile_photos/top3don.jpg';
import type { TileUpgradeContributor } from '../../../api/game';
import { useTranslation } from '../../../localization';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

// Стили для скрытия полосы прокрутки при сохранении возможности скролла
const donorsScrollCss = `
.donors-scroll { scrollbar-width: none; -ms-overflow-style: none; }
.donors-scroll::-webkit-scrollbar { width: 0; height: 0; }
`;
if (typeof document !== 'undefined' && !document.getElementById('donors-scroll-style')) {
  const style = document.createElement('style');
  style.id = 'donors-scroll-style';
  style.textContent = donorsScrollCss;
  document.head.appendChild(style);
}

interface TileModalDonationProps {
	onClose: () => void;
	currentLevel?: number;
	upgradeTime?: string;
	incomeBoost?: number | null;
	earningsBoost?: number | null; // Для шахт: прирост earnings/min
	nextHp?: number | null;
	progress?: number;
	currentGoal?: number;
	maxGoal?: number;
	timeLeft?: number; // Время в секундах до завершения улучшения
	isActiveUpgrade?: boolean; // Флаг, что это активное улучшение (для изменения текста кнопки)
	/** Первый клик по «start funding» должен вызвать initiate на сервере до раскрытия модалки. */
	awaitingTileUpgradeInit?: boolean;
	onStartTileUpgrade?: () => Promise<void>;
	onOpenGoldContribution?: () => void;
	contributors?: TileUpgradeContributor[]; // Список топ донатеров
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	tileData?: { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; level: number; texture: number };
	mineData?: { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; type: 'DEFAULT' | 'IMPROVED' | 'EPIC'; output: number };
	isCapital?: boolean;
	currentHp?: number | null;
}

const INNER_CONTAINER_TOP = 429;
const FUTURE_BONUSES_TOP_INNER = 50; // отступ AdditionalRectangle от верха InnerContainer

/** Высота AdditionalRectangle в зависимости от контента.
 *  Шаг между строками (top-to-top) = 26px; такой же отступ снизу последней строки. */
function calcAdditionalRectHeight(hasSecondLine: boolean, nextHp: number | null | undefined): number {
	const lastLineTop = nextHp != null
		? (hasSecondLine ? 98 : 72)
		: (hasSecondLine ? 72 : 46);
	return lastLineTop + 36;
}

/** Высота InnerContainer = отступ до AdditionalRectangle + высота AdditionalRectangle + 2px зазор снизу */
function calcInnerContainerHeight(hasSecondLine: boolean, nextHp: number | null | undefined): number {
	return FUTURE_BONUSES_TOP_INNER + calcAdditionalRectHeight(hasSecondLine, nextHp) + 2;
}

const FUTURE_BONUSES_HEIGHT = 134; // оставляем для DONORS_CONTAINER_TOP (legacy, не влияет на вёрстку)
const DONORS_CONTAINER_GAP = -18;
const DONORS_CONTAINER_TOP = INNER_CONTAINER_TOP + FUTURE_BONUSES_TOP_INNER + FUTURE_BONUSES_HEIGHT + DONORS_CONTAINER_GAP;
const GOAL_TO_DONORS_GAP = 12;
const GOAL_TEXT_HEIGHT = 20;
const GOAL_BOTTOM_OFFSET = 76;
const BUTTON_BOTTOM_OFFSET = 16;
const DONORS_HEADER_HEIGHT = 44;
const MODAL_BORDER_COMPENSATION = 4;
/** Высота модалки в стадии 0 (до раскрытия блока доноров) */
const COLLAPSED_MODAL_OUTER_HEIGHT = 699;
/** Синхронно с `ModalContainer` heightTransitionDuration={0.5} — сначала рост модалки/скролла, потом слайд «топ доноров» */
const DONATION_EXPAND_ANIMATION_MS = 500;
const SCROLL_PANEL_SIZE_TRANSITION = 'bottom 0.5s ease-in-out, height 0.5s ease-in-out';
/** Чуть быстрее вьюпорта — в середине роста полотно выше окна, есть maxScroll для programmatic scroll */
const SCROLL_CONTENT_SIZE_TRANSITION = 'min-height 0.4s ease-out, height 0.4s ease-out';
// Контейнер с уровнями и прогресс-баром
function LevelProgressContainer({ currentLevel, progress }: { currentLevel: number; progress: number }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 16,
			left: 16,
			right: 16,
			display: 'flex',
			alignItems: 'center',
			gap: 8,
			zIndex: 50,
		}}>
		{/* Левый текст */}
		<div style={{
			...BoldTitle(),
			fontSize: '23px',
			flexShrink: 0,
			WebkitTextStroke: `1.5px ${colors.black}`,
			textStroke: `1.5px ${colors.black}`,
		} as React.CSSProperties}>
			{currentLevel} lvl
		</div>
			
			{/* Прогресс-бар */}
			<div style={{
				flex: 1,
				height: 12,
				background: colors.blue_panel,
				borderRadius: 6,
				overflow: 'hidden',
			}}>
				{/* Заполнение прогресс-бара */}
				<div style={{
					width: `${progress}%`,
					height: '100%',
					background: colors.green,
					borderRadius: 6,
					transition: 'width 0.3s ease',
					position: 'relative',
					overflow: 'hidden'
				}}>
					<div style={{
						position: 'absolute',
						top: '50%',
						left: 2,
						width: 'calc(100% - 4px)',
						height: '50%',
						background: colors.green_bright_shadow,
						borderRadius: '4px 4px 0 0',
					}} />
				</div>
			</div>
			
		{/* Правый текст */}
		<div style={{
			...BoldTitle(),
			fontSize: '23px',
			flexShrink: 0,
			WebkitTextStroke: `1.5px ${colors.black}`,
			textStroke: `1.5px ${colors.black}`,
		} as React.CSSProperties}>
			{currentLevel + 1} lvl
		</div>
		</div>
	);
}

// Внутренний контейнер
function InnerContainer({
	currentLevel,
	upgradeTime,
	incomeBoost,
	earningsBoost,
	nextHp,
	progress,
	offsetTop = 0,
}: {
	currentLevel: number;
	upgradeTime: string;
	incomeBoost: number | null | undefined;
	earningsBoost: number | null | undefined;
	nextHp: number | null | undefined;
	progress: number;
	offsetTop?: number;
}): ReactElement {
	const hasSecondLine = earningsBoost != null || incomeBoost != null;
	const innerContainerHeight = calcInnerContainerHeight(hasSecondLine, nextHp);
	return (
		<div style={{
			position: 'absolute',
			top: INNER_CONTAINER_TOP - offsetTop,
			left: 16,
			width: 326,
			height: innerContainerHeight,
			background: colors.blue_light_bright_container,
			borderRadius: 11,
			border: `1px solid ${colors.black}`,
			zIndex: 40,
		}}>
			<LevelProgressContainer currentLevel={currentLevel} progress={progress} />
			<AdditionalRectangle upgradeTime={upgradeTime} incomeBoost={incomeBoost} earningsBoost={earningsBoost} nextHp={nextHp} />
		</div>
	);
}

// Текст "future bonuses:"
function FutureBonusesText(): ReactElement {
	const { t } = useTranslation();
	const text = t('map/upgrade/future_bonuses');
	return (
		<>
			{/* Stroke слой */}
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '0px',
				position: 'absolute',
				top: 12,
				left: 12,
				color: 'transparent',
				WebkitTextStroke: `2px ${colors.blue_font}`,
				textStroke: `2px ${colors.blue_font}`,
				zIndex: 79,
			} as React.CSSProperties}>
				{text}
			</div>
			{/* Fill слой */}
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '0px',
				position: 'absolute',
				top: 12,
				left: 12,
				color: colors.blue_font_outline,
				WebkitTextStroke: '0 transparent',
				textStroke: '0 transparent',
				textShadow: 'none',
				zIndex: 80,
			} as React.CSSProperties}>
				{text}
			</div>
		</>
	);
}

// Текст "Upgrade Time"
function UpgradeTimeText({ time }: { time: string }): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const fontSize = isRussian ? 12 : 14;
	const text = t('map/upgrade/upgrade_time', { time });
	return (
		<>
			{/* Stroke слой */}
			<div style={{
				...MediumValueTextStroke({ fontSize }),
				position: 'absolute',
				top: 46,
				left: 12,
				zIndex: 79,
			} as React.CSSProperties}>
				{text}
			</div>
			{/* Fill слой */}
			<div style={{
				...MediumValueTextFill({ fontSize }),
				position: 'absolute',
				top: 46,
				left: 12,
				zIndex: 80,
			} as React.CSSProperties}>
				{text}
			</div>
		</>
	);
}

// Текст "Income Boost"
function IncomeBoostText({ boost }: { boost: number }): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const fontSize = isRussian ? 12 : 14;
	const text = t('map/upgrade/income_boost', { boost });
	return (
		<>
			{/* Stroke слой */}
			<div style={{
				...MediumValueTextStroke({ fontSize }),
				position: 'absolute',
				top: 72,
				left: 12,
				zIndex: 79,
			} as React.CSSProperties}>
				{text}
			</div>
			{/* Fill слой */}
			<div style={{
				...MediumValueTextFill({ fontSize }),
				position: 'absolute',
				top: 72,
				left: 12,
				zIndex: 80,
			} as React.CSSProperties}>
				{text}
			</div>
		</>
	);
}

function EarningsBoostText({ boostPerMinute }: { boostPerMinute: number }): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const fontSize = isRussian ? 12 : 14;
	const text = t('map/upgrade/earnings_boost', { boost: Number(boostPerMinute.toFixed(2)) });
	return (
		<>
			<div style={{
				...MediumValueTextStroke({ fontSize }),
				position: 'absolute',
				top: 72,
				left: 12,
				zIndex: 79,
			} as React.CSSProperties}>
				{text}
			</div>
			<div style={{
				...MediumValueTextFill({ fontSize }),
				position: 'absolute',
				top: 72,
				left: 12,
				zIndex: 80,
			} as React.CSSProperties}>
				{text}
			</div>
		</>
	);
}

function NextHpText({ hp, top = 98 }: { hp: number | null | undefined; top?: number }): ReactElement | null {
	if (hp == null) return null;
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const fontSize = isRussian ? 12 : 14;
	const text = t('map/upgrade/next_hp', { hp });
	return (
		<>
			<div style={{
				...MediumValueTextStroke({ fontSize }),
				position: 'absolute',
				top,
				left: 12,
				zIndex: 79,
			} as React.CSSProperties}>
				{text}
			</div>
			<div style={{
				...MediumValueTextFill({ fontSize }),
				position: 'absolute',
				top,
				left: 12,
				zIndex: 80,
			} as React.CSSProperties}>
				{text}
			</div>
		</>
	);
}

// Дополнительный прямоугольник
function AdditionalRectangle({ upgradeTime, incomeBoost, earningsBoost, nextHp }: { upgradeTime: string; incomeBoost: number | null | undefined; earningsBoost: number | null | undefined; nextHp: number | null | undefined }): ReactElement {
	const hasSecondLine = earningsBoost != null || incomeBoost != null;
	const containerHeight = calcAdditionalRectHeight(hasSecondLine, nextHp);
	return (
		<div style={{
			position: 'absolute',
			top: FUTURE_BONUSES_TOP_INNER,
			left: 0,
			width: 324,
			height: containerHeight,
			background: colors.blue_container,
			borderRadius: '0 0 10px 10px',
			border: 'none',
			boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_elem_shadow_bright}`,
			zIndex: 70,
		}}>
			<FutureBonusesText />
			<UpgradeTimeText time={upgradeTime} />
			{earningsBoost != null ? (
				<EarningsBoostText boostPerMinute={earningsBoost} />
			) : incomeBoost != null ? (
				<IncomeBoostText boost={incomeBoost} />
			) : null}
			<NextHpText hp={nextHp} top={hasSecondLine ? 98 : 72} />
		</div>
	);
}

// Текст Goal без фона
function GoalText({ currentGoal, maxGoal }: { currentGoal: number; maxGoal: number }): ReactElement {
	const { t } = useTranslation();
	const label = t('map/gold_contribution/goal_label');
	const text = `${label} ${currentGoal}/${maxGoal}`;
	return (
		<div style={{
			position: 'absolute',
			bottom: GOAL_BOTTOM_OFFSET,
			left: 16,
			display: 'flex',
			alignItems: 'center',
			gap: 0,
			zIndex: 50,
		}}>
			<div style={{ position: 'relative', display: 'inline-block' }}>
				<div style={{
					...BoldTitle(),
					fontSize: 20,
					letterSpacing: '0px',
					whiteSpace: 'nowrap',
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					position: 'absolute',
					inset: 0,
				} as React.CSSProperties}>
					{text}
				</div>
				<div style={{
					...BoldTitle(),
					fontSize: 20,
					letterSpacing: '0px',
					whiteSpace: 'nowrap',
					color: colors.white,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					position: 'relative',
				} as React.CSSProperties}>
					{text}
				</div>
			</div>
			<div style={{
				width: 20,
				height: 20,
				backgroundImage: `url(${coinIcon})`,
				backgroundSize: 'contain',
				backgroundRepeat: 'no-repeat',
				backgroundPosition: 'center',
				transform: 'translateY(0px) translateX(6px) scaleX(-1)',
			}} />
		</div>
	);
}

// Второй внутренний контейнер с обёрткой-маской
function SecondInnerContainer({ 
    moveRightSecond, 
    moveDownThird, 
    onSecondTransitionEnd,
    onThirdTransitionEnd,
    contributors,
	offsetTop = 0,
}: { 
    moveRightSecond: boolean; 
    moveDownThird: boolean; 
    onSecondTransitionEnd: (e: React.TransitionEvent<HTMLDivElement>) => void; 
    onThirdTransitionEnd: (e: React.TransitionEvent<HTMLDivElement>) => void;
    contributors: TileUpgradeContributor[];
	offsetTop?: number;
}): ReactElement {
    const { t } = useTranslation();
    const top3Contributors = contributors.slice(0, 3);
    const hasDonors = contributors.length > 0;
    
    // Вычисляем динамическую высоту контейнера
    // Если нет доноров: 44px, иначе: 8px (верхний отступ) + количество_доноров * 70px, максимум 176px
    const containerHeight = hasDonors ? Math.min(8 + top3Contributors.length * 70, 176) : 44;
    
    return (
        // Невидимая обёртка-маска
        <div style={{
            position: 'absolute',
            top: DONORS_CONTAINER_TOP - offsetTop,
            left: 16,
            width: 326,
            height: 222,
            overflow: 'hidden',
            zIndex: 40,
            borderRadius: '11px 11px 0 0',
        }}>
            {/* Задний контейнер (обрезается маской) */}
            <div className="donors-scroll" style={{
                position: 'absolute',
                top: moveDownThird ? 44 : -(containerHeight + 3),
                left: 0,
                width: 326,
                height: containerHeight,
                background: colors.blue_shadow,
                border: `1px solid ${colors.black}`,
                borderTop: 'none',
                borderRadius: '0 0 11px 11px',
                zIndex: 0,
                transition: 'top 0.5s ease-in-out, height 0.3s ease-in-out',
                overflowY: hasDonors ? 'auto' : 'hidden',
                overflowX: 'hidden',
                display: 'flex',
                alignItems: hasDonors ? 'flex-start' : 'center',
                justifyContent: hasDonors ? 'flex-start' : 'center',
            }} onTransitionEnd={(e) => { if (e.propertyName === 'top') onThirdTransitionEnd(e); }}>
                {/* Если нет доноров - показываем текст */}
                {!hasDonors && (
                    <div style={{ position: 'relative', width: '100%', textAlign: 'center' }}>
                        {/* Stroke слой */}
                        <div style={{
                            ...BoldTitle(),
                            fontSize: 18,
                            color: 'transparent',
                            textAlign: 'center',
                            WebkitTextStroke: `2.5px ${colors.black}`,
                            textStroke: `2.5px ${colors.black}`,
                            letterSpacing: '0px',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            zIndex: 1,
                        } as React.CSSProperties}>
                            {t('map/donation/no_donors_yet')}
                        </div>
                        {/* Fill слой */}
                        <div style={{
                            ...BoldTitle(),
                            fontSize: 18,
                            color: colors.white,
                            textAlign: 'center',
                            WebkitTextStroke: '0 transparent',
                            textStroke: '0 transparent',
                            textShadow: 'none',
                            letterSpacing: '0px',
                            position: 'relative',
                            zIndex: 2,
                        } as React.CSSProperties}>
                            {t('map/donation/no_donors_yet')}
                        </div>
                    </div>
                )}
                
                {/* Рендерим топ-3 донатеров динамически */}
                {hasDonors && top3Contributors.map((contributor, index) => {
                    const topPosition = 8 + (index * 70);
                    const badgeGrads = [
                        { bright: colors.gold_bright_grad, dark: colors.gold_dark_grad, solid: colors.gold },
                        { bright: colors.silver_bright_grad, dark: colors.silver_dark_grad, solid: colors.silver },
                        { bright: colors.bronze_bright_grad, dark: colors.bronze_dark_grad, solid: colors.bronze },
                    ];
                    const defaultPhotos = [top1don, top2don, top3don];
                    const badge = badgeGrads[index];
                    
                    return (
                        <div key={contributor.user_id} style={{
                            position: 'absolute',
                            top: topPosition,
                            left: 8,
                            width: 310,
                            height: 62,
                            background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
                            borderRadius: 8,
                            boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
                            border: `1px solid ${colors.black}`,
                            overflow: 'hidden'
                        }}>
                            {/* Радиальная тень */}
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '40%',
                                background: `radial-gradient(ellipse at center top, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 85%, transparent 86%)`,
                                pointerEvents: 'none'
                            }} />

                            {/* Имя */}
                            <div style={{
                                ...BoldTitle(),
                                position: 'absolute',
                                top: 12,
                                left: 100,
                                textTransform: 'none',
                                fontSize: 20
                            } as React.CSSProperties}>
                                {contributor.first_name}
                            </div>

                            {/* Ранг */}
                            <div style={{
                                ...SmallCursiveSubTitle({}),
                                position: 'absolute',
                                top: 26,
                                left: 100,
                                fontSize: 18
                            } as React.CSSProperties}>
                                {contributor.is_streamer ? 'Streamer' : contributor.rank}
                            </div>

                            {/* Золото */}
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
                                <div style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: -13,
                                    width: 26,
                                    height: 26,
                                    backgroundImage: `url(${coinIcon})`,
                                    backgroundSize: 'contain',
                                    backgroundRepeat: 'no-repeat',
                                    backgroundPosition: 'center',
                                    transform: 'translateY(-50%) scaleX(-1)'
                                }} />
                                <div style={{
                                    ...BoldTitle(),
                                    fontSize: 13,
                                    textTransform: 'none',
                                } as React.CSSProperties}>
                                    {contributor.gold_attached}
                                </div>
                            </div>

                            {/* Бейдж с номером */}
                            <div style={{
                                position: 'absolute',
                                top: 10,
                                left: 10,
                                width: 36,
                                height: 36,
                                background: `linear-gradient(180deg, ${badge.bright} 0%, ${badge.dark} 100%)`,
                                border: `2px solid ${colors.blue_elem_shadow_bright}`,
                                borderRadius: 10,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <div style={{
                                    width: 32,
                                    height: 32,
                                    background: badge.solid,
                                    borderRadius: 8,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <div style={{
                                        ...BoldTitle(),
                                        fontSize: 20,
                                        letterSpacing: '0px',
                                        textAlign: 'center'
                                    } as React.CSSProperties}>{index + 1}</div>
                                </div>
                            </div>

                            {/* Аватар */}
                            <div style={{
                                position: 'absolute',
                                top: 10,
                                left: 54,
                                width: 36,
                                height: 36,
                                border: `2px solid ${colors.blue_elem_shadow_bright}`,
                                borderRadius: 10,
                                backgroundImage: `url(${contributor.photo_url || defaultPhotos[index]})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                backgroundRepeat: 'no-repeat'
                            }} />
                        </div>
                    );
                })}

            </div>

            {/* Сам контейнер */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: moveRightSecond ? 0 : -327,
                width: 326,
                height: 44,
                background: colors.blue_light_bright_container,
                borderRadius: '11px 11px 0 0',
                border: `1px solid ${colors.black}`,
                borderBottom: 'none',
                zIndex: 1,
                transition: 'left 0.5s ease-in-out',
            }} onTransitionEnd={onSecondTransitionEnd}>
			{/* Заголовок списка доноров */}
			<>
				{/* Stroke слой */}
				<div style={{
					...BoldTitle(),
					position: 'absolute',
					top: 12,
					left: 16,
					fontSize: 'calc(var(--font-size-button) + 4px)',
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					letterSpacing: '0px',
					zIndex: 1,
				} as React.CSSProperties}>
					{useTranslation().t('map/donation/top_donors')}
				</div>
				{/* Fill слой */}
				<div style={{
					...BoldTitle(),
					position: 'absolute',
					top: 12,
					left: 16,
					fontSize: 'calc(var(--font-size-button) + 4px)',
					color: colors.white,
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					letterSpacing: '0px',
					zIndex: 2,
				} as React.CSSProperties}>
					{useTranslation().t('map/donation/top_donors')}
				</div>
			</>
            </div>
        </div>
    );
}

export default function TileModalDonation({
	onClose,
	currentLevel = 1,
	upgradeTime = '1h',
	incomeBoost = 10,
	earningsBoost = null,
	nextHp = null,
	progress = 0,
	currentGoal = 100,
	maxGoal = 1000,
	timeLeft = 0,
	isActiveUpgrade = false,
	awaitingTileUpgradeInit = false,
	onStartTileUpgrade,
	onOpenGoldContribution,
	contributors = [],
	notification,
	onCloseNotification,
	tileData,
	mineData,
	isCapital,
	currentHp = null,
}: TileModalDonationProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 2px)' : undefined;
	const [isPressed, setIsPressed] = React.useState(false);
	const isGoalReached = currentGoal >= maxGoal;
	/** Сразу полная модалка (после gold / цель набрана): без transition на ScrollPanel — иначе первый кадр с дефолтным modalRenderedHeight анимируется 0.5s в правильное положение. */
	const donationOpenedExpandedRef = React.useRef(isGoalReached);
	const currentGoalRef = React.useRef(currentGoal);
	const maxGoalRef = React.useRef(maxGoal);
	React.useEffect(() => {
		currentGoalRef.current = currentGoal;
		maxGoalRef.current = maxGoal;
	}, [currentGoal, maxGoal]);
	/** 0 — компактная модалка; 2 — сразу полная высота под блок топ-доноров (без промежуточного stage 1). */
	const [modalSizeStage, setModalSizeStage] = React.useState<0 | 2>(isGoalReached ? 2 : 0);
	/** 0 — доноры скрыты; 1 — слайд шапки; 2 — выезд списка */
	const [donorAnimPhase, setDonorAnimPhase] = React.useState<0 | 1 | 2>(isGoalReached ? 2 : 0);

	const modalContentRef = React.useRef<HTMLDivElement>(null);
	const scrollViewportRef = React.useRef<HTMLDivElement | null>(null);
	const scrollViewportPrevClientHRef = React.useRef<number | null>(null);
	const donateSlideDelayTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
	const collapsedScrollPanelHeightRef = React.useRef<number | null>(null);
	const [modalRenderedHeight, setModalRenderedHeight] = React.useState<number>(442 - 4);
	const [modalRenderedWidth, setModalRenderedWidth] = React.useState<number>(358 - 4);
	
	// Вычисляем динамическую высоту модалки
	const hasDonors = contributors.length > 0;
	const top3Contributors = contributors.slice(0, 3);
	const donorsContainerHeight = hasDonors ? Math.min(8 + top3Contributors.length * 70, 176) : 44;
	const CONTENT_TOP_OFFSET = 62; // чтобы не перекрывать заголовок/крестик
	const donorsTopInContent = DONORS_CONTAINER_TOP - CONTENT_TOP_OFFSET;
	const donorsHeaderBottomInContent = donorsTopInContent + DONORS_HEADER_HEIGHT;
	const donorsFullBottomInContent = donorsHeaderBottomInContent + donorsContainerHeight;
	const expandedStage2ContentHeight =
		donorsFullBottomInContent + GOAL_TO_DONORS_GAP + GOAL_TEXT_HEIGHT + GOAL_BOTTOM_OFFSET;
	const expandedStage2ModalHeight = expandedStage2ContentHeight + CONTENT_TOP_OFFSET + MODAL_BORDER_COMPENSATION + 8;
	const [buttonMode, setButtonMode] = React.useState<1 | 2>(isGoalReached ? 2 : 1);
    const [isTextSwapped, setIsTextSwapped] = React.useState(isGoalReached);
	const [isStartingTileUpgrade, setIsStartingTileUpgrade] = React.useState(false);
	const [timeRemaining, setTimeRemaining] = React.useState(timeLeft);
	const territory = getLocalizedZone((tileData?.zone ?? mineData?.zone ?? 'WEST'), t);

	// Эффект для синхронизации timeRemaining с timeLeft
	React.useEffect(() => {
		setTimeRemaining(timeLeft);
	}, [timeLeft]);
	
	// Эффект для обновления таймера каждую секунду
	React.useEffect(() => {
		if (timeRemaining <= 0) return;
		
		const interval = setInterval(() => {
			setTimeRemaining(prev => {
				const newTime = Math.max(0, prev - 1);
				// Один раз при переходе на 0 (не на каждом тике при prev===0)
				if (prev > 0 && newTime === 0) {
					setTimeout(() => {
						if (currentGoalRef.current < maxGoalRef.current) {
							if (onOpenGoldContribution) {
								onOpenGoldContribution();
							}
						} else {
							onClose();
						}
					}, 500);
				}
				return newTime;
			});
		}, 1000);
		
		return () => clearInterval(interval);
	}, [timeRemaining, onOpenGoldContribution, onClose]);
	
	// Конвертируем секунды в часы/минуты/секунды
	const hours = Math.floor(timeRemaining / 3600);
	const minutes = Math.floor((timeRemaining % 3600) / 60);
	const seconds = timeRemaining % 60;
	
	React.useEffect(() => {
		if (!isGoalReached) return;
		setModalSizeStage(2);
		setDonorAnimPhase(2);
		setIsTextSwapped(true);
		setButtonMode(2);
	}, [isGoalReached]);

	const BASE_MODAL_HEIGHT = modalSizeStage === 0 ? COLLAPSED_MODAL_OUTER_HEIGHT : expandedStage2ModalHeight;
	const desiredScrollHeight = (BASE_MODAL_HEIGHT - 4) - CONTENT_TOP_OFFSET;
	const scrollPanelBottomPadding = 0;
	const availableScrollHeight = modalRenderedHeight - CONTENT_TOP_OFFSET - scrollPanelBottomPadding;
	const scrollPanelHeight = Math.min(desiredScrollHeight, Math.max(100, availableScrollHeight));

	const collapsedAnchorHeight =
		modalSizeStage === 0
			? scrollPanelHeight
			: (collapsedScrollPanelHeightRef.current ?? scrollPanelHeight);
	/** Низ панели на фиксированном отступе от низа контента модалки — высота растёт вверх */
	const scrollPanelBottom = modalRenderedHeight - CONTENT_TOP_OFFSET - collapsedAnchorHeight;
	const scrollContentMinHeight = Math.max(scrollPanelHeight, desiredScrollHeight);
	const scrollContentTopSpacer = Math.max(0, scrollContentMinHeight - desiredScrollHeight);
	const scrollInnerLayoutTransitions =
		modalSizeStage === 2 && !donationOpenedExpandedRef.current
			? { transition: SCROLL_CONTENT_SIZE_TRANSITION }
			: {};

	React.useLayoutEffect(() => {
		if (modalSizeStage === 0) {
			collapsedScrollPanelHeightRef.current = scrollPanelHeight;
		}
	}, [modalSizeStage, scrollPanelHeight]);

	// Свёрнутая модалка: всегда верх вьюпорта.
	React.useLayoutEffect(() => {
		const el = scrollViewportRef.current;
		if (!el || modalSizeStage !== 0) return;
		const snapTop = () => {
			el.scrollTop = 0;
		};
		snapTop();
		requestAnimationFrame(snapTop);
	}, [modalSizeStage]);

	// Пока растёт только вьюпорт (phase 0): каждый кадр прижимаем к низу — scrollHeight уже полный, clientHeight растёт.
	React.useLayoutEffect(() => {
		if (modalSizeStage !== 2 || donorAnimPhase !== 0) return;
		const el = scrollViewportRef.current;
		if (!el) return;
		const stickBottom = () => {
			const maxScroll = el.scrollHeight - el.clientHeight;
			if (maxScroll > 0) el.scrollTop = maxScroll;
		};
		stickBottom();
		let rafId = 0;
		let alive = true;
		const tick = () => {
			if (!alive || !el.isConnected) return;
			stickBottom();
			rafId = requestAnimationFrame(tick);
		};
		rafId = requestAnimationFrame(tick);
		return () => {
			alive = false;
			cancelAnimationFrame(rafId);
		};
	}, [modalSizeStage, donorAnimPhase]);

	// После появления шапки доноров — редкие изменения высоты вьюпорта через ResizeObserver.
	React.useEffect(() => {
		const el = scrollViewportRef.current;
		if (!el || modalSizeStage === 0 || donorAnimPhase === 0) {
			if (modalSizeStage === 0) scrollViewportPrevClientHRef.current = null;
			return;
		}
		const onViewportResize = () => {
			const h = el.clientHeight;
			const prev = scrollViewportPrevClientHRef.current;
			if (prev != null && h !== prev) {
				el.scrollTop = Math.max(0, el.scrollTop + prev - h);
			}
			scrollViewportPrevClientHRef.current = h;
		};
		scrollViewportPrevClientHRef.current = el.clientHeight;
		onViewportResize();
		const ro = new ResizeObserver(onViewportResize);
		ro.observe(el);
		return () => ro.disconnect();
	}, [modalSizeStage, donorAnimPhase]);

	// После появления доноров / смены списка — к низу (не привязываем к scrollPanelHeight: при росте вьюпорта работает ResizeObserver выше).
	React.useLayoutEffect(() => {
		const el = scrollViewportRef.current;
		if (!el || modalSizeStage === 0 || donorAnimPhase === 0) return;
		const snapBottom = () => {
			const maxScroll = el.scrollHeight - el.clientHeight;
			if (maxScroll > 0) el.scrollTop = maxScroll;
		};
		snapBottom();
		requestAnimationFrame(snapBottom);
	}, [modalSizeStage, donorAnimPhase, donorsContainerHeight, modalRenderedWidth]);

	// Сразу подставляем реальную высоту контента (иначе при открытии сразу в stage 2 после gold modal
	// modalRenderedHeight остаётся дефолтной ~438 → отрицательный scrollPanelBottom и ломается ScrollPanel).
	React.useLayoutEffect(() => {
		const el = modalContentRef.current;
		if (!el) return;
		// offsetHeight/offsetWidth — размеры layout, без масштаба предков. getBoundingClientRect()
		// во время modalPop (transform: scale на ModalContainer) даёт искажённые px; RO тогда не
		// перезапускает sync, пока не будет resize окна.
		const sync = () => {
			const h = el.offsetHeight;
			const w = el.offsetWidth;
			if (h > 0) setModalRenderedHeight(h);
			if (w > 0) setModalRenderedWidth(w);
		};
		sync();
		const ro = new ResizeObserver(() => sync());
		ro.observe(el);
		return () => ro.disconnect();
	}, [BASE_MODAL_HEIGHT, contributors.length]);

	React.useEffect(() => {
		return () => {
			if (donateSlideDelayTimeoutRef.current != null) {
				clearTimeout(donateSlideDelayTimeoutRef.current);
				donateSlideDelayTimeoutRef.current = null;
			}
		};
	}, []);

	const handleButtonClick = async () => {
		// Старт апгрейда с сервера до раскрытия (поток Contribute → Donation без TILE_UPGRADE в events).
		if (
			modalSizeStage === 0 &&
			donorAnimPhase === 0 &&
			awaitingTileUpgradeInit &&
			onStartTileUpgrade
		) {
			if (isStartingTileUpgrade) return;
			setIsStartingTileUpgrade(true);
			try {
				await onStartTileUpgrade();
			} catch {
				setIsStartingTileUpgrade(false);
				return;
			}
			setIsStartingTileUpgrade(false);
		}

		// Повторный клик во время анимации: не перезапускать таймеры — сразу финальное состояние и следующая модалка
		if (modalSizeStage !== 0 || donorAnimPhase > 0) {
			if (donateSlideDelayTimeoutRef.current != null) {
				clearTimeout(donateSlideDelayTimeoutRef.current);
				donateSlideDelayTimeoutRef.current = null;
			}
			setModalSizeStage(2);
			setDonorAnimPhase(2);
			setIsTextSwapped(true);
			setButtonMode(2);
			const el = scrollViewportRef.current;
			if (el) {
				const maxScroll = el.scrollHeight - el.clientHeight;
				if (maxScroll > 0) el.scrollTop = maxScroll;
			}
			onOpenGoldContribution?.();
			return;
		}

		const el = scrollViewportRef.current;
		if (el) {
			const maxScroll = el.scrollHeight - el.clientHeight;
			if (maxScroll > 0) el.scrollTop = maxScroll;
		}
		// Одним шагом — полная высота под обе части топ-доноров; шапка выезжает после окончания роста.
		setModalSizeStage(2);
		if (donateSlideDelayTimeoutRef.current != null) clearTimeout(donateSlideDelayTimeoutRef.current);
		donateSlideDelayTimeoutRef.current = setTimeout(() => {
			donateSlideDelayTimeoutRef.current = null;
			setDonorAnimPhase(1);
		}, DONATION_EXPAND_ANIMATION_MS);
	};

	const handleSecondContainerTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
		if (e.propertyName !== 'left') return;
		if (donorAnimPhase < 1) return;
		setDonorAnimPhase(2);
	};

    const handleThirdContainerTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName !== 'top') return;
        if (donorAnimPhase < 2) return;
        // После всех анимаций — запускаем своп текстов на кнопке и переключаем режим
        setIsTextSwapped(true);
        setButtonMode(2);
    };

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={BASE_MODAL_HEIGHT}
			heightTransitionDuration={0.5}
			animateAppear
			appearDurationMs={400}
			title={t('map/donation/title')}
			titleFontSize={titleFontSize}
		>
			<div ref={modalContentRef} style={{ position: 'absolute', inset: 0 }}>
				<ScrollPanel
					top={CONTENT_TOP_OFFSET}
					bottom={scrollPanelBottom}
					left={0}
					width={modalRenderedWidth}
					height={scrollPanelHeight}
					noBorder
					panelTransition={
						modalSizeStage === 2 && !donationOpenedExpandedRef.current
							? SCROLL_PANEL_SIZE_TRANSITION
							: undefined
					}
					viewportRef={scrollViewportRef}
				>
					{/* В потоке: спейсер сверху + блок высоты desiredScrollHeight задают scrollHeight; без flex-end */}
					<div
						style={{
							width: '100%',
							minHeight: scrollContentMinHeight,
							boxSizing: 'border-box',
							...scrollInnerLayoutTransitions,
						}}
					>
						<div
							style={{
								height: scrollContentTopSpacer,
								width: '100%',
								...scrollInnerLayoutTransitions,
							}}
							aria-hidden
						/>
						<div
							style={{
								height: desiredScrollHeight,
								position: 'relative',
								overflow: 'hidden',
								width: '100%',
								...scrollInnerLayoutTransitions,
							}}
						>
						<TimeWithBg top={70 - CONTENT_TOP_OFFSET} left={16} hours={hours} minutes={minutes} seconds={seconds} />
					<DetailedInfoWidget
						top={132 - CONTENT_TOP_OFFSET}
						left={16}
							tileData={tileData}
							mineData={mineData}
							isCapital={isCapital}
							language={language}
							infoBlocks={{
								count: 3,
								blocks: [
									{ topText: t('map/tile_info/level'), bottomText: String(currentLevel) },
									{ topText: t('map/tile_info/hp'), bottomText: String(currentHp ?? 0) },
									{ topText: t('map/tile_info/territory'), bottomText: territory },
								],
							}}
						/>
						<InnerContainer
							currentLevel={currentLevel}
							upgradeTime={upgradeTime}
							incomeBoost={incomeBoost}
							earningsBoost={earningsBoost}
							nextHp={nextHp}
							progress={progress}
							offsetTop={CONTENT_TOP_OFFSET}
						/>
						<SecondInnerContainer 
							moveRightSecond={donorAnimPhase >= 1} 
							moveDownThird={donorAnimPhase >= 2} 
							onSecondTransitionEnd={handleSecondContainerTransitionEnd}
							onThirdTransitionEnd={handleThirdContainerTransitionEnd}
							contributors={contributors}
							offsetTop={CONTENT_TOP_OFFSET}
						/>
						<GoalText currentGoal={currentGoal} maxGoal={maxGoal} />
					
						{/* Если цель достигнута - показываем текст, иначе - кнопку */}
						{isGoalReached ? (
							<div style={{
								position: 'absolute',
								bottom: BUTTON_BOTTOM_OFFSET,
								left: 16,
								width: 326,
								height: 48,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								padding: '0 12px',
								zIndex: 50,
							}}>
								{/* Stroke слой */}
								<div style={{
									...BoldTitle(),
									fontSize: 'calc(var(--font-size-button) + 2px)',
									textAlign: 'center',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									lineHeight: '1.2',
									color: 'transparent',
									WebkitTextStroke: `2.5px ${colors.black}`,
									textStroke: `2.5px ${colors.black}`,
									letterSpacing: '0px',
									position: 'absolute',
									top: 0,
									left: 0,
									right: 0,
									zIndex: 1,
								} as React.CSSProperties}>
									{language === 'ru' ? 'Золото собрано. Дождитесь завершения улучшения клетки' : 'Gold collected. Wait for upgrade completion time'}
								</div>
								{/* Fill слой */}
								<div style={{
									...BoldTitle(),
									fontSize: 'calc(var(--font-size-button) + 2px)',
									textAlign: 'center',
									whiteSpace: 'normal',
									wordWrap: 'break-word',
									lineHeight: '1.2',
									color: colors.white,
									WebkitTextStroke: '0 transparent',
									textStroke: '0 transparent',
									textShadow: 'none',
									letterSpacing: '0px',
									position: 'absolute',
									top: 0,
									left: 0,
									right: 0,
									zIndex: 2,
								} as React.CSSProperties}>
									{language === 'ru' ? 'Золото собрано. Дождитесь завершения улучшения клетки' : 'Gold collected. Wait for upgrade completion time'}
								</div>
							</div>
						) : (
							<button 
								type="button"
								disabled={buttonMode === 1 && isStartingTileUpgrade}
								onMouseDown={() => setIsPressed(true)}
								onMouseUp={() => setIsPressed(false)}
								onMouseLeave={() => setIsPressed(false)}
								onClick={buttonMode === 1 ? () => { void handleButtonClick(); } : onOpenGoldContribution}
								style={{
									position: 'absolute',
									bottom: BUTTON_BOTTOM_OFFSET,
									left: 16,
									width: 326,
									height: 48,
									borderRadius: 10,
									border: `1px solid ${colors.black}`,
									background: colors.blue_shadow,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									cursor: buttonMode === 1 && isStartingTileUpgrade ? 'wait' : 'pointer',
									opacity: buttonMode === 1 && isStartingTileUpgrade ? 0.85 : 1,
									overflow: 'hidden',
									outline: 'none',
									zIndex: 50,
								}}
							>
								{/* Второй слой (glare) */}
								<div style={{
									position: 'absolute',
									bottom: isPressed ? '-1px' : '3px',
									left: '-1px',
									width: 326,
									height: 44,
									borderRadius: 11,
									background: colors.blue_bright_container, // Самый светлый синий
									zIndex: 0.9,
									transition: 'bottom 0.1s ease-out',
								}} />
								
								{/* Третий слой с градиентом */}
								<div style={{
									position: 'absolute',
									bottom: isPressed ? '0px' : '4px',
									left: '-1px',
									width: 326,
									height: 56,
									borderRadius: 10,
									background: `linear-gradient(180deg, ${colors.blue_bright_container} 0%, ${colors.blue_bright_container} 15%, ${colors.blue_light_bright_container} 16%, ${colors.blue_light_bright_container} 100%)`,
									zIndex: 1,
									transition: 'bottom 0.1s ease-out',
								}}>
									{/* Внутренняя тень полукругом */}
									<div style={{
										position: 'absolute',
										top: 'calc(15% - 8px)',
										left: 0,
										width: '100%',
										height: 'calc(50% + 8px)',
										borderRadius: '0 0 0 0',
										background: `radial-gradient(ellipse at center top, ${colors.blue_elem_shadow_bright}80 0%, ${colors.blue_elem_shadow_bright}80 85%, transparent 86%)`,
										pointerEvents: 'none'
									}} />
								</div>
								
								{/* Тексты кнопки (два слоя), оба обрезаются границами кнопки */}
								<div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: 2 }}>
									{/* Стартовый текст (двухслойный) */}
									<>
										{/* Stroke слой */}
										<div style={{
											...BoldTitle(),
											fontSize: 'calc(var(--font-size-button) + 6px)',
											position: 'absolute',
											top: isTextSwapped ? 'calc(50% + 74px)' : '50%',
											left: '50%',
											transform: 'translate(-50%, -50%)',
											whiteSpace: 'nowrap',
											transition: 'top 1s ease-in-out, transform 1s ease-in-out',
											color: 'transparent',
											WebkitTextStroke: `2.5px ${colors.black}`,
											textStroke: `2.5px ${colors.black}`,
											letterSpacing: '0px',
											zIndex: 1,
										} as React.CSSProperties}>
										{t('map/donation/button_donate')}
									</div>
									{/* Fill слой */}
									<div style={{
										...BoldTitle(),
										fontSize: 'calc(var(--font-size-button) + 6px)',
										position: 'absolute',
										top: isTextSwapped ? 'calc(50% + 74px)' : '50%',
										left: '50%',
										transform: 'translate(-50%, -50%)',
										whiteSpace: 'nowrap',
										transition: 'top 1s ease-in-out, transform 1s ease-in-out',
										color: colors.white,
										WebkitTextStroke: '0 transparent',
										textStroke: '0 transparent',
										textShadow: 'none',
										letterSpacing: '0px',
										zIndex: 2,
									} as React.CSSProperties}>
										{t('map/donation/button_donate')}
										</div>
									</>
									
									{/* Новый текст (двухслойный) */}
									<>
										{/* Stroke слой */}
										<div style={{
											...BoldTitle(),
											fontSize: 'calc(var(--font-size-button) + 6px)',
											position: 'absolute',
											top: isTextSwapped ? '50%' : '-50px',
											left: '50%',
											transform: isTextSwapped ? 'translate(-50%, -50%)' : 'translateX(-50%)',
											whiteSpace: 'nowrap',
											transition: 'top 1s ease-in-out, transform 1s ease-in-out',
											color: 'transparent',
											WebkitTextStroke: `2.5px ${colors.black}`,
											textStroke: `2.5px ${colors.black}`,
											letterSpacing: '0px',
											zIndex: 1,
										} as React.CSSProperties}>
											{t('map/donation/button_invest')}
										</div>
										{/* Fill слой */}
										<div style={{
											...BoldTitle(),
											fontSize: 'calc(var(--font-size-button) + 6px)',
											position: 'absolute',
											top: isTextSwapped ? '50%' : '-50px',
											left: '50%',
											transform: isTextSwapped ? 'translate(-50%, -50%)' : 'translateX(-50%)',
											whiteSpace: 'nowrap',
											transition: 'top 1s ease-in-out, transform 1s ease-in-out',
											color: colors.white,
											WebkitTextStroke: '0 transparent',
											textStroke: '0 transparent',
											textShadow: 'none',
											letterSpacing: '0px',
											zIndex: 2,
										} as React.CSSProperties}>
											{t('map/donation/button_invest')}
										</div>
									</>
								</div>
							</button>
						)}
						</div>
					</div>
				</ScrollPanel>
			</div>
			
			{/* Уведомление */}
			{notification && typeof document !== 'undefined' && createPortal(
				<div style={{
					position: 'fixed',
					top: 110,
					left: 0,
					right: 0,
					zIndex: 1001,
					pointerEvents: 'none',
				}}>
					<NotifyBanner
						text={notification.text}
						palette={notification.palette}
						isVisible={true}
						onClose={onCloseNotification}
					/>
				</div>,
				document.body
			)}
		</ModalContainer>
	);
}

