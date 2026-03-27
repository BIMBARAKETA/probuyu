import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';
import type { CoalitionListItemResponse } from '../../../api/coalitions';
import { BoldTitle, SmallCursiveSubTitle, MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';
import Button from '../../../shared/widgets/active_elements/Button';
import pactIcon from '../../../assets/main_menu/pact.png';
import whiteflagIcon from '../../../assets/main_menu/whiteflag.png';
import attackIcon from '../../../assets/common/attack.png';

// Вспомогательные компоненты
function CoalitionContainer({ width, height, children }: { width: number; height: number; children?: ReactNode }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 0,
			left: '50%',
			transform: 'translateX(-50%)',
			width,
			height,
			background: colors.blue_bright_container,
			borderRadius: 12,
			border: `1px solid ${colors.black}`,
			overflow: 'hidden',
			zIndex: 2
		}}>
			{children}
		</div>
	);
}

function CoalitionGerb(): ReactElement {
	return (
		<img 
			src={gerbIcon} 
			alt="Gerb" 
			style={{
				position: 'absolute',
				top: 5,
				left: 26,
				width: 70,
				height: 84,
				transform: 'scale(1.1)',
				zIndex: 3
			}}
		/>
	);
}

function CoalitionTexts({ name, ownerName }: { name: string; ownerName: string }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 22,
			left: 112,
			width: 213,
			height: 50,
			background: 'transparent',
			zIndex: 4
		}}>
			<>
				<div style={{
					...BoldTitle(),
					marginBottom: 0,
					position: 'absolute',
					top: 0,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					color: 'transparent',
					WebkitTextStroke: `2.5px ${colors.black}`,
					textStroke: `2.5px ${colors.black}`,
					letterSpacing: '0.5px',
					zIndex: 1
				} as React.CSSProperties}>
					{name}
				</div>
				<div style={{
					...BoldTitle(),
					marginBottom: 0,
					position: 'absolute',
					top: 0,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					color: colors.white,
					letterSpacing: '0.5px',
					zIndex: 2
				} as React.CSSProperties}>
					{name}
				</div>
			</>
			
			<>
				<div style={{
					...SmallCursiveSubTitle(),
					WebkitTextStroke: `2.5px ${colors.blue_font}`,
					textStroke: `2.5px ${colors.blue_font}`,
					transform: 'translateY(-2px)',
					position: 'absolute',
					top: 28,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					color: 'transparent',
					letterSpacing: '0.5px',
					zIndex: 1
				} as React.CSSProperties}>
					{ownerName}
				</div>
				<div style={{
					...SmallCursiveSubTitle(),
					WebkitTextStroke: '0 transparent',
					textStroke: '0 transparent',
					textShadow: 'none',
					transform: 'translateY(-2px)',
					position: 'absolute',
					top: 28,
					left: 0,
					whiteSpace: 'nowrap',
					maxWidth: '100%',
					overflow: 'hidden',
					color: colors.white,
					letterSpacing: '0.5px',
					zIndex: 2
				} as React.CSSProperties}>
					{ownerName}
				</div>
			</>
		</div>
	);
}

