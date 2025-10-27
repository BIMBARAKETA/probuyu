import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { GoalProgress } from '../../../shared/widgets/progress';
import { initiateTileUpgrade } from '../../../api/game';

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
	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? 'Unknown';
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? 'Unknown';
	const territory = tile.zone?.toUpperCase() ?? 'UNKNOWN';
	const level = tile.level?.toString() ?? '1';
	const [isLoading, setIsLoading] = useState(false);
	
	// Получаем стоимость улучшения для текущего уровня
	const upgradeCost = getUpgradeCost(tile.level);
	
	const handleInitiateUpgrade = async () => {
		if (isLoading) return;
		
		setIsLoading(true);
		try {
			console.log(`🔧 Initiating upgrade for tile ${tile.id}...`);
			await initiateTileUpgrade(tile.id);
			console.log('✅ Upgrade initiated successfully, opening donation modal');
			navigate('donation');
		} catch (error) {
			console.error('❌ Failed to initiate upgrade:', error);
		} finally {
			setIsLoading(false);
		}
	};
	
	return (
		<ModalContainer onClose={onClose} width={358} height={372} animateAppear appearDurationMs={400} title="Contribute to Tile">
			
			{/* Стрелочка для перехода к Basic */}
        <div 
          onClick={() => navigate('basic')}
					style={{
						position: 'absolute',
						top: 14,
						left: -86, // Еще на 100px влево (выходит за край)
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.white,
						background: colors.blue_container,
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					←
        </div>
			
			{/* Стрелочка для перехода к Defending */}
        <div 
          onClick={() => navigate('defending')}
					style={{
						position: 'absolute',
						top: 14,
						right: -40, // Справа, выходит за край
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.white,
						background: colors.blue_container,
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					→
        </div>
			
			<TeamInfo teamName={teamName} ownerName={ownerName}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue={territory} rightLabel="level" rightValue={level} />
				</div>
			</TeamInfo>
			<GoalProgress current={0} max={upgradeCost} top={234} left={14} />
      <Button 
				text="Contribute gold" 
				top={308} 
				left={14} 
        onClick={handleInitiateUpgrade}
				palette="green"
			/>
		</ModalContainer>
	);
}
