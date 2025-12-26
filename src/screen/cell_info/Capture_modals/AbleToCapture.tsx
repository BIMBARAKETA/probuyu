import type { ReactElement } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { TopStatText, Button, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
	 	navigate?: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	onCapture: (tile: ApiTile) => void;
	totalDamage: number;
	currentHp?: number; // Текущее HP из tileDamage или боевого статуса
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
}

export default function TileModal_AbleToCapture({ onClose, tile, factions, onCapture, totalDamage, currentHp, notification, onCloseNotification, navigate: _navigate }: TileModalAbleToCaptureProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// Найти фракцию по tile.faction_id
	const faction = factions.find((f) => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? t('map/tile_info/unknown');
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? t('map/tile_info/unknown');
	const territory = getLocalizedZone(tile.zone, t);
	const level = tile.level?.toString() ?? '1';

	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;
	
	return (
        <ModalContainer
			onClose={onClose}
			width={358}
			height={420}
			animateAppear
			appearDurationMs={400}
			title={t('map/capture/capture_tile_title')}
			titleFontSize={titleFontSize}
		>
				
				{/* Стрелочки перехода убраны по требованию */}
				
				
				<TopStatText text={t('map/capture/attack_tiles_per_hour', { count: 1 })} top={62} left={16} />
				<TeamInfo teamName={teamName} ownerName={ownerName} top={98}>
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
				<ProgressBarHp currentHp={currentHp ?? tile.hp} maxHp={tile.hp} totalDamage={totalDamage} top={264} left={14} />
                
                <Button 
					text={t('map/capture/button_capture')} 
					top={356} 
					left={14} 
					width={326} 
					height={48} 
					onClick={() => onCapture(tile)} 
					disabled={!tile.is_attackable}
				/>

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
