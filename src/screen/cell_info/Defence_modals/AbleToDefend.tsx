import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { getTileMaxHp } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { AttackAlert, Button } from '../../../shared/widgets';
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
	battleTimeRemaining?: number; // Оставшееся время в секундах (end_time - server_time)
}

export default function TileModal_AbleToDefend({ tile, factions, onClose, navigate, battleTimeRemaining }: TileModalAbleToDefendProps): ReactElement {
	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? 'Unknown';
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? 'Unknown';
	const territory = tile.zone?.toUpperCase() ?? 'UNKNOWN';
	const level = tile.level?.toString() ?? '1';
	// Таймер до конца битвы
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
	
	useEffect(() => {
		if (battleTimeRemaining === undefined) return;
		
		// Инициализируем таймер значением с сервера
		let remaining = battleTimeRemaining;
		
		const updateTimer = () => {
			setTimeRemaining({
				hours: Math.floor(remaining / 3600),
				minutes: Math.floor((remaining % 3600) / 60),
				seconds: remaining % 60
			});
			remaining = Math.max(0, remaining - 1);
		};
		
		updateTimer(); // Сразу показываем начальное значение
		const interval = setInterval(updateTimer, 1000);
		return () => clearInterval(interval);
	}, [battleTimeRemaining]);
	
	return (
		<ModalContainer onClose={onClose} width={358} height={458} animateAppear appearDurationMs={400} title="Tile info">
			
			{/* Стрелочки перехода убраны по требованию */}
			
			
			<AttackAlert top={98} left={14} />
			<TeamInfo teamName={teamName} ownerName={ownerName} top={134}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue={territory} rightLabel="level" rightValue={level} />
				</div>
		</TeamInfo>
		<AttackTime hours={timeRemaining.hours} minutes={timeRemaining.minutes} seconds={timeRemaining.seconds} top={62} left={14} />
		<ProgressBarHp currentHp={tile.hp} maxHp={getTileMaxHp(tile.level)} top={300} left={14} />
      <Button text="defend" top={394} left={14} onClick={() => navigate('defence_tile')} palette="green" />
		</ModalContainer>
	);
}
