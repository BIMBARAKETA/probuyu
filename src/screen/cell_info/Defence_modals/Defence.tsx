import type { ReactElement } from 'react';
import React, { useState } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { ButtonMaskOverlay, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TimeWithBg } from '../../../shared/widgets/status';
import { Button } from '../../../shared/widgets';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { useTranslation } from '../../../localization';

interface TileModalDefenceProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	onDefend: (tile: ApiTile) => Promise<void>;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	yourDefense?: number;
	totalDefense?: number;
}

export default function TileModalDefence({ tile, factions: _factions, onClose, onDefend, notification, onCloseNotification, yourDefense, totalDefense }: TileModalDefenceProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	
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

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={458}
			animateAppear
			appearDurationMs={400}
			title={t('map/defence/defence_tile_title')}
			titleFontSize={titleFontSize}
		>
			<TimeWithBg top={62} left={16} hours={0} minutes={0} seconds={0} />
			<DetailedInfoWidget
				top={116}
				tileData={{ zone: tile.zone, level: tile.level, texture: tile.texture }}
				infoBlocks={{
					count: 2,
					blocks: [
						{ topText: 'Your defense', bottomText: String(yourDefense ?? 0) },
						{ topText: 'Defense', bottomText: String(totalDefense ?? 0) },
					],
				}}
			/>
			
		{/* Кнопка Defend */}
		<Button 
			text={t('map/defence/button_defend')}
			top={394} 
			left={14} 
			onClick={handleDefendClick} 
			palette="green"
		/>
    
    {/* Маска на кнопке: показываем только во время блокировки (анимации) */}
    <ButtonMaskOverlay top={394} left={14} width={326} height={48} isVisible={isButtonDisabled} zIndex={35} />
		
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