function CoalitionInfoBlock({ leftLabel, leftValue, rightLabel, rightValue }: { leftLabel: string; leftValue: string; rightLabel: string; rightValue: string }): ReactElement {
	const width = 178.5;
	const height = 58;
	const totalWidth = width * 2 + 1;
	
	return (
		<div style={{
			position: 'absolute',
			bottom: 128,
			left: -1,
			width: totalWidth,
			height,
		}}>
			{/* Единый прямоугольник */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: totalWidth,
				height,
				background: colors.blue_container,
				border: `1px solid ${colors.blue_outline}`,
				zIndex: 43,
			}} />
			
			{/* Вертикальная линия по центру */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 1,
				height,
				background: colors.blue_outline,
				zIndex: 45,
			}} />
			
			{/* Горизонтальная линия снизу */}
			<div style={{
				position: 'absolute',
				bottom: -1,
				left: 0,
				width: totalWidth,
				height: 1,
				background: colors.blue_outline,
				zIndex: 45,
			}} />
			
			{/* Левая часть */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: 46,
			}}>
				{/* Label */}
				<div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
					<div style={{
						...SmallTextStroke(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{leftLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{leftLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
					} as React.CSSProperties}>
						{leftLabel}
					</div>
				</div>
				{/* Value */}
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1
					} as React.CSSProperties}>
						{leftValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 2
					} as React.CSSProperties}>
						{leftValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						visibility: 'hidden'
					} as React.CSSProperties}>
						{leftValue}
					</div>
				</div>
			</div>
			
			{/* Правая часть */}
			<div style={{
				position: 'absolute',
				top: 0,
				right: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: 46,
			}}>
				{/* Label */}
				<div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
					<div style={{
						...SmallTextStroke(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{rightLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{rightLabel}
					</div>
					<div style={{
						...SmallTextFill(),
						transform: 'translateY(-2px)',
					} as React.CSSProperties}>
						{rightLabel}
					</div>
				</div>
				{/* Value */}
				<div style={{ position: 'relative' }}>
					<div style={{
						...MediumValueTextStroke(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1
					} as React.CSSProperties}>
						{rightValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 2
					} as React.CSSProperties}>
						{rightValue}
					</div>
					<div style={{
						...MediumValueTextFill(),
						transform: 'translateY(-6px)',
						visibility: 'hidden'
					} as React.CSSProperties}>
						{rightValue}
					</div>
				</div>
			</div>
		</div>
	);
}

interface ViewCoalitionModalProps {
    coalition: CoalitionListItemResponse;
    onClose: () => void;
    onJoin: () => void;
    isOwnerWithCoalition?: boolean;
}

function formatTimeRemaining(seconds: number): string {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const secs = seconds % 60;
	
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ViewCoalitionModal({ coalition, onClose, onJoin, isOwnerWithCoalition = false }: ViewCoalitionModalProps): ReactElement {
    const { t, language } = useTranslation();
	const buttonTextFontSize = language === 'ru' ? 14 : 18;
	
	// Моковые таймеры для дипломатии
	const timeRemaining1 = 3600; // 1 час
	const timeRemaining2 = 7200; // 2 часа
	const timeRemaining3 = 1800; // 30 минут
    
    return (
        <>
            {/* Затемненный фон */}
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: 'calc(var(--vh, 1vh) * 100)',
                    background: 'rgba(0, 0, 0, 0.7)',
                    zIndex: 100
                }}
                onClick={onClose}
            />
            
            {/* Модальное окно без заголовка */}
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    position: 'fixed',
                    top: 156,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    bottom: 86,
                    width: 366,
                    background: colors.blue_dark_container,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderRadius: 10,
                    zIndex: 101
                }}
            >
                {/* Кнопка закрытия */}
                <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 110 }}>
                    <Button
                        text="X"
                        width={32}
                        height={32}
                        palette="red"
                        onClick={onClose}
                    />
                </div>

                {/* Контент модалки */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    overflowY: 'auto',
                    padding: '0 0 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                    pointerEvents: 'auto'
                } as React.CSSProperties}>
                    <style>{`
                        div::-webkit-scrollbar {
                            display: none;
                        }
                    `}</style>
                    
                    {/* Обертка для контейнеров коалиции */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, width: 358 }}>
                    {/* Первый контейнер - информация о коалиции */}
                    <div style={{ position: 'relative', width: 358, height: 287, marginBottom: 8 }}>
                        <CoalitionContainer width={358} height={287}>
                            <CoalitionGerb />
                            <CoalitionTexts 
                                name={coalition.name} 
                                ownerName={coalition.owner_name} 
                            />
                            <CoalitionInfoBlock
                                leftLabel={t('map/tile_info/level')}
                                leftValue="1"
                                rightLabel={t('coalitions_list/rank')}
                                rightValue="1"
                            />
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                width: '100%',
                                height: 127,
                                background: colors.blue_container,
                                zIndex: 1
                            }}>
                                <div style={{
                                    position: 'absolute',
                                    bottom: 11,
                                    left: 12,
                                    width: 334,
                                    height: 112,
                                    background: colors.blue_dark_container,
                                    borderRadius: 8,
                                    boxShadow: 'inset 0px 3px 0px rgba(0, 0, 0, 0.2)',
                                    padding: '0 12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-evenly',
                                    overflowY: 'auto',
                                    scrollbarWidth: 'none',
                                    zIndex: 2
                                }}>
                                    {/* Текст 1: Number of cells */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{
                                            fontSize: language === 'ru' ? 18 : 20,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 1
                                        }}>
                                            {t('coalitions_list/stats/cells')}: 30
                                        </div>
                                        <div style={{
                                            fontSize: language === 'ru' ? 18 : 20,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 2
                                        }}>
                                            {t('coalitions_list/stats/cells')}: 30
                                        </div>
                                        <div style={{ fontSize: language === 'ru' ? 18 : 20, opacity: 0 }}>{t('coalitions_list/stats/cells')}: 30</div>
                                    </div>
                                    
                                    {/* Текст 2: Number of mines */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{
                                            fontSize: language === 'ru' ? 18 : 20,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 1
                                        }}>
                                            {t('coalitions_list/stats/mines')}: 1/3
                                        </div>
                                        <div style={{
                                            fontSize: language === 'ru' ? 18 : 20,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 2
                                        }}>
                                            {t('coalitions_list/stats/mines')}: 1/3
                                        </div>
                                        <div style={{ fontSize: language === 'ru' ? 18 : 20, opacity: 0 }}>{t('coalitions_list/stats/mines')}: 1/3</div>
                                    </div>
                                    
                                    {/* Текст 3: Gold */}
                                    <div style={{ position: 'relative', flexShrink: 0 }}>
                                        <div style={{
                                            fontSize: language === 'ru' ? 18 : 20,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 1
                                        }}>
                                            {t('coalitions_list/stats/gold')}: 400
                                        </div>
                                        <div style={{
                                            fontSize: language === 'ru' ? 18 : 20,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            zIndex: 2
                                        }}>
                                            {t('coalitions_list/stats/gold')}: 400
                                        </div>
                                        <div style={{ fontSize: language === 'ru' ? 18 : 20, opacity: 0 }}>{t('coalitions_list/stats/gold')}: 400</div>
                                    </div>
                                </div>
                            </div>
                        </CoalitionContainer>
                    </div>
                    
                    {/* Второй контейнер - дипломатический статус */}
                    <div style={{ position: 'relative', width: 358, height: 328, marginBottom: 8 }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 358,
                            height: 328,
                            background: colors.blue_shadow,
                            border: `1px solid ${colors.black}`,
                            borderRadius: 12,
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: 44,
                                background: colors.blue_light_bright_container,
                                zIndex: 5
                            }} />
                            
                            <div style={{
                                position: 'absolute',
                                top: 12,
                                left: 16,
                                fontSize: 16,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.black}`,
                                WebkitTextStroke: `1px ${colors.black}`,
                                zIndex: 20
                            } as React.CSSProperties}>
                                {t('coalitions_list/status')}
                            </div>
                            
                            <div style={{
                                position: 'absolute',
                                top: 52,
                                left: '50%',
                                transform: 'translateX(-50%)',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 8,
                                width: 342,
                                pointerEvents: 'none'
                            }}>
                                <Button
                                    width={342}
                                    height={84}
                                    palette="darkblue"
                                    onClick={() => {}}
                                >
                                    <>
                                        <img src={attackIcon} alt="Attack" style={{
                                            position: 'absolute',
                                            left: 12,
                                            top: 24,
                                            width: 28,
                                            height: 28,
                                            zIndex: 13
                                        }} />
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/war')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/war')}
                                        </div>
                                        
                                        {/* Таймер - черный контур */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining1) })}
                                        </div>
                                        {/* Таймер - синяя заливка */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: colors.blue_font_outline,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining1) })}
                                        </div>
                                        
                                        <svg
                                            width="15" height="21" viewBox="0 0 15 21"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', zIndex: 11 }}
                                        >
                                            <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                        <svg
                                            width="11" height="17" viewBox="0 0 11 17"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', zIndex: 12 }}
                                        >
                                            <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                    </>
                                </Button>
                                <Button
                                    width={342}
                                    height={84}
                                    palette="darkblue"
                                    onClick={() => {}}
                                >
                                    <>
                                        <img src={pactIcon} alt="Pact" style={{
                                            position: 'absolute',
                                            left: 12,
                                            top: 24,
                                            width: 28,
                                            height: 28,
                                            zIndex: 13
                                        }} />
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/defense_pact')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/defense_pact')}
                                        </div>
                                        
                                        {/* Таймер - черный контур */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining2) })}
                                        </div>
                                        {/* Таймер - синяя заливка */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: colors.blue_font_outline,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining2) })}
                                        </div>
                                        
                                        <svg
                                            width="15" height="21" viewBox="0 0 15 21"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', zIndex: 11 }}
                                        >
                                            <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                        <svg
                                            width="11" height="17" viewBox="0 0 11 17"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', zIndex: 12 }}
                                        >
                                            <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                    </>
                                </Button>
                                <Button
                                    width={342}
                                    height={84}
                                    palette="darkblue"
                                    onClick={() => {}}
                                >
                                    <>
                                        <img src={whiteflagIcon} alt="White Flag" style={{
                                            position: 'absolute',
                                            left: 12,
                                            top: 24,
                                            width: 28,
                                            height: 28,
                                            zIndex: 13
                                        }} />
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/truce')}
                                        </div>
                                        <div style={{
                                            position: 'absolute',
                                            top: 8,
                                            left: 48,
                                            right: 40,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: buttonTextFontSize,
                                            lineHeight: '22px',
                                            color: colors.white,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word'
                                        }}>
                                            {t('coalitions_list/diplomacy/truce')}
                                        </div>
                                        
                                        {/* Таймер - черный контур */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: 'transparent',
                                            WebkitTextStroke: `2px ${colors.black}`,
                                            zIndex: 11,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining3) })}
                                        </div>
                                        {/* Таймер - синяя заливка */}
                                        <div style={{
                                            position: 'absolute',
                                            bottom: 12,
                                            left: 48,
                                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                            fontSize: 14,
                                            color: colors.blue_font_outline,
                                            WebkitTextStroke: '0 transparent',
                                            textShadow: 'none',
                                            zIndex: 12,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {t('coalitions_list/diplomacy/time_left', { time: formatTimeRemaining(timeRemaining3) })}
                                        </div>
                                        
                                        <svg
                                            width="15" height="21" viewBox="0 0 15 21"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 15, transform: 'translateY(-50%)', zIndex: 11 }}
                                        >
                                            <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                        <svg
                                            width="11" height="17" viewBox="0 0 11 17"
                                            style={{ position: 'absolute', top: 'calc(50% - 4px)', right: 17, transform: 'translateY(-50%)', zIndex: 12 }}
                                        >
                                            <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                                        </svg>
                                    </>
                                </Button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Третий контейнер - участники */}
                    <div style={{ position: 'relative', width: 358, height: 380, marginBottom: 8 }}>
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: 358,
                            height: 380,
                            background: colors.blue_shadow,
                            border: `1px solid ${colors.black}`,
                            borderRadius: 12,
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: 62,
                                background: colors.blue_light_bright_container,
                                zIndex: 5
                            }} />
                                
                            <div style={{
                                position: 'absolute',
                                top: 14,
                                left: 16,
                                fontSize: 14,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: colors.blue_font_outline,
                                textShadow: `0px 1px 0px ${colors.black}`,
                                WebkitTextStroke: `1px ${colors.black}`,
                                zIndex: 20
                            } as React.CSSProperties}>
                                {t('coalitions_list/participants')}
                            </div>
                            
                            <div style={{
                                position: 'absolute',
                                top: 30,
                                left: 16,
                                fontSize: 16,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: 'transparent',
                                WebkitTextStroke: `2px ${colors.black}`,
                                zIndex: 20
                            }}>
                                {coalition.members_count || 0}
                            </div>
                            <div style={{
                                position: 'absolute',
                                top: 30,
                                left: 16,
                                fontSize: 16,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                color: colors.white,
                                WebkitTextStroke: '0 transparent',
                                textShadow: 'none',
                                zIndex: 21
                            }}>
                                {coalition.members_count || 0}
                            </div>
                                
                            <div style={{
                                position: 'absolute',
                                top: 13,
                                right: 16,
                                zIndex: 22
                            }}>
                                <Button
                                    width={101}
                                    height={36}
                                    palette="green"
                                    onClick={onJoin}
                                    text={t('coalitions/modal_join/button_join')}
                                    fontSize={language === 'ru' ? 12 : 20}
                                />
                                
                                {/* Оверлей для неактивной кнопки */}
                                {isOwnerWithCoalition && (
                                    <div style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: 101,
                                        height: 36,
                                        background: 'rgba(0, 0, 0, 0.5)',
                                        borderRadius: 10,
                                        pointerEvents: 'all',
                                        cursor: 'not-allowed',
                                        zIndex: 50
                                    }} />
                                )}
                            </div>
                            
                            <div style={{
                                position: 'absolute',
                                top: 62,
                                left: 0,
                                width: 358,
                                height: 318,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: colors.white,
                                fontFamily: 'Bowlby One SC, cursive, sans-serif',
                                fontSize: 14
                            }}>
                                {t('coalitions_list/loading')}...
                            </div>
                        </div>
                    </div>
                    </div>
                </div>
            </div>
        </>
    );
}

