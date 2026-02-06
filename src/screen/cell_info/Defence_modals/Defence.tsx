import type { ReactElement } from 'react';
import React, { useState } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { ButtonMaskOverlay } from '../../../shared/widgets';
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
	yourDefense?: number;
	totalDefense?: number;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
}

export default function TileModalDefence({ tile, factions, onClose, onDefend, yourDefense, totalDefense }: TileModalDefenceProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [defenseCooldownSeconds, setDefenseCooldownSeconds] = useState<number>(0);
	const isCapital = factions.some(f => f.capital_tile_id === tile.id);

	React.useEffect(() => {
		setDefenseCooldownSeconds(Math.max(0, Number((tile as any).defense_cooldown_seconds ?? 0)));
	}, [tile.id, (tile as any).defense_cooldown_seconds]);

	React.useEffect(() => {
		if (defenseCooldownSeconds <= 0) return;
		const id = window.setInterval(() => {
			setDefenseCooldownSeconds(prev => Math.max(0, prev - 1));
		}, 1000);
		return () => window.clearInterval(id);
	}, [defenseCooldownSeconds]);
	
	const [isButtonDisabled, setIsButtonDisabled] = useState(false);

	const handleDefendClick = async () => {
		if (defenseCooldownSeconds > 0) return;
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
				isCapital={isCapital}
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
			text={
				defenseCooldownSeconds > 0
					? `${t('map/defence/button_defend')} (${defenseCooldownSeconds}s)`
					: t('map/defence/button_defend')
			}
			top={394} 
			left={14} 
			onClick={handleDefendClick} 
			palette="green"
			disabled={isButtonDisabled || defenseCooldownSeconds > 0}
		/>
    
    {/* Маска на кнопке: показываем только во время блокировки (анимации) */}
    <ButtonMaskOverlay top={394} left={14} width={326} height={48} isVisible={isButtonDisabled} zIndex={35} />
		
		</ModalContainer>
	);
}

