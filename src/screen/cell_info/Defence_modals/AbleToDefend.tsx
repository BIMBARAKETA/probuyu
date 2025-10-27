import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { getTileMaxHp } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { AttackAlert, NotifyBanner, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';
import { AttackTime } from '../../../shared/widgets/status';

interface TileModalAbleToDefendProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	battleEndTime?: number; // Unix timestamp in milliseconds
}

export default function TileModal_AbleToDefend({ tile, factions, onClose, navigate, battleEndTime }: TileModalAbleToDefendProps): ReactElement {
	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? 'Unknown';
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? 'Unknown';
	const territory = tile.zone?.toUpperCase() ?? 'UNKNOWN';
	const level = tile.level?.toString() ?? '1';
	const maxHp = getTileMaxHp(tile.level);
	
	// Таймер до конца битвы
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
	
	useEffect(() => {
		if (!battleEndTime) return;
		
		const updateTimer = () => {
			const now = Date.now();
			const remaining = Math.max(0, Math.floor((battleEndTime - now) / 1000));
			setTimeRemaining({
				hours: Math.floor(remaining / 3600),
				minutes: Math.floor((remaining % 3600) / 60),
				seconds: remaining % 60
			});
		};
		
		updateTimer();
		const interval = setInterval(updateTimer, 1000);
		return () => clearInterval(interval);
	}, [battleEndTime]);
	
	return (
		<ModalContainer onClose={onClose} width={358} height={458} animateAppear appearDurationMs={400} title="Tile info">
			
			{/* Стрелочка для перехода к Contribute */}
        <div 
          onClick={() => navigate('contribute')}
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
			
			{/* Стрелочка для перехода к UnableToDefend */}
        <div 
          onClick={() => navigate('unable_to_defend')}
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
			
			
			<AttackAlert top={98} left={14} />
			<TeamInfo teamName={teamName} ownerName={ownerName} top={134}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue={territory} rightLabel="level" rightValue={level} />
				</div>
			</TeamInfo>
			<AttackTime hours={0} minutes={30} seconds={31} top={62} left={14} />
			<ProgressBarHp currentHp={75} maxHp={100} top={300} left={14} />
      <Button text="defend" top={394} left={14} onClick={() => navigate('defence_tile')} palette="green" />
		{showNotification && (
			<NotifyBanner 
				text="defence successful" 
				palette="green" 
				isVisible={showNotification}
				onClose={() => setShowNotification(false)}
			/>
		)}
		</ModalContainer>
	);
}
