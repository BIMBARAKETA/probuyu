import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';
import { BoldTitle, SmallTextStroke, SmallTextFill, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';

interface DiplomacyInfoPactProps {
    onClose: () => void;
    coalitionName: string;
    ownerName: string;
    timeLeft: string;
}

export default function DiplomacyInfoPact({ onClose, coalitionName, ownerName, timeLeft }: DiplomacyInfoPactProps): ReactElement {
    const { t, language } = useTranslation();
    const isRussian = language === 'ru';
    const titleFontSize = language === 'ru' ? 22 : 24;
    const titleLineHeight = language === 'ru' ? '24px' : '28px';

    return (
        <ModalContainer width={358} height={490} title={t('coalitions_list/diplomacy_modal/title')} titleFontSize={titleFontSize} titleLineHeight={titleLineHeight} onClose={onClose} animateAppear>
            {/* Текст времени - двухслойный */}
            <>
                {/* Контур (stroke) */}
                <div style={{
                    position: 'absolute',
                    top: 62,
                    left: 16,
                    fontFamily: 'Bowlby One SC, cursive, sans-serif',
                    fontSize: 16,
                    color: 'transparent',
                    WebkitTextStroke: `2px ${colors.black}`,
                    textStroke: `2px ${colors.black}`,
                    zIndex: 20,
                    whiteSpace: 'nowrap'
                } as React.CSSProperties}>
                    {timeLeft} minutes left
                </div>
                {/* Заливка (fill) */}
                <div style={{
                    position: 'absolute',
                    top: 62,
                    left: 16,
                    fontFamily: 'Bowlby One SC, cursive, sans-serif',
                    fontSize: 16,
                    color: colors.white,
                    WebkitTextStroke: '0 transparent',
                    textStroke: '0 transparent',
                    textShadow: 'none',
                    zIndex: 21,
                    whiteSpace: 'nowrap'
                } as React.CSSProperties}>
                    {timeLeft} minutes left
                </div>
            </>

            {/* Контейнер коалиции */}
            <div style={{
                position: 'absolute',
                top: 102,
                left: 16,
                width: 326,
                height: 152,
                background: colors.blue_bright_container,
                borderRadius: 12,
                border: `2px solid ${colors.black}`,
                overflow: 'hidden',
                zIndex: 2
            }}>
                {/* Герб */}
                <img 
                    src={gerbIcon} 
                    alt="Gerb" 
                    style={{
                        position: 'absolute',
                        top: 5,
                        left: 26,
                        width: 60,
                        height: 72,
                        transform: 'scale(1.1)',
                        zIndex: 3
                    }}
                />

                {/* Тексты (название и владелец) */}
                <div style={{
                    position: 'absolute',
                    top: 22,
                    left: 112,
                    width: 213,
                    height: 50,
                    background: 'transparent',
                    zIndex: 4
                }}>
                    {/* Название коалиции - двухслойное */}
                    <>
                        <div style={{
                            ...BoldTitle(),
                            marginBottom: 0,
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            fontSize: 24,
                            whiteSpace: 'nowrap',
                            maxWidth: '100%',
                            overflow: 'hidden',
                            color: 'transparent',
                            WebkitTextStroke: `2.5px ${colors.black}`,
                            textStroke: `2.5px ${colors.black}`,
                            letterSpacing: '0.5px',
                            zIndex: 1
                        } as React.CSSProperties}>
                            {coalitionName}
                        </div>
                        <div style={{
                            ...BoldTitle(),
                            marginBottom: 0,
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            fontSize: 24,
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
                            {coalitionName}
                        </div>
                    </>
                    
                    {/* Имя владельца - двухслойное */}
                    <>
                        <div style={{
                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                            fontSize: 18,
                            lineHeight: '18px',
                            padding: 0,
                            margin: 0,
                            WebkitTextStroke: `2.5px ${colors.blue_font}`,
                            textStroke: `2.5px ${colors.blue_font}`,
                            position: 'absolute',
                            top: 28,
                            left: 0,
                            whiteSpace: 'nowrap',
                            color: 'transparent',
                            zIndex: 1
                        } as React.CSSProperties}>
                            {ownerName}
                        </div>
                        <div style={{
                            fontFamily: 'Bowlby One SC, cursive, sans-serif',
                            fontSize: 18,
                            lineHeight: '18px',
                            padding: 0,
                            margin: 0,
                            WebkitTextStroke: '0 transparent',
                            textStroke: '0 transparent',
                            textShadow: 'none',
                            position: 'absolute',
                            top: 28,
                            left: 0,
                            whiteSpace: 'nowrap',
                            color: colors.blue_bright_container,
                            zIndex: 2
                        } as React.CSSProperties}>
                            {ownerName}
                        </div>
                    </>
                </div>

                {/* Блок информации (уровень/ранг) */}
                <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    width: '100%',
                    height: 58,
                    display: 'flex',
                    zIndex: 5
                }}>
                    {/* Вертикальная линия по центру */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 1,
                        height: 58,
                        background: colors.blue_outline,
                        zIndex: 45
                    }} />
                    
                    {/* Левый блок - Уровень */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: 160,
                        height: 58,
                        background: colors.blue_container,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 46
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
                                {t('map/tile_info/level')}
                            </div>
                            <div style={{
                                ...SmallTextFill(),
                                transform: 'translateY(-2px)',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                            } as React.CSSProperties}>
                                {t('map/tile_info/level')}
                            </div>
                            <div style={{
                                ...SmallTextFill(),
                                transform: 'translateY(-2px)',
                            } as React.CSSProperties}>
                                {t('map/tile_info/level')}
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
                                1
                            </div>
                            <div style={{
                                ...MediumValueTextFill(),
                                transform: 'translateY(-6px)',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                zIndex: 2
                            } as React.CSSProperties}>
                                1
                            </div>
                            <div style={{
                                ...MediumValueTextFill(),
                                transform: 'translateY(-6px)',
                                visibility: 'hidden'
                            } as React.CSSProperties}>
                                1
                            </div>
                        </div>
                    </div>

                    {/* Правый блок - Ранг */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: 160,
                        height: 58,
                        background: colors.blue_container,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 46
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
                                {t('coalitions_list/rank')}
                            </div>
                            <div style={{
                                ...SmallTextFill(),
                                transform: 'translateY(-2px)',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                            } as React.CSSProperties}>
                                {t('coalitions_list/rank')}
                            </div>
                            <div style={{
                                ...SmallTextFill(),
                                transform: 'translateY(-2px)',
                            } as React.CSSProperties}>
                                {t('coalitions_list/rank')}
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
                                1
                            </div>
                            <div style={{
                                ...MediumValueTextFill(),
                                transform: 'translateY(-6px)',
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                zIndex: 2
                            } as React.CSSProperties}>
                                1
                            </div>
                            <div style={{
                                ...MediumValueTextFill(),
                                transform: 'translateY(-6px)',
                                visibility: 'hidden'
                            } as React.CSSProperties}>
                                1
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Контейнер статуса */}
            <div style={{
                position: 'absolute',
                top: 270,
                left: 16,
                width: 326,
                height: 92,
                background: colors.blue_shadow,
                border: `1px solid ${colors.black}`,
                borderRadius: 12,
                overflow: 'hidden',
                zIndex: 2
            }}>
                {/* Верхняя полоска заголовка */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: 42,
                    background: colors.blue_light_bright_container,
                    zIndex: 5
                }} />
                
                {/* Заголовок STATUS */}
                <div style={{
                    position: 'absolute',
                    top: 12,
                    left: 16,
                    fontSize: 14,
                    fontFamily: 'Bowlby One SC, cursive, sans-serif',
                    color: colors.blue_font_outline,
                    textShadow: `0px 1px 0px ${colors.black}`,
                    WebkitTextStroke: `1px ${colors.black}`,
                    zIndex: 20
                } as React.CSSProperties}>
                    {t('coalitions_list/diplomacy_modal/status')}
                </div>

                {/* Текст статуса */}
                <div style={{
                    position: 'absolute',
                    top: 54,
                    left: 16,
                    right: 16,
                    fontSize: isRussian ? 16 : 18,
                    fontFamily: 'Bowlby One SC, cursive, sans-serif',
                    color: colors.white,
                    WebkitTextStroke: `2px ${colors.black}`,
                    textStroke: `2px ${colors.black}`,
                    paintOrder: 'stroke fill',
                    lineHeight: '18px',
                    zIndex: 10
                } as React.CSSProperties}>
                    {t('coalitions_list/diplomacy_modal/pact')}
                </div>
            </div>

            {/* Зеленая кнопка - Continue the pact */}
            <div style={{
                position: 'absolute',
                top: 378,
                left: 16,
                width: 326,
                height: 44,
                zIndex: 10
            }}>
                <Button width={326} height={44} palette="green">
                    {t('coalitions_list/diplomacy_modal/continue_pact')}
                </Button>
            </div>

            {/* Красная кнопка - Declare war */}
            <div style={{
                position: 'absolute',
                top: 430,
                left: 16,
                width: 326,
                height: 44,
                zIndex: 10
            }}>
                <Button width={326} height={44} palette="red">
                    {t('coalitions_list/diplomacy_modal/declare_war')}
                </Button>
            </div>
        </ModalContainer>
    );
}

