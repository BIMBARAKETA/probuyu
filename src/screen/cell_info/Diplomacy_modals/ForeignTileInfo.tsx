import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { TopStatText, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

interface TileModalForeignTileInfoProps {
  tile: ApiTile;
  onClose: () => void;
  role: Role;
  navigate: (
    next:
      | 'basic'
      | 'contribute'
      | 'defending'
      | 'unable_to_defend'
      | 'capture'
      | 'defended'
      | 'captured'
      | 'gold_contribution'
      | 'defence_tile'
      | 'upgrade'
      | 'donation'
      | 'armistice'
  ) => void;
  teamName: string;
  ownerName: string;
}

export default function TileModal_ForeignTileInfo({ onClose, navigate, teamName, ownerName, tile }: TileModalForeignTileInfoProps): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  const shortTeamName = teamName.length > 12 ? teamName.substring(0, 12) : teamName;
  const territory = getLocalizedZone(tile.zone, t);
  const level = String(tile.level ?? 1);
  const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;
  return (
    <ModalContainer
      onClose={onClose}
      width={358}
      height={420}
      animateAppear
      appearDurationMs={400}
      title={t('map/tile_info/title')}
      titleFontSize={titleFontSize}
    >

      <TopStatText text={t('map/diplomacy/actions_per_hour')} top={62} left={16} />

      <TeamInfo teamName={shortTeamName} ownerName={ownerName} top={98}>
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

      <ProgressBarHp currentHp={100} maxHp={100} top={264} left={14} />

      {/* Две кнопки: Armistice (слева) и Capture (справа) */}
      <Button
        text={t('map/diplomacy/button_armistice')}
        top={356}
        left={14}
        width={156}
        height={48}
        onClick={() => navigate('armistice')}
        palette="green"
      />
      <Button
        text={t('map/capture/button_capture')}
        top={356}
        left={184}
        width={156}
        height={48}
        onClick={() => navigate('capture')}
      />
    </ModalContainer>
  );
}


