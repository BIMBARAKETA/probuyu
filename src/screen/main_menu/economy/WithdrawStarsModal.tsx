import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextFill, MediumValueTextStroke, BoldTitle } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';
import clockIcon from '../../../assets/main_menu/clock.svg';
import starIcon from '../../../assets/common/star.png?url';
import { useTranslation } from '../../../localization';

interface WithdrawStarsModalProps {
    onClose: () => void;
    starsBalance: number | string;
    onConfirm?: () => void;
}

export default function WithdrawStarsModal({ onClose, starsBalance, onConfirm }: WithdrawStarsModalProps): ReactElement {
    const { t, language } = useTranslation();
    const isRussian = language === 'ru';
    const [withdrawAmount, setWithdrawAmount] = React.useState('');
    const [tonWalletAddress, setTonWalletAddress] = React.useState('');
    return (
        <>
        {/* Полноэкранный оверлей */}
        <div 
            style={{ 
                position: 'fixed', 
                inset: 0, 
                background: colors.blackTransparent, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                zIndex: 100 
            }} 
            onClick={onClose}
        >
        {/* Модальное окно с фиксированной верхней границей */}
        <div 
            style={{ 
                position: 'fixed',
                top: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                bottom: 88, // 76px футер + 12px отступ
                width: 358,
                background: colors.blue_dark_container, 
                color: colors.white, 
                borderRadius: 20, 
                padding: 16, 
                border: `2px solid ${colors.black}`, 
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
            }} 
            onClick={(e) => e.stopPropagation()}
        >
            {/* Контейнер для абсолютного позиционирования заголовка и кнопки */}
            <div style={{ position: 'relative', width: '100%', height: 0 }}>
            {/* Заголовок */}
            <>
                {/* Контур (stroke) */}
                <h3 style={{
                    ...BoldTitle(),
                    margin: 0,
                    transform: 'translate(-1px, 2px)',
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    color: 'transparent',
                    WebkitTextStroke: `2.5px ${colors.black}`,
                    textStroke: `2.5px ${colors.black}`,
                    zIndex: 1,
                    fontSize: isRussian ? 20 : 24,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/title')}</h3>
                {/* Заливка (fill) */}
                <h3 style={{
                    ...BoldTitle(),
                    margin: 0,
                    transform: 'translate(-1px, 2px)',
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    WebkitTextStroke: '0 transparent',
                    textStroke: '0 transparent',
                    textShadow: 'none',
                    color: colors.white,
                    zIndex: 2,
                    fontSize: isRussian ? 20 : 24,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/title')}</h3>
            </>

            {/* Кнопка закрытия */}
            <div style={{ position: 'absolute', top: 16, right: 16 }}>
                <Button
                    text="X"
                    width={32}
                    height={32}
                    palette="red"
                    onClick={onClose}
                />
            </div>
            </div>

            {/* CSS для скрытия скроллбара */}
            <style>{`
                .withdraw-stars-scroll-panel::-webkit-scrollbar {
                    display: none;
                }
            `}</style>

            {/* Скролл-панель */}
            <div 
                className="withdraw-stars-scroll-panel"
                style={{
                    position: 'absolute',
                    top: 64,
                    left: 0,
                    right: 0,
                    bottom: 80,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    scrollbarWidth: 'none',
                    msOverflowStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    paddingTop: 24,
                    paddingBottom: 0,
                } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
            >
            {/* Внутренний контейнер 326x263 со стилями как у Withdraw в EconomyModal */}
            <div style={{
                position: 'relative',
                width: 326,
                height: 263,
                marginBottom: 12,
                flexShrink: 0,
                background: colors.blue_container,
                border: `1px solid ${colors.black}`,
                borderRadius: 8,
                boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
                overflow: 'hidden'
            }}>
                {/* Заголовок блока: Available Balance (двухслойный, синий, 14) */}
                <div style={{
                    position: 'absolute',
                    top: 6,
                    left: 12,
                    ...MediumValueTextStroke(),
                    fontSize: 14,
                    WebkitTextStroke: `2px ${colors.blue_font}`,
                    textStroke: `2px ${colors.blue_font}`,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/available_balance')}</div>
                <div style={{
                    position: 'absolute',
                    top: 6,
                    left: 12,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                    color: colors.blue_font_outline,
                    textShadow: `0px 1px 0px ${colors.blue_font}`
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/available_balance')}</div>

                {/* Иконка звезды 24x24 (top:36, left:12) */}
                <img
                    src={starIcon}
                    alt="star"
                    style={{
                        position: 'absolute',
                        top: 36,
                        left: 12,
                        width: 24,
                        height: 24,
                        pointerEvents: 'none'
                    }}
                />

                {/* Значение баланса (двухслойный, как заголовок контейнера: 18) top:34, left:44 */}
                <div style={{
                    position: 'absolute',
                    top: 34,
                    left: 44,
                    ...MediumValueTextStroke(),
                    fontSize: 18,
                } as React.CSSProperties}>{starsBalance}</div>
                <div style={{
                    position: 'absolute',
                    top: 34,
                    left: 44,
                    ...MediumValueTextFill(),
                    fontSize: 18,
                } as React.CSSProperties}>{starsBalance}</div>
                {/* Горизонтальная линия 1x326 (top:74) */}
                <div style={{
                    position: 'absolute',
                    top: 74,
                    left: 0,
                    width: 326,
                    height: 1,
                    background: colors.blue_light_bright_container
                }} />

                {/* Amount to Withdraw - двухслойный, 14, ч/б */}
                <div style={{
                    position: 'absolute',
                    top: 85,
                    left: 12,
                    ...MediumValueTextStroke(),
                    fontSize: 14,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/amount_to_withdraw')}</div>
                <div style={{
                    position: 'absolute',
                    top: 85,
                    left: 12,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/amount_to_withdraw')}</div>

                {/* Поле ввода суммы */}
                <div style={{
                    position: 'absolute',
                    top: 117,
                    left: 12,
                    width: 302,
                    height: 44,
                    background: colors.blue_shadow,
                    border: `1px solid ${colors.black}`,
                    borderRadius: 10,
                    zIndex: 80,
                }}>
                    <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={withdrawAmount}
                        onChange={(e) => {
                            const cleanValue = e.target.value.replace(/[^0-9]/g, '');
                            setWithdrawAmount(cleanValue);
                        }}
                        onKeyDown={(e) => {
                            if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                                e.preventDefault();
                            }
                        }}
                        style={{
                            width: '100%',
                            height: '100%',
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            padding: '0 12px',
                            ...BoldTitle(),
                            fontSize: 20,
                            letterSpacing: '-1px',
                            color: colors.white,
                        } as React.CSSProperties}
                        placeholder={t('player_header/economy/withdraw_stars_modal/placeholder_amount')}
                    />
                </div>

                {/* ton wallet Adress - двухслойный, 14, ч/б */}
                <div style={{
                    position: 'absolute',
                    top: 167,
                    left: 12,
                    ...MediumValueTextStroke(),
                    fontSize: 14,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/ton_wallet_address')}</div>
                <div style={{
                    position: 'absolute',
                    top: 167,
                    left: 12,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/ton_wallet_address')}</div>

                {/* Поле ввода адреса */}
                <div style={{
                    position: 'absolute',
                    top: 199,
                    left: 12,
                    width: 302,
                    height: 44,
                    background: colors.blue_shadow,
                    border: `1px solid ${colors.black}`,
                    borderRadius: 10,
                    zIndex: 80,
                }}>
                    <input
                        type="text"
                        value={tonWalletAddress}
                        onChange={(e) => setTonWalletAddress(e.target.value)}
                        style={{
                            width: '100%',
                            height: '100%',
                            background: 'transparent',
                            border: 'none',
                            outline: 'none',
                            padding: '0 12px',
                            ...BoldTitle(),
                            fontSize: isRussian ? 14 : 16,
                            letterSpacing: '-0.5px',
                            color: colors.white,
                        } as React.CSSProperties}
                        placeholder={t('player_header/economy/withdraw_stars_modal/placeholder_address')}
                        autoComplete="off"
                        spellCheck={false}
                    />
                </div>
            </div>
            {/* Второй внутренний контейнер 326x130 */}
            <div style={{
                position: 'relative',
                width: 326,
                height: 130,
                marginBottom: 12,
                flexShrink: 0,
                background: colors.blue_container,
                border: `1px solid ${colors.black}`,
                borderRadius: 8,
                boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
                overflow: 'hidden'
            }}>
                {/* 1: Processing Fee */}
                <div style={{ position: 'absolute', top: 10, left: 12, ...MediumValueTextStroke(), fontSize: isRussian ? 12 : 14 } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/processing_fee')}</div>
                <div style={{ position: 'absolute', top: 10, left: 12, ...MediumValueTextFill(), fontSize: isRussian ? 12 : 14 } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/processing_fee')}</div>
                <div style={{ position: 'absolute', top: 10, right: 12, ...MediumValueTextStroke(), textAlign: 'right' } as React.CSSProperties}>
                    <span style={{ fontSize: 14 }}>5</span> <span style={{ fontSize: isRussian ? 12 : 14 }}>{t('player_header/economy/withdraw_stars_modal/stars')}</span>
                </div>
                <div style={{ position: 'absolute', top: 10, right: 12, ...MediumValueTextFill(), textAlign: 'right' } as React.CSSProperties}>
                    <span style={{ fontSize: 14 }}>5</span> <span style={{ fontSize: isRussian ? 12 : 14 }}>{t('player_header/economy/withdraw_stars_modal/stars')}</span>
                </div>

                {/* 2: Processing Time */}
                <div style={{ position: 'absolute', top: 48, left: 12, ...MediumValueTextStroke(), fontSize: isRussian ? 12 : 14 } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/processing_time')}</div>
                <div style={{ position: 'absolute', top: 48, left: 12, ...MediumValueTextFill(), fontSize: isRussian ? 12 : 14 } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/processing_time')}</div>
                <div style={{ position: 'absolute', top: 48, right: 12, ...MediumValueTextStroke(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>24h</div>
                <div style={{ position: 'absolute', top: 48, right: 12, ...MediumValueTextFill(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>24h</div>

                {/* 3: Minimum Withdraw */}
                <div style={{ position: 'absolute', top: 86, left: 12, ...MediumValueTextStroke(), fontSize: isRussian ? 12 : 14 } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/minimum_withdraw')}</div>
                <div style={{ position: 'absolute', top: 86, left: 12, ...MediumValueTextFill(), fontSize: isRussian ? 12 : 14 } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/minimum_withdraw')}</div>
                <div style={{ position: 'absolute', top: 86, right: 12, ...MediumValueTextStroke(), textAlign: 'right' } as React.CSSProperties}>
                    <span style={{ fontSize: 14 }}>50</span> <span style={{ fontSize: isRussian ? 12 : 14 }}>{t('player_header/economy/withdraw_stars_modal/stars')}</span>
                </div>
                <div style={{ position: 'absolute', top: 86, right: 12, ...MediumValueTextFill(), textAlign: 'right' } as React.CSSProperties}>
                    <span style={{ fontSize: 14 }}>50</span> <span style={{ fontSize: isRussian ? 12 : 14 }}>{t('player_header/economy/withdraw_stars_modal/stars')}</span>
                </div>
                {/* Горизонтальная линия 302x1 (top:43) */}
                <div style={{
                    position: 'absolute',
                    top: 43,
                    left: 12,
                    width: 302,
                    height: 1,
                    background: colors.blue_light_bright_container
                }} />
                {/* Горизонтальная линия 302x1 (top:81) */}
                <div style={{
                    position: 'absolute',
                    top: 81,
                    left: 12,
                    width: 302,
                    height: 1,
                    background: colors.blue_light_bright_container
                }} />
                
            </div>
            {/* Третий внутренний контейнер 326x72 */}
            <div style={{
                position: 'relative',
                width: 326,
                height: 72,
                marginBottom: 12,
                flexShrink: 0,
                background: colors.blue_container,
                border: `1px solid ${colors.black}`,
                borderRadius: 8,
                boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
                overflow: 'hidden'
            }}>
                {/* Иконка часов 24x24 (top:22, left:12) */}
                <img
                    src={clockIcon}
                    alt="clock"
                    style={{
                        position: 'absolute',
                        top: 22,
                        left: 12,
                        width: 24,
                        height: 24,
                        pointerEvents: 'none'
                    }}
                />

                {/* Заголовок: 21Day Hold Period (двуслойный ч/б, 14) */}
                <div style={{
                    position: 'absolute',
                    top: 2,
                    left: 48,
                    ...MediumValueTextStroke(),
                    fontSize: isRussian ? 12 : 14,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/hold_period')}</div>
                <div style={{
                    position: 'absolute',
                    top: 2,
                    left: 48,
                    ...MediumValueTextFill(),
                    fontSize: isRussian ? 12 : 14,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/hold_period')}</div>

                {/* Подзаголовок: синий двуслойный, 12 */}
                <div style={{
                    position: 'absolute',
                    top: 26,
                    left: 48,
                    ...MediumValueTextStroke(),
                    fontSize: isRussian ? 8 : 12,
                    lineHeight: '16px',
                    WebkitTextStroke: `2px ${colors.blue_font}`,
                    textStroke: `2px ${colors.blue_font}`,
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/hold_description')}</div>
                <div style={{
                    position: 'absolute',
                    top: 26,
                    left: 48,
                    ...MediumValueTextFill(),
                    fontSize: isRussian ? 8 : 12,
                    lineHeight: '16px',
                    color: colors.blue_font_outline,
                    textShadow: `0px 1px 0px ${colors.blue_font}`
                } as React.CSSProperties}>{t('player_header/economy/withdraw_stars_modal/hold_description')}</div>
            </div>
            </div>

            {/* Кнопка Withdraw 326x44 - вне скролл-панели, фиксирована внизу */}
            <div style={{
                position: 'absolute',
                bottom: 16,
                left: 16,
                width: 326,
                height: 44,
            }}>
                <Button
                    text={t('player_header/economy/withdraw_stars_modal/button')}
                    width={326}
                    height={44}
                    top={0}
                    left={0}
                    palette="green"
                    onClick={() => {
                        if (onConfirm) onConfirm();
                        onClose();
                    }}
                />
            </div>
        </div>
        </div>
        </>
    );
}


