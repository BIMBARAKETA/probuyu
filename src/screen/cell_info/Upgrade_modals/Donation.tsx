import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { DonationThinText, BoldTitle, SmallCursiveSubTitle } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TimeWithBg } from '../../../shared/widgets/status';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';
import top1don from '../../../assets/profile_photos/top1don.jpg';
import top2don from '../../../assets/profile_photos/top2don.jpg';
import top3don from '../../../assets/profile_photos/top3don.jpg';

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
	incomeBoost?: number;
	autoRegen?: number;
	progress?: number;
	currentGoal?: number;
	maxGoal?: number;
	timeLeft?: number; // Время в секундах до завершения улучшения
	isActiveUpgrade?: boolean; // Флаг, что это активное улучшение (для изменения текста кнопки)
	onOpenGoldContribution?: () => void;
}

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
			...DonationThinText(),
			flexShrink: 0,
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
			...DonationThinText(),
			flexShrink: 0,
		} as React.CSSProperties}>
			{currentLevel + 1} lvl
		</div>
		</div>
	);
}

// Внутренний контейнер
function InnerContainer({ currentLevel, upgradeTime, incomeBoost, autoRegen, progress }: { currentLevel: number; upgradeTime: string; incomeBoost: number; autoRegen: number; progress: number }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 132,
			left: 16,
			width: 326,
			height: 186,
			background: colors.blue_light_bright_container,
			borderRadius: 11,
			border: `1px solid ${colors.black}`,
			zIndex: 40,
		}}>
			<LevelProgressContainer currentLevel={currentLevel} progress={progress} />
			<AdditionalRectangle upgradeTime={upgradeTime} incomeBoost={incomeBoost} autoRegen={autoRegen} />
		</div>
	);
}

// Текст "future bonuses:"
function FutureBonusesText(): ReactElement {
	return (
		<div style={{
			...BoldTitle(),
			fontSize: 20,
			letterSpacing: '-1px',
			position: 'absolute',
			top: 12,
			left: 12,
			color: colors.blue_font_outline,
			WebkitTextStroke: `1px ${colors.blue_font}`,
			textStroke: `1px ${colors.blue_font}`,
			zIndex: 80,
		} as React.CSSProperties}>
			future bonuses:
		</div>
	);
}

// Текст "Upgrade Time"
function UpgradeTimeText({ time }: { time: string }): ReactElement {
	return (
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 46,
			left: 12,
			zIndex: 80,
		} as React.CSSProperties}>
			Upgrade Time: {time}
		</div>
	);
}

// Текст "Income Boost"
function IncomeBoostText({ boost }: { boost: number }): ReactElement {
	return (
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 72,
			left: 12,
			zIndex: 80,
		} as React.CSSProperties}>
			Income Boost: {boost}%
		</div>
	);
}

// Текст "Auto-Regen"
function AutoRegenText({ regen }: { regen: number }): ReactElement {
	return (
		<div style={{
			...DonationThinText(),
			position: 'absolute',
			top: 98,
			left: 12,
			zIndex: 80,
		} as React.CSSProperties}>
			Auto-Regen: {regen} HP/min
		</div>
	);
}

// Дополнительный прямоугольник
function AdditionalRectangle({ upgradeTime, incomeBoost, autoRegen }: { upgradeTime: string; incomeBoost: number; autoRegen: number }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 186 - 134 - 2, // Позиционируем от низа внутреннего контейнера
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
			<IncomeBoostText boost={incomeBoost} />
			<AutoRegenText regen={autoRegen} />
		</div>
	);
}

