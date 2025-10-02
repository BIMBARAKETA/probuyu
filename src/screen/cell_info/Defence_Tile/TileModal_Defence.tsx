import type { ReactElement } from 'react';
import React, { useState } from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { ModalContainer, ModalHeader, TimeWithBg } from '../../../shared/widgets';
import { GreenButton } from '../../../shared/buttons';

interface TileModalDefenceProps {
	onClose: () => void;
	currentHp?: number;
	maxHp?: number;
	hpBonus?: number;
}

// Текст HP
function HpText({ currentHp, maxHp }: { currentHp: number; maxHp: number }): ReactElement {
	return (
		<div style={{
			...BoldTitle(),
			fontSize: 20,
			letterSpacing: '-1px',
			transform: 'translateY(-6px)',
			position: 'absolute',
			top: 12,
			left: 12,
			zIndex: 50,
		} as React.CSSProperties}>
			HP: {currentHp}/{maxHp}
		</div>
	);
}

// Прогресс-бар HP
function HpProgressBar({ currentHp, maxHp }: { currentHp: number; maxHp: number }): ReactElement {
	const progress = maxHp > 0 ? Math.round((currentHp / maxHp) * 100) : 0;

	return (
		<div style={{
			position: 'absolute',
			top: 12 + 20 + 6, // 12px от верха + высота текста + отступ
			left: 12,
			width: 302,
			height: 12,
			background: colors.blue_panel,
			borderRadius: 6,
			overflow: 'hidden',
			zIndex: 50,
		}}>
			{progress > 0 && (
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
			)}
		</div>
	);
}

// Внутренний контейнер
function InnerContainer({ currentHp, maxHp, hpBonus }: { currentHp: number; maxHp: number; hpBonus: number }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 128,
			left: 16,
			width: 326,
			height: 112,
			background: colors.blue_light_bright_container,
			borderRadius: 11,
			border: `1px solid ${colors.black}`,
			zIndex: 40,
		}}>
			<HpText currentHp={currentHp} maxHp={maxHp} />
			<HpProgressBar currentHp={currentHp} maxHp={maxHp} />
			<AdditionalRectangle hpBonus={hpBonus} />
		</div>
	);
}

// Текст Total HP
function TotalHpText({ hpBonus }: { hpBonus: number }): ReactElement {
	return (
		<div style={{
			...BoldTitle(),
			fontSize: 20,
			letterSpacing: '-1px',
			transform: 'translateY(-6px)',
			position: 'absolute',
			top: 12,
			left: 12,
			zIndex: 50,
		} as React.CSSProperties}>
			total hp: +{hpBonus}
		</div>
	);
}

// Дополнительный прямоугольник
function AdditionalRectangle({ hpBonus }: { hpBonus: number }): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			bottom: 0,
			left: 0,
			width: 326,
			height: 48,
			background: colors.blue_container,
			borderRadius: '0 0 10px 10px',
			border: 'none',
			borderTop: `1px solid ${colors.blue_elem_shadow_bright}`,
			boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_elem_shadow_bright}`,
			zIndex: 45,
		}}>
			<TotalHpText hpBonus={hpBonus} />
		</div>
	);
}

export default function TileModalDefence({ onClose, currentHp: initialHp = 75, maxHp = 100, hpBonus = 20 }: TileModalDefenceProps): ReactElement {
	const [currentHp, setCurrentHp] = useState(initialHp);
	const [isButtonDisabled, setIsButtonDisabled] = useState(false);

	const handleDefendClick = () => {
		if (isButtonDisabled) return;

		// Добавляем HP бонус
		setCurrentHp(prev => {
			const newHp = prev + hpBonus;
			// Если достигли максимума, обнуляем HP
			if (newHp >= maxHp) {
				return 0;
			}
			return newHp;
		});

		// Блокируем кнопку на 2 секунды
		setIsButtonDisabled(true);
		setTimeout(() => {
			setIsButtonDisabled(false);
		}, 2000);
	};

	return (
		<ModalContainer onClose={onClose} width={358} height={323}>
			<ModalHeader title="Defence tile" />
			<TimeWithBg top={62} left={16} hours={0} minutes={0} seconds={0} />
			<InnerContainer currentHp={currentHp} maxHp={maxHp} hpBonus={hpBonus} />
			
		{/* Кнопка Defend */}
		<GreenButton 
			text="defend" 
			top={259} 
			left={16} 
			onClick={handleDefendClick} 
			disabled={isButtonDisabled} 
		/>
		
		{/* Маска на кнопке */}
		<div style={{
			position: 'absolute',
			top: 259,
			left: 16,
			width: 326,
			height: 48,
			background: colors.blue_dark_container,
			opacity: 0.2,
			borderRadius: 10,
			transform: isButtonDisabled ? 'translateY(0px)' : 'translateY(-48px)',
			zIndex: 35,
			overflow: 'hidden',
			pointerEvents: 'none',
			transition: 'transform 0.3s ease-in-out',
		}} />
		</ModalContainer>
	);
}

