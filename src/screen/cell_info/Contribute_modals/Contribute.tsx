import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { GoalProgress } from '../../../shared/widgets/progress';
import { initiateTileUpgrade } from '../../../api/game';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

// Функция для получения стоимости улучшения в зависимости от уровня
function getUpgradeCost(currentLevel: number): number {
	switch (currentLevel) {
		case 1: return 100;   // Уровень 1 → 2
		case 2: return 250;   // Уровень 2 → 3
		case 3: return 500;   // Уровень 3 → 4
		case 4: return 1000;  // Уровень 4 (максимальный)
		default: return 100;  // Fallback для неизвестных уровней
	}
}

interface TileModalContributeProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
}

export default function TileModal_Contribute({ tile, factions, onClose, navigate }: TileModalContributeProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? t('map/tile_info/unknown');
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? t('map/tile_info/unknown');
	const territory = getLocalizedZone(tile.zone, t);
	const level = tile.level?.toString() ?? '1';
	const [isLoading, setIsLoading] = useState(false);
	
	// Получаем стоимость улучшения для текущего уровня
	const upgradeCost = getUpgradeCost(tile.level);
	
	const handleInitiateUpgrade = async () => {
		if (isLoading) return;
		
		setIsLoading(true);
		try {
			// console.log(`🔧 Initiating upgrade for tile ${tile.id}...`);
			await initiateTileUpgrade(tile.id);
			// console.log('✅ Upgrade initiated successfully');
		} catch (error) {
			console.error('❌ Failed to initiate upgrade (opening donation modal anyway for UX):', error);
		} finally {
			setIsLoading(false);
			// Всегда открываем следующую модалку, даже если апи упало,
			// чтобы не ломать UX при тестах / временных ошибках бэка
			navigate('donation');
		}
	};
	
	// Уменьшаем заголовок на 2px для русского, как в TileInfo
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={372}
			animateAppear
			appearDurationMs={400}
			title={t('map/contribute/title')}
			titleFontSize={titleFontSize}
		>
			
			{/* Стрелочки перехода убраны по требованию */}
			
			<TeamInfo teamName={teamName} ownerName={ownerName}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock
						bottom={0}
						left={-1}
						width={162.5}
						height={58}
						leftLabel={t('map/tile_info/territory')}
						leftValue={territory}
						rightLabel={t('map/tile_info/level')}
						rightValue={level}
						valueFontSize={isRussian ? 'calc(var(--font-size-medium) + 2px)' : undefined}
					/>
				</div>
			</TeamInfo>
			<GoalProgress
				current={0}
				max={upgradeCost}
				top={234}
				left={14}
				fontSize={isRussian ? 'calc(var(--font-size-medium) + 2px)' : undefined}
			/>
      <Button 
				text={t('map/contribute/button_contribute_gold')} 
				top={308} 
				left={14} 
        onClick={handleInitiateUpgrade}
				palette="green"
			/>
		</ModalContainer>
	);
}