// Текст Goal без фона
function GoalText({ currentGoal, maxGoal }: { currentGoal: number; maxGoal: number }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			bottom: 80,
			left: 16,
			display: 'flex',
			alignItems: 'center',
			gap: 0,
			zIndex: 50,
		}}>
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '-1px',
				whiteSpace: 'nowrap',
			} as React.CSSProperties}>
				Goal: {currentGoal}/{maxGoal}
			</div>
			<div style={{
				width: 20,
				height: 20,
				backgroundImage: `url(${coinIcon})`,
				backgroundSize: 'contain',
				backgroundRepeat: 'no-repeat',
				backgroundPosition: 'center',
				transform: 'translateY(0px) translateX(6px)',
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
}: { 
    moveRightSecond: boolean; 
    moveDownThird: boolean; 
    onSecondTransitionEnd: (e: React.TransitionEvent<HTMLDivElement>) => void; 
    onThirdTransitionEnd: (e: React.TransitionEvent<HTMLDivElement>) => void;
}): ReactElement {
    return (
        // Невидимая обёртка-маска
        <div style={{
            position: 'absolute',
            top: 334,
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
                top: moveDownThird ? 44 : -179,
                left: 0,
                width: 326,
                height: 176,
                background: colors.blue_shadow,
                border: `1px solid ${colors.black}`,
                borderTop: 'none',
                borderRadius: '0 0 11px 11px',
                zIndex: 0,
                transition: 'top 0.5s ease-in-out',
                overflowY: 'auto',
                overflowX: 'hidden'
            }} onTransitionEnd={(e) => { if (e.propertyName === 'top') onThirdTransitionEnd(e); }}>
                {/* Внутренний прямоугольник 310x62 */}
                <div style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    width: 310,
                    height: 62,
                    background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
                    borderRadius: 8,
                    boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
                    border: `1px solid ${colors.black}`,
                    overflow: 'hidden'
                }}>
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

                    {/* Текст name (top:9, left:100) как у list of top donors */}
                    <div style={{
                        ...DonationThinText(),
                        position: 'absolute',
                        top: 12,
                        left: 100,
                        textTransform: 'none',
                        fontSize: 20
                    } as React.CSSProperties}>
                        name
                    </div>

                    {/* Текст owner (top:29, left:100) как синий текст в инфомодале, но на 2px больше */}
                    <div style={{
                        ...SmallCursiveSubTitle({}),
                        position: 'absolute',
                        top: 26,
                        left: 100,
                        fontSize: 18
                    } as React.CSSProperties}>
                        owner
                    </div>

                    {/* Внутренний прямоугольник 45x40 (top:8, right:12) */}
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
                        {/* Coin 26x26 (vertically centered, left: -13) */}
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
                            transform: 'translateY(-50%)'
                        }} />
                        {/* Текст справа внутри, размер на 2 меньше чем у list donors */}
                        <div style={{
                            ...DonationThinText(),
                            fontSize: 13,
                            textTransform: 'none'
                        } as React.CSSProperties}>
                            50
                        </div>
                    </div>

                    {/* Золотой круглый прямоугольник 36x36 (top:10, left:10) */}
                    <div style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        width: 36,
                        height: 36,
                        background: `linear-gradient(180deg, ${colors.gold_bright_grad} 0%, ${colors.gold_dark_grad} 100%)`,
                        border: `2px solid ${colors.blue_elem_shadow_bright}`,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <div style={{
                            width: 32,
                            height: 32,
                            background: colors.gold,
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
                            } as React.CSSProperties}>1</div>
                        </div>
                    </div>

                    {/* Квадрат с фото 36x36 (top:10, left:54) */}
                    <div style={{
                        position: 'absolute',
                        top: 10,
                        left: 54,
                        width: 36,
                        height: 36,
                        border: `2px solid ${colors.blue_elem_shadow_bright}`,
                        borderRadius: 10,
                        backgroundImage: `url(${top1don})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                    }} />
                </div>

                {/* Внутренний прямоугольник 310x62 (копия, top:78) */}
                <div style={{
                    position: 'absolute',
                    top: 78,
                    left: 8,
                    width: 310,
                    height: 62,
                    background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
                    borderRadius: 8,
                    boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
                    border: `1px solid ${colors.black}`,
                    overflow: 'hidden'
                }}>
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

                    {/* Текст name (top:12, left:100) */}
                    <div style={{
                        ...DonationThinText(),
                        position: 'absolute',
                        top: 12,
                        left: 100,
                        textTransform: 'none',
                        fontSize: 20
                    } as React.CSSProperties}>
                        name
                    </div>

                    {/* Текст owner (top:26, left:100) */}
                    <div style={{
                        ...SmallCursiveSubTitle({}),
                        position: 'absolute',
                        top: 26,
                        left: 100,
                        fontSize: 18
                    } as React.CSSProperties}>
                        owner
                    </div>

                    {/* Внутренний прямоугольник 45x40 (top:8, right:12) */}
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
                        {/* Coin 26x26 (vertically centered, left: -13) */}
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
                            transform: 'translateY(-50%)'
                        }} />
                        {/* Текст справа внутри */}
                        <div style={{
                            ...DonationThinText(),
                            fontSize: 13,
                            textTransform: 'none'
                        } as React.CSSProperties}>
                            50
                        </div>
                    </div>

                    {/* Серебряный круглый прямоугольник 36x36 (top:10, left:10) */}
                    <div style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        width: 36,
                        height: 36,
                        background: `linear-gradient(180deg, ${colors.silver_bright_grad} 0%, ${colors.silver_dark_grad} 100%)`,
                        border: `2px solid ${colors.blue_elem_shadow_bright}`,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <div style={{
                            width: 32,
                            height: 32,
                            background: colors.silver,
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
                            } as React.CSSProperties}>2</div>
                        </div>
                    </div>

                    {/* Квадрат с фото 36x36 (top:10, left:54) */}
                    <div style={{
                        position: 'absolute',
                        top: 10,
                        left: 54,
                        width: 36,
                        height: 36,
                        border: `2px solid ${colors.blue_elem_shadow_bright}`,
                        borderRadius: 10,
                        backgroundImage: `url(${top2don})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                    }} />
                </div>

                {/* Внутренний прямоугольник 310x62 (копия, top:148) */}
                <div style={{
                    position: 'absolute',
                    top: 148,
                    left: 8,
                    width: 310,
                    height: 62,
                    background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`,
                    borderRadius: 8,
                    boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
                    border: `1px solid ${colors.black}`,
                    overflow: 'hidden'
                }}>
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

                    {/* Текст name (top:12, left:100) */}
                    <div style={{
                        ...DonationThinText(),
                        position: 'absolute',
                        top: 12,
                        left: 100,
                        textTransform: 'none',
                        fontSize: 20
                    } as React.CSSProperties}>
                        name
                    </div>

                    {/* Текст owner (top:26, left:100) */}
                    <div style={{
                        ...SmallCursiveSubTitle({}),
                        position: 'absolute',
                        top: 26,
                        left: 100,
                        fontSize: 18
                    } as React.CSSProperties}>
                        owner
                    </div>

                    {/* Внутренний прямоугольник 45x40 (top:8, right:12) */}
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
                        {/* Coin 26x26 (vertically centered, left: -13) */}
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
                            transform: 'translateY(-50%)'
                        }} />
                        {/* Текст справа внутри */}
                        <div style={{
                            ...DonationThinText(),
                            fontSize: 13,
                            textTransform: 'none'
                        } as React.CSSProperties}>
                            50
                        </div>
                    </div>

                    {/* Бронзовый круглый прямоугольник 36x36 (top:10, left:10) */}
                    <div style={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        width: 36,
                        height: 36,
                        background: `linear-gradient(180deg, ${colors.bronze_bright_grad} 0%, ${colors.bronze_dark_grad} 100%)`,
                        border: `2px solid ${colors.blue_elem_shadow_bright}`,
                        borderRadius: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <div style={{
                            width: 32,
                            height: 32,
                            background: colors.bronze,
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
                            } as React.CSSProperties}>3</div>
                        </div>
                    </div>

                    {/* Квадрат с фото 36x36 (top:10, left:54) */}
                    <div style={{
                        position: 'absolute',
                        top: 10,
                        left: 54,
                        width: 36,
                        height: 36,
                        border: `2px solid ${colors.blue_elem_shadow_bright}`,
                        borderRadius: 10,
                        backgroundImage: `url(${top3don})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat'
                    }} />
                </div>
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
			<div style={{
				...DonationThinText(),
				position: 'absolute',
				top: 12,
				left: 16,
			} as React.CSSProperties}>
				list of top donors
			</div>
            </div>
        </div>
    );
}

