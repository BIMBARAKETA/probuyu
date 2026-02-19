import type { ReactElement } from 'react';
import React, { useState } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { Button, ScrollPanel } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { GoalProgress } from '../../../shared/widgets/progress';
import { initiateTileUpgrade } from '../../../api/game';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

// Fallback стоимость улучшения (если сервер не прислал gold_to_next_level)
function getUpgradeCostFallback(currentLevel: number): number {
	switch (currentLevel) {
		case 1: return 100;   // Уровень 1 → 2
		case 2: return 250;   // Уровень 2 → 3
		case 3: return 500;   // Уровень 3 → 4
		case 4: return 1000;  // Уровень 4 (максимальный)
		default: return 100;
	}
}

interface TileModalContributeProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	onSetNotification?: (notification: { text: string; palette: 'green' | 'red' } | null) => void;
}

export default function TileModal_Contribute({ tile, factions, onClose, navigate, onSetNotification }: TileModalContributeProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const isCapital = factions.some(f => f.capital_tile_id === tile.id);

	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? t('map/tile_info/unknown');
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? t('map/tile_info/unknown');
	const territory = getLocalizedZone(tile.zone, t);
	const level = tile.level?.toString() ?? '1';
	const [isLoading, setIsLoading] = useState(false);
	
	// Стоимость улучшения до следующего уровня — берём с сервера (gold_to_next_level),
	// чтобы не держать хардкод в UI.
	const upgradeCost = (tile.gold_to_next_level ?? getUpgradeCostFallback(tile.level)) || 0;
	
	const handleInitiateUpgrade = async () => {
		if (isLoading) return;
		
		setIsLoading(true);
		onSetNotification?.(null);
		try {
			// console.log(`🔧 Initiating upgrade for tile ${tile.id}...`);
			await initiateTileUpgrade(tile.id);
			// console.log('✅ Upgrade initiated successfully');
			// Переходим дальше только при успехе (иначе модалка "пропадает" и UX ломается)
			navigate('donation');
	} catch (error) {
		console.error('❌ Failed to initiate upgrade:', error);
		const errorMsg = error instanceof Error ? error.message : String(error);
		
		// Определяем понятное сообщение в зависимости от типа ошибки
		let userMessage = t('notifications/map/initiate_failed');
		if (errorMsg.includes('Level higher than capital')) {
			userMessage = t('notifications/map/level_higher_than_capital');
		} else if (errorMsg.includes('Neighbors upgrade in progress')) {
			userMessage = t('notifications/map/neighbors_upgrading');
		} else if (errorMsg.includes('not enough gold') || errorMsg.includes('insufficient')) {
			userMessage = t('notifications/map/not_enough_gold');
		} else if (errorMsg.includes('expired') || errorMsg.includes('ended')) {
			userMessage = t('notifications/map/upgrade_time_expired');
		}
		
		onSetNotification?.({ text: userMessage, palette: 'red' });
	} finally {
		setIsLoading(false);
	}
	};
	
	// Увеличиваем заголовок на 4px для русского, как в модалке Захват клетки
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;

	const modalContentRef = React.useRef<HTMLDivElement>(null);
	const [modalRenderedHeight, setModalRenderedHeight] = useState<number>(495);

	React.useEffect(() => {
		const el = modalContentRef.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			setModalRenderedHeight(entry.contentRect.height);
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const scrollPanelTop = 62;
	const scrollPanelBottomPadding = 12;
	const desiredHeight = 417;
	const availableHeight = modalRenderedHeight - scrollPanelTop - scrollPanelBottomPadding;
	const scrollPanelHeight = Math.min(desiredHeight, Math.max(100, availableHeight));

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={495}
			animateAppear
			appearDurationMs={400}
			title={t('map/contribute/title')}
			titleFontSize={titleFontSize}
		>
			<div ref={modalContentRef} style={{ position: 'absolute', inset: 0 }}>
			
			{/* Стрелочки перехода убраны по требованию */}

			<ScrollPanel
				top={scrollPanelTop}
				left={16}
				width={326}
				height={scrollPanelHeight}
				noBorder
			>
				<div style={{ position: 'relative', height: desiredHeight }}>
					<DetailedInfoWidget
						top={0}
						isCapital={isCapital}
						tileData={{
							zone: tile.zone,
							level: tile.level,
							texture: tile.texture,
						}}
						infoBlocks={{
							count: 3,
							blocks: [
								{ topText: t('map/tile_info/level'), bottomText: level },
								{ topText: t('map/tile_info/hp'), bottomText: tile.hp?.toString() ?? '0' },
								{ topText: t('map/tile_info/territory'), bottomText: territory },
							],
						}}
						language={language}
					/>
					<GoalProgress
						current={0}
						max={upgradeCost}
						top={301}
						left={-2}
						fontSize={isRussian ? 'calc(var(--font-size-medium) + 2px)' : undefined}
					/>
					<Button 
						text={t('map/contribute/button_contribute_gold')} 
						top={369} 
						left={-2} 
						onClick={handleInitiateUpgrade}
						palette="green"
					/>
				</div>
			</ScrollPanel>
			</div>
		</ModalContainer>
	);
}
