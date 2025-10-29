import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../../core/text_styles';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import coinIcon from '../../../assets/top-bottom-bar-icons/coin.svg';
import Button from '../../../shared/widgets/active_elements/Button';

function TopBarBackground(): ReactElement {
	return (
		<div style={{ 
			position: 'absolute', 
			top: 0, 
			left: '50%', 
			transform: 'translateX(-50%)', 
			width: 390, 
			height: 68, 
			background: colors.blue_panel, 
			borderRadius: '0 0 10px 10px',
			boxShadow: `inset 0 -6px 0 ${colors.blue_panel_shadow}, inset 0 -7px 0 ${colors.blue_panel_shadow_bright}`,
			zIndex: 1
		}} />
	);
}

function CoinDisplay({ amount = 0 }: { amount?: number }): ReactElement {
	// Форматируем число: максимум 4 цифры, если больше - сокращаем до "k"
	const formatAmount = (num: number): string => {
		if (num >= 10000) {
			// Если 10000 или больше, показываем в формате "12k"
			const thousands = Math.floor(num / 1000);
			return `${thousands}k`;
		} else {
			// Если меньше 10000, показываем как есть без пробелов
			return num.toString();
		}
	};
	
	const formattedAmount = formatAmount(amount);
	
	return (
		<div style={{ position: 'absolute', left: 'calc(50% + 195px - 79px - 16px)', top: '16px', zIndex: 2 }}>
			<div style={{ position: 'relative', overflow: 'hidden', borderRadius: 8, width: 79, height: 28, border: `0.5px solid ${colors.black}` }}>
				<div style={{ position: 'absolute', top: 7.5, left: 1, width: 79, height: 28, background: colors.blue_elem_shadow, borderRadius: 8 }} />
				<div style={{ width: 79, height: 28, background: colors.blue_elem_dark, borderRadius: 8 }} />
				<div style={{ 
					...BoldTitle({ 
						position: { top: 7, right: 12, bottom: 8, left: 28 }
					}),
					fontSize: 16,
					lineHeight: '20px',
					letterSpacing: '0px',
					WebkitTextStroke: `0.5px ${colors.black}`,
					textStroke: `0.5px ${colors.black}`,
					display: 'flex', 
					alignItems: 'center', 
					justifyContent: 'flex-start',
					pointerEvents: 'none'
				} as React.CSSProperties}>
					{formattedAmount}
				</div>
			</div>
		</div>
	);
}

function CoinIcon(): ReactElement {
	return (
		<img 
			src={coinIcon} 
			alt="Coin" 
			style={{ 
				position: 'absolute', 
				top: 15, 
				left: 'calc(50% + 195px - 79px - 16px - 12px)', 
				width: 32, 
				height: 32, 
				zIndex: 3 
			}} 
		/>
	);
}

function SquareButton({ onClick }: { onClick?: () => void }): ReactElement {
    return (
        <div style={{ position: 'absolute', top: 7, left: 'calc(50% - 195px + 16px)', width: 44, height: 44, zIndex: 3 }}>
            <Button width={44} height={44} palette="blue" onClick={onClick}>
                {/* Компенсируем внутренний отступ Button (top: 6px) для точного центрирования */}
                <div style={{ position: 'relative', width: '100%', height: '100%', top: -6 }}>
                    {/* Верхняя полоска: центр минус (высота полоски 3px + отступ 4px) */}
                    <div style={{ position: 'absolute', top: 'calc(50% - 7px)', left: '50%', transform: 'translate(-50%, -50%)', width: 18, height: 3, background: '#ffffff', borderRadius: 2 }} />
                    {/* Средняя полоска: по центру */}
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 18, height: 3, background: '#ffffff', borderRadius: 2 }} />
                    {/* Нижняя полоска: центр плюс (высота полоски 3px + отступ 4px) */}
                    <div style={{ position: 'absolute', top: 'calc(50% + 7px)', left: '50%', transform: 'translate(-50%, -50%)', width: 18, height: 3, background: '#ffffff', borderRadius: 2 }} />
                </div>
            </Button>
        </div>
    );
}

export default function TopBar({ goldBalance = 0, onSquareButtonClick }: { goldBalance?: number; onSquareButtonClick?: () => void }): ReactElement {
	return (
		<div style={{ position: 'relative' }}>
			<TopBarBackground />
			<CoinDisplay amount={goldBalance} />
			<CoinIcon />
			<SquareButton onClick={onSquareButtonClick} />
		</div>
	);
}
