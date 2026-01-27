import type { ReactElement } from 'react';
import React, { useState } from 'react';
import { colors } from '../../../core/app_colors';
import { DonationThinText, BoldTitle } from '../../../core/text_styles';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TimeWithBg } from '../../../shared/widgets/status';
import { Button } from '../../../shared/widgets';
import { useTranslation } from '../../../localization';

type ModalType = 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction';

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
// Для обеих локалей используем тот же текст и размер, что и в английской версии ("lvl")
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
			fontSize: 'calc(var(--font-size-button) + 8px)',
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
			fontSize: 'calc(var(--font-size-button) + 8px)',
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
	const { t } = useTranslation();
	const text = t('map/upgrade/future_bonuses');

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
			{text}
		</div>
	);
}

// Текст "Upgrade Time"
function UpgradeTimeText({ time }: { time: string }): ReactElement {
	const { t } = useTranslation();
	const text = t('map/upgrade/upgrade_time', { time });

	return (
		<div style={{
			...DonationThinText(),
			fontSize: 'calc(var(--font-size-button) + 4px)',
			position: 'absolute',
			top: 46,
			left: 12,
			zIndex: 80,
		} as React.CSSProperties}>
			{text}
		</div>
	);
}

// Текст "Income Boost"
function IncomeBoostText({ boost }: { boost: number }): ReactElement {
	const { t } = useTranslation();
	const text = t('map/upgrade/income_boost', { boost });

	return (
		<div style={{
			...DonationThinText(),
			fontSize: 'calc(var(--font-size-button) + 4px)',
			position: 'absolute',
			top: 72,
			left: 12,
			zIndex: 80,
		} as React.CSSProperties}>
			{text}
		</div>
	);
}

// Текст "Auto-Regen"
function AutoRegenText({ regen }: { regen: number }): ReactElement {
	const { t } = useTranslation();
	const text = t('map/upgrade/auto_regen', { regen });

	return (
		<div style={{
			...DonationThinText(),
			fontSize: 'calc(var(--font-size-button) + 4px)',
			position: 'absolute',
			top: 98,
			left: 12,
			zIndex: 80,
		} as React.CSSProperties}>
			{text}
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

export default function TileModalUpgrade({ onClose, navigate, currentLevel = 1, upgradeTime = '1h', incomeBoost = 10, autoRegen = 100, initialProgress = 0 }: TileModalUpgradeProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	// Для русского слегка увеличиваем заголовок модалки (на 2px относительно базового title)
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 2px)' : undefined;

	const [progress] = useState(initialProgress);

	const handleUpgradeClick = () => {
		// Апгрейд уже активен (событие UPGRADE существует)
		// Просто открываем donation modal для внесения золота
		// console.log('🔧 Opening Donation modal (upgrade already in progress)');
		if (navigate) {
			navigate('donation');
		}
	};

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={398}
			animateAppear
			appearDurationMs={400}
			title={t('map/upgrade/title')}
			titleFontSize={titleFontSize}
		>
			<TimeWithBg top={70} left={16} hours={0} minutes={0} seconds={0} />
			<InnerContainer currentLevel={currentLevel} upgradeTime={upgradeTime} incomeBoost={incomeBoost} autoRegen={autoRegen} progress={progress} />
			
			{/* Кнопка Upgrade */}
			<Button 
				text={t('map/upgrade/button_upgrade')}
				top={398 - 48 - 16} 
				left={16} 
				onClick={handleUpgradeClick} 
				palette="green"
			/>
			
		</ModalContainer>
	);
}

