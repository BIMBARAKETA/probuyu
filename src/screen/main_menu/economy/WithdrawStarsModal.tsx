import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextFill, MediumValueTextStroke, BoldTitle } from '../../../core/text_styles';
import ModalContainer from '../../../shared/widgets/containers/ModalContainer';
import { Button } from '../../../shared/widgets';
import clockIcon from '../../../assets/main_menu/clock.svg';
import starIcon from '../../../assets/common/star.png?url';

interface WithdrawStarsModalProps {
    onClose: () => void;
    starsBalance: number | string;
    onConfirm?: () => void;
}

export default function WithdrawStarsModal({ onClose, starsBalance, onConfirm }: WithdrawStarsModalProps): ReactElement {
    const [withdrawAmount, setWithdrawAmount] = React.useState('');
    const [tonWalletAddress, setTonWalletAddress] = React.useState('');
    return (
        <ModalContainer onClose={onClose} width={358} height={639} title="Withdraw stars">
            {/* Внутренний контейнер 326x263 (top:70, left:16) со стилями как у Withdraw в EconomyModal */}
            <div style={{
                position: 'absolute',
                top: 70,
                left: 16,
                width: 326,
                height: 263,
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
                } as React.CSSProperties}>Available Balance</div>
                <div style={{
                    position: 'absolute',
                    top: 6,
                    left: 12,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                    color: colors.blue_font_outline,
                    textShadow: `0px 1px 0px ${colors.blue_font}`
                } as React.CSSProperties}>Available Balance</div>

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
                } as React.CSSProperties}>Amount to Withdraw</div>
                <div style={{
                    position: 'absolute',
                    top: 85,
                    left: 12,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                } as React.CSSProperties}>Amount to Withdraw</div>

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
                        placeholder="0"
                    />
                </div>

                {/* ton wallet Adress - двухслойный, 14, ч/б */}
                <div style={{
                    position: 'absolute',
                    top: 167,
                    left: 12,
                    ...MediumValueTextStroke(),
                    fontSize: 14,
                } as React.CSSProperties}>ton wallet Adress</div>
                <div style={{
                    position: 'absolute',
                    top: 167,
                    left: 12,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                } as React.CSSProperties}>ton wallet Adress</div>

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
                            fontSize: 16,
                            letterSpacing: '-0.5px',
                            color: colors.white,
                        } as React.CSSProperties}
                        placeholder="Enter TON wallet address"
                        autoComplete="off"
                        spellCheck={false}
                    />
                </div>
            </div>
            {/* Второй внутренний контейнер 326x130 (top:345, left:16) */}
            <div style={{
                position: 'absolute',
                top: 345,
                left: 16,
                width: 326,
                height: 130,
                background: colors.blue_container,
                border: `1px solid ${colors.black}`,
                borderRadius: 8,
                boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
                overflow: 'hidden'
            }}>
                {/* 1: Processing Fee */}
                <div style={{ position: 'absolute', top: 10, left: 12, ...MediumValueTextStroke(), fontSize: 14 } as React.CSSProperties}>Processing Fee:</div>
                <div style={{ position: 'absolute', top: 10, left: 12, ...MediumValueTextFill(), fontSize: 14 } as React.CSSProperties}>Processing Fee:</div>
                <div style={{ position: 'absolute', top: 10, right: 12, ...MediumValueTextStroke(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>5 Stars</div>
                <div style={{ position: 'absolute', top: 10, right: 12, ...MediumValueTextFill(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>5 Stars</div>

                {/* 2: Processing Time */}
                <div style={{ position: 'absolute', top: 48, left: 12, ...MediumValueTextStroke(), fontSize: 14 } as React.CSSProperties}>Processing Time:</div>
                <div style={{ position: 'absolute', top: 48, left: 12, ...MediumValueTextFill(), fontSize: 14 } as React.CSSProperties}>Processing Time:</div>
                <div style={{ position: 'absolute', top: 48, right: 12, ...MediumValueTextStroke(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>24h</div>
                <div style={{ position: 'absolute', top: 48, right: 12, ...MediumValueTextFill(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>24h</div>

                {/* 3: Minimum Withdraw */}
                <div style={{ position: 'absolute', top: 86, left: 12, ...MediumValueTextStroke(), fontSize: 14 } as React.CSSProperties}>Minimum Withdraw:</div>
                <div style={{ position: 'absolute', top: 86, left: 12, ...MediumValueTextFill(), fontSize: 14 } as React.CSSProperties}>Minimum Withdraw:</div>
                <div style={{ position: 'absolute', top: 86, right: 12, ...MediumValueTextStroke(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>50 Stars</div>
                <div style={{ position: 'absolute', top: 86, right: 12, ...MediumValueTextFill(), fontSize: 14, textAlign: 'right' } as React.CSSProperties}>50 Stars</div>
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
            {/* Третий внутренний контейнер 326x72 (top:487, left:16) */}
            <div style={{
                position: 'absolute',
                top: 487,
                left: 16,
                width: 326,
                height: 72,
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
                    fontSize: 14,
                } as React.CSSProperties}>21Day Hold Period</div>
                <div style={{
                    position: 'absolute',
                    top: 2,
                    left: 48,
                    ...MediumValueTextFill(),
                    fontSize: 14,
                } as React.CSSProperties}>21Day Hold Period</div>

                {/* Подзаголовок: синий двуслойный, 12 */}
                <div style={{
                    position: 'absolute',
                    top: 26,
                    left: 48,
                    ...MediumValueTextStroke(),
                    fontSize: 12,
                    lineHeight: '16px',
                    WebkitTextStroke: `2px ${colors.blue_font}`,
                    textStroke: `2px ${colors.blue_font}`,
                } as React.CSSProperties}>Stars are available for withdrawal after earning them to prevent fraund</div>
                <div style={{
                    position: 'absolute',
                    top: 26,
                    left: 48,
                    ...MediumValueTextFill(),
                    fontSize: 12,
                    lineHeight: '16px',
                    color: colors.blue_font_outline,
                    textShadow: `0px 1px 0px ${colors.blue_font}`
                } as React.CSSProperties}>Stars are available for withdrawal after earning them to prevent fraund</div>
            </div>
            {/* Кнопка Withdraw 326x44 у нижнего края */}
            <div style={{
                position: 'absolute',
                bottom: 16,
                left: 16,
                width: 326,
                height: 44,
            }}>
                <Button
                    text="withdraw"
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
        </ModalContainer>
    );
}


