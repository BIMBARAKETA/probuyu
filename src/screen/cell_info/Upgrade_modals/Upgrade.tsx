import type { ReactElement } from 'react';
import React, { useState } from 'react';
import { colors } from '../../../core/app_colors';
import { DonationThinText, BoldTitle } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TimeWithBg } from '../../../shared/widgets/status';
import { RedButton } from '../../../shared/widgets';
import { initiateTileUpgrade } from '../../../api/game';

type ModalType = 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction';

interface TileModalUpgradeProps {
	onClose: () => void;
	navigate?: (modalType: ModalType) => void;
	tileId?: string;
	currentLevel?: number;
	upgradeTime?: string;
	incomeBoost?: number;
	autoRegen?: number;
	initialProgress?: number;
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

export default function TileModalUpgrade({ onClose, navigate, tileId, currentLevel = 1, upgradeTime = '1h', incomeBoost = 10, autoRegen = 100, initialProgress = 0 }: TileModalUpgradeProps): ReactElement {
	const [isButtonDisabled, setIsButtonDisabled] = useState(false);
	const [progress, setProgress] = useState(initialProgress);

	const handleUpgradeClick = async () => {
		if (isButtonDisabled) return;

		if (!tileId) {
			console.error('❌ No tileId provided for upgrade');
			return;
		}

		// Блокируем кнопку
		setIsButtonDisabled(true);

		try {
			console.log('🔧 Upgrade button clicked, initiating upgrade...');
			
			// Отправляем запрос на сервер
			await initiateTileUpgrade(tileId);
			
			console.log('✅ Upgrade initiated successfully');
			
			// Открываем contribute modal после успешного запроса
			if (navigate) {
				console.log('🔧 Opening Contribute modal');
				navigate('contribute');
				return;
			}
			
		} catch (error: any) {
			console.error('❌ Failed to initiate upgrade:', error);
			
			// Проверяем, если апгрейд уже идет
			const errorMessage = error?.message || '';
			const isUpgradeInProgress = errorMessage.includes('Upgrade already in progress') || 
										errorMessage.includes('400 Bad Request');
			
			if (isUpgradeInProgress && navigate) {
				console.log('🔄 Upgrade already in progress, opening contribute modal...');
				navigate('gold_contribution');
				return;
			}
			
			// В случае других ошибок показываем fallback логику
			setProgress(prev => Math.min(prev + 10, 100));
		} finally {
			// Разблокируем кнопку через 2.6 секунды
			setTimeout(() => {
				setIsButtonDisabled(false);
			}, 2600);
		}
	};

	return (
		<ModalContainer onClose={onClose} width={358} height={398} animateAppear appearDurationMs={400} title="Tile update">
			<TimeWithBg top={70} left={16} hours={0} minutes={0} seconds={0} />
			<InnerContainer currentLevel={currentLevel} upgradeTime={upgradeTime} incomeBoost={incomeBoost} autoRegen={autoRegen} progress={progress} />
			
			{/* Кнопка Upgrade */}
			<Button 
				text="upgrade" 
				top={398 - 48 - 16} 
				left={16} 
				onClick={handleUpgradeClick} 
				palette="green"
			/>
			
			{/* Маска на кнопке */}
			<div style={{
				position: 'absolute',
				top: 398 - 48 - 16,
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