export default function TileModalDonation({ onClose, currentLevel = 1, upgradeTime = '1h', incomeBoost = 10, autoRegen = 100, progress = 0, currentGoal = 100, maxGoal = 1000, timeLeft = 0, isActiveUpgrade = false, onOpenGoldContribution }: TileModalDonationProps): ReactElement {
	const [isPressed, setIsPressed] = React.useState(false);
	const [isExpanded, setIsExpanded] = React.useState(false);
	const [isSecondContainerMovingRight, setIsSecondContainerMovingRight] = React.useState(false);
	const [isThirdContainerMovingDown, setIsThirdContainerMovingDown] = React.useState(false);
    const [buttonMode, setButtonMode] = React.useState<1 | 2>(1);
    const [isTextSwapped, setIsTextSwapped] = React.useState(false);
	const [timeRemaining, setTimeRemaining] = React.useState(timeLeft);

	// Эффект для синхронизации timeRemaining с timeLeft
	React.useEffect(() => {
		setTimeRemaining(timeLeft);
	}, [timeLeft]);
	
	// Эффект для обновления таймера каждую секунду
	React.useEffect(() => {
		if (timeRemaining <= 0) return;
		
		const interval = setInterval(() => {
			setTimeRemaining(prev => Math.max(0, prev - 1));
		}, 1000);
		
		return () => clearInterval(interval);
	}, [timeRemaining]);
	
	// Конвертируем секунды в часы/минуты/секунды
	const hours = Math.floor(timeRemaining / 3600);
	const minutes = Math.floor((timeRemaining % 3600) / 60);
	const seconds = timeRemaining % 60;

	const handleButtonClick = () => {
    	setIsExpanded(true);
    	// После растяжения модалки запускаем горизонтальное смещение второго контейнера (без вертикального этапа)
    	setTimeout(() => {
    		setIsSecondContainerMovingRight(true);
    	}, 500);
    };

	const handleSecondContainerTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
		if (e.propertyName !== 'left') return;
		if (!isSecondContainerMovingRight) return;
		// Когда второй контейнер закончил смещение вправо — запускаем третий
		setIsThirdContainerMovingDown(true);
	};

    const handleThirdContainerTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
        if (e.propertyName !== 'top') return;
        if (!isThirdContainerMovingDown) return;
        // После всех анимаций — запускаем своп текстов на кнопке и переключаем режим
        setIsTextSwapped(true);
        setButtonMode(2);
    };

	return (
		<ModalContainer onClose={onClose} width={358} height={isExpanded ? 678 : 442} heightTransitionDuration={0.5} animateAppear appearDurationMs={400} title="Donation">
			<TimeWithBg top={70} left={16} hours={hours} minutes={minutes} seconds={seconds} />
			<InnerContainer currentLevel={currentLevel} upgradeTime={upgradeTime} incomeBoost={incomeBoost} autoRegen={autoRegen} progress={progress} />
			<GoalText currentGoal={currentGoal} maxGoal={maxGoal} />
		<SecondInnerContainer 
                moveRightSecond={isSecondContainerMovingRight} 
                moveDownThird={isThirdContainerMovingDown} 
                onSecondTransitionEnd={handleSecondContainerTransitionEnd}
                onThirdTransitionEnd={handleThirdContainerTransitionEnd}
            />
			
			{/* Кнопка Start Funding (синяя) */}
			<button 
				onMouseDown={() => setIsPressed(true)}
				onMouseUp={() => setIsPressed(false)}
				onMouseLeave={() => setIsPressed(false)}
				onClick={buttonMode === 1 ? handleButtonClick : onOpenGoldContribution}
				style={{
					position: 'absolute',
					bottom: 16,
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
				{/* Стартовый текст: базово по центру; после свопа уходит вниз на 74px */}
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: isTextSwapped ? 'calc(50% + 74px)' : '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					whiteSpace: 'nowrap',
					transition: 'top 1s ease-in-out, transform 1s ease-in-out',
				} as React.CSSProperties}>
					{isActiveUpgrade ? 'upgrade' : 'start funding'}
				</div>
				{/* Новый текст: базово top:-50 (выше кнопки), затем в центр */}
				<div style={{
					...DonationThinText(),
					position: 'absolute',
					top: isTextSwapped ? '50%' : '-50px',
					left: '50%',
					transform: isTextSwapped ? 'translate(-50%, -50%)' : 'translateX(-50%)',
					whiteSpace: 'nowrap',
                    transition: 'top 1s ease-in-out, transform 1s ease-in-out',
				} as React.CSSProperties}>
					invest
				</div>
				</div>
			</button>
		</ModalContainer>
	);
}

