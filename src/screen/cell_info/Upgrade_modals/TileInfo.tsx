import type { ReactElement } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

interface TileModalTileInfoProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_list' | 'boosts' | 'talent') => void;
}

export default function TileModal_TileInfo({ tile, factions, onClose, navigate }: TileModalTileInfoProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// Для русского уменьшаем заголовок на 2px, как просили
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;
	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? t('map/tile_info/unknown');
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? t('map/tile_info/unknown');
	const territory = getLocalizedZone(tile.zone, t);
	const level = tile.level?.toString() ?? '1';
	
	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={302}
			animateAppear
			appearDurationMs={400}
			title={t('map/tile_info/title')}
			titleFontSize={titleFontSize}
		>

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
            <Button
				text={t('map/tile_info/upgrade_button')}
				top={238}
				left={14}
				onClick={() => navigate('upgrade')}
				palette="green"
			/>
		</ModalContainer>
	);
}
