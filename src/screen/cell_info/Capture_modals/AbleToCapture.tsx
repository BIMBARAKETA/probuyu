import type { ReactElement } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import { getTileMaxHp } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { TopStatText, RedButton, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	onCapture: (tile: ApiTile) => void;
	totalDamage: number;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
}

export default function TileModal_AbleToCapture({ onClose, navigate, tile, factions, onCapture, totalDamage, notification, onCloseNotification }: TileModalAbleToCaptureProps): ReactElement {
	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? 'Unknown';
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? 'Unknown';
	const territory = tile.zone?.toUpperCase() ?? 'UNKNOWN';
	const level = tile.level?.toString() ?? '1';
	
	return (
        <ModalContainer onClose={onClose} width={358} height={420} animateAppear appearDurationMs={400} title="Tile info">
				
                {/* Стрелочка для перехода к UnableToDefend */}
                    <div 
                        onClick={() => navigate('unable_to_defend')}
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
				
                {/* Стрелочка для перехода к Defended */}
                    <div 
                        onClick={() => navigate('defended')}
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
				
				
				<TopStatText text={`attack 1 tiles per hour`} top={62} left={16} />
				<TeamInfo teamName={teamName} ownerName={ownerName} top={98}>
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
						<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue={territory} rightLabel="level" rightValue={level} />
					</div>
				</TeamInfo>
				<ProgressBarHp currentHp={tile.hp} maxHp={getTileMaxHp(tile.level)} totalDamage={totalDamage} top={264} left={14} />
                
                <RedButton text="capture" top={356} left={14} width={326} height={48} onClick={() => onCapture(tile)} />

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
