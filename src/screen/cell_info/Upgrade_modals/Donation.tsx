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
const FUTURE_BONUSES_TOP_INNER = 186 - 134 - 2;
const FUTURE_BONUSES_HEIGHT = 134;
const DONORS_CONTAINER_GAP = 8;
const DONORS_CONTAINER_TOP = INNER_CONTAINER_TOP + FUTURE_BONUSES_TOP_INNER + FUTURE_BONUSES_HEIGHT + DONORS_CONTAINER_GAP;
const GOAL_TO_DONORS_GAP = 12;
const GOAL_TEXT_HEIGHT = 20;
const GOAL_BOTTOM_OFFSET = 76;
const BUTTON_BOTTOM_OFFSET = 16;
const DONORS_HEADER_HEIGHT = 44;
const MODAL_BORDER_COMPENSATION = 4;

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
	return (
		<div style={{
			position: 'absolute',
			top: INNER_CONTAINER_TOP - offsetTop,
			left: 16,
			width: 326,
			height: 186,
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
	return (
		<div style={{
			position: 'absolute',
			top: FUTURE_BONUSES_TOP_INNER,
			left: 0,
			width: 324,
			height: 134,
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
            left: 15,
            width: 328,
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
	const [expandStage, setExpandStage] = React.useState<0 | 1 | 2>(isGoalReached ? 2 : 0);

	const modalContentRef = React.useRef<HTMLDivElement>(null);
	const scrollContentRef = React.useRef<HTMLDivElement>(null);
	const autoScrollRafRef = React.useRef<number | null>(null);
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
	// Stage 1: modal grows only to fit donors header ("upper part").
	const expandedStage1ContentHeight =
		donorsHeaderBottomInContent + GOAL_TO_DONORS_GAP + GOAL_TEXT_HEIGHT + GOAL_BOTTOM_OFFSET;
	const expandedStage1ModalHeight = expandedStage1ContentHeight + CONTENT_TOP_OFFSET + MODAL_BORDER_COMPENSATION + 8;
	// Stage 2: modal grows further to fit full donors list.
	const expandedStage2ContentHeight =
		donorsFullBottomInContent + GOAL_TO_DONORS_GAP + GOAL_TEXT_HEIGHT + GOAL_BOTTOM_OFFSET;
	const expandedStage2ModalHeight = expandedStage2ContentHeight + CONTENT_TOP_OFFSET + MODAL_BORDER_COMPENSATION + 8;
	const [isSecondContainerMovingRight, setIsSecondContainerMovingRight] = React.useState(isGoalReached);
	const [isThirdContainerMovingDown, setIsThirdContainerMovingDown] = React.useState(isGoalReached);
    const [buttonMode, setButtonMode] = React.useState<1 | 2>(isGoalReached ? 2 : 1);
    const [isTextSwapped, setIsTextSwapped] = React.useState(isGoalReached);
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
				// Когда таймер достигает 0
				if (newTime === 0) {
					setTimeout(() => {
						if (currentGoal < maxGoal) {
							// Цель не достигнута - открываем модалку взноса
							if (onOpenGoldContribution) {
								onOpenGoldContribution();
							}
						} else {
							// Цель достигнута - закрываем модалку (улучшение завершено)
							onClose();
						}
					}, 500); // Небольшая задержка для плавного перехода
				}
				return newTime;
			});
		}, 1000);
		
		return () => clearInterval(interval);
	}, [timeRemaining, currentGoal, maxGoal, onOpenGoldContribution, onClose]);
	
	// Конвертируем секунды в часы/минуты/секунды
	const hours = Math.floor(timeRemaining / 3600);
	const minutes = Math.floor((timeRemaining % 3600) / 60);
	const seconds = timeRemaining % 60;
	
	React.useEffect(() => {
		if (!isGoalReached) return;
		setExpandStage(2);
		setIsSecondContainerMovingRight(true);
		setIsThirdContainerMovingDown(true);
		setIsTextSwapped(true);
		setButtonMode(2);
	}, [isGoalReached]);

	const BASE_MODAL_HEIGHT =
		expandStage === 0
			? 725
			: expandStage === 1
				? expandedStage1ModalHeight
				: expandedStage2ModalHeight;
	const desiredScrollHeight = (BASE_MODAL_HEIGHT - 4) - CONTENT_TOP_OFFSET;
	const scrollPanelBottomPadding = 0;
	const availableScrollHeight = modalRenderedHeight - CONTENT_TOP_OFFSET - scrollPanelBottomPadding;
	const scrollPanelHeight = Math.min(desiredScrollHeight, Math.max(100, availableScrollHeight));

	React.useEffect(() => {
		const el = modalContentRef.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			setModalRenderedHeight(entry.contentRect.height);
			setModalRenderedWidth(entry.contentRect.width);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const startAutoScrollToBottom = React.useCallback((durationMs: number = 520) => {
		if (autoScrollRafRef.current !== null) {
			window.cancelAnimationFrame(autoScrollRafRef.current);
			autoScrollRafRef.current = null;
		}

		const container = scrollContentRef.current?.parentElement as HTMLDivElement | null;
		if (!container) return;
		const startScrollTop = container.scrollTop;
		const startedAt = performance.now();
		const step = (now: number) => {
			const activeContainer = scrollContentRef.current?.parentElement as HTMLDivElement | null;
			if (!activeContainer) return;

			const progress = Math.min(1, (now - startedAt) / durationMs);
			// Recalculate on each frame because modal height/content can change during animation.
			const maxScrollTop = Math.max(0, activeContainer.scrollHeight - activeContainer.clientHeight);
			activeContainer.scrollTop = startScrollTop + (maxScrollTop - startScrollTop) * progress;

			if (progress < 1) {
				autoScrollRafRef.current = window.requestAnimationFrame(step);
				return;
			}
			autoScrollRafRef.current = null;
		};

		autoScrollRafRef.current = window.requestAnimationFrame(step);
	}, []);

	React.useEffect(() => {
		return () => {
			if (autoScrollRafRef.current !== null) {
				window.cancelAnimationFrame(autoScrollRafRef.current);
				autoScrollRafRef.current = null;
			}
		};
	}, []);

	const handleButtonClick = () => {
    	// Stage 1: expand modal by donors header height.
		setExpandStage(1);
    	setIsSecondContainerMovingRight(true);
		startAutoScrollToBottom(520);
    };

	const handleSecondContainerTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
		if (e.propertyName !== 'left') return;
		if (!isSecondContainerMovingRight) return;
		// Stage 2: expand modal further and reveal lower donors container in sync.
		setExpandStage(2);
		setIsThirdContainerMovingDown(true);
		// Start a separate smooth scroll for the entire second stage.
		window.requestAnimationFrame(() => {
			startAutoScrollToBottom(620);
		});
	};

    const handleThirdContainerTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName !== 'top') return;
        if (!isThirdContainerMovingDown) return;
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
					left={0}
					width={modalRenderedWidth}
					height={scrollPanelHeight}
					noBorder
				>
					<div ref={scrollContentRef} style={{ position: 'relative', height: desiredScrollHeight, overflow: 'hidden' }}>
						<TimeWithBg top={70 - CONTENT_TOP_OFFSET} left={16} hours={hours} minutes={minutes} seconds={seconds} />
						<DetailedInfoWidget
							top={132 - CONTENT_TOP_OFFSET}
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
							moveRightSecond={isSecondContainerMovingRight} 
							moveDownThird={isThirdContainerMovingDown} 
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
								onMouseDown={() => setIsPressed(true)}
								onMouseUp={() => setIsPressed(false)}
								onMouseLeave={() => setIsPressed(false)}
								onClick={buttonMode === 1 ? handleButtonClick : onOpenGoldContribution}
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
									cursor: 'pointer',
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
											{isActiveUpgrade ? t('map/donation/button_donate') : t('map/donation/button_start_funding')}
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
											{isActiveUpgrade ? t('map/donation/button_donate') : t('map/donation/button_start_funding')}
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

