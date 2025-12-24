import type { ReactElement } from 'react';
import React, { useState } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { ButtonMaskOverlay, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer, InnerContainerBlue, AdditionalBluePanel } from '../../../shared/widgets/containers';
import { TimeWithBg } from '../../../shared/widgets/status';
import { Button } from '../../../shared/widgets';
import { useTranslation } from '../../../localization';

interface TileModalDefenceProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	onDefend: (tile: ApiTile) => Promise<void>;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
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
function InnerContainer({ currentHp, maxHp, hpBonus, label }: { currentHp: number; maxHp: number; hpBonus: number; label: string }): ReactElement {
  return (
    <InnerContainerBlue top={128} left={16} height={112}>
      <HpText currentHp={currentHp} maxHp={maxHp} />
      <HpProgressBar currentHp={currentHp} maxHp={maxHp} />
      <AdditionalRectangle hpBonus={hpBonus} label={label} />
    </InnerContainerBlue>
  );
}

// Текст Total HP
function TotalHpText({ hpBonus, label }: { hpBonus: number; label: string }): ReactElement {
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
			{label}: +{hpBonus}
		</div>
	);
}

// Дополнительный прямоугольник
function AdditionalRectangle({ hpBonus, label }: { hpBonus: number; label: string }): ReactElement {
  return (
    <AdditionalBluePanel anchor="bottom" height={48} borderTop={{ enabled: true, color: colors.blue_elem_shadow_bright }}>
      <TotalHpText hpBonus={hpBonus} label={label} />
    </AdditionalBluePanel>
  );
}

export default function TileModalDefence({ tile, factions: _factions, onClose, onDefend, notification, onCloseNotification }: TileModalDefenceProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	// tile.hp - это максимальное HP из API
	const maxHp = tile.hp;
	// Для защиты используем максимальное HP, так как защита восстанавливает HP
	const currentHp = maxHp;
	const hpBonus = 5; // TODO: Получить реальное значение бонуса HP от защиты
	
	const [isButtonDisabled, setIsButtonDisabled] = useState(false);

	const handleDefendClick = async () => {
		// Блокируем кнопку, показываем маску (запускаем анимацию)
		setIsButtonDisabled(true);
		
		try {
			await onDefend(tile);
		} catch (error) {
			console.error('Defense failed:', error);
		} finally {
			// Через 0.4 секунды разблокируем кнопку
			setTimeout(() => {
				setIsButtonDisabled(false);
			}, 400);
		}
	};

	const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;
	const totalHpLabel = t('map/defence/total_hp_label');

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={323}
			animateAppear
			appearDurationMs={400}
			title={t('map/defence/defence_tile_title')}
			titleFontSize={titleFontSize}
		>
			<TimeWithBg top={62} left={16} hours={0} minutes={0} seconds={0} />
			<InnerContainer currentHp={currentHp} maxHp={maxHp} hpBonus={hpBonus} label={totalHpLabel} />
			
		{/* Кнопка Defend */}
		<Button 
			text={t('map/defence/button_defend')}
			top={259} 
			left={16} 
			onClick={handleDefendClick} 
			palette="green"
		/>
    
    {/* Маска на кнопке: показываем только во время блокировки (анимации) */}
    <ButtonMaskOverlay top={259} left={16} width={326} height={48} isVisible={isButtonDisabled} zIndex={35} />
		
		{notification && (
			<NotifyBanner 
				text={notification.text}
				palette={notification.palette}
				isVisible={true}
				onClose={onCloseNotification}
			/>
		)}
		</ModalContainer>
	);
}

