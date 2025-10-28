import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { TopStatText, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';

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
}

export default function TileModal_ForeignTileInfo({ onClose, navigate }: TileModalForeignTileInfoProps): ReactElement {
  return (
    <ModalContainer onClose={onClose} width={358} height={420} animateAppear appearDurationMs={400} title="Tile info">
      {/* Только стрелка назад к последнему экрану (Defence successful) */}
      <div
        onClick={() => navigate('defended')}
        style={{
          position: 'absolute',
          top: 14,
          left: -86,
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

      <TopStatText text={`1 action per hour`} top={62} left={16} />

      <TeamInfo teamName="name team" ownerName="owner name" top={98}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue="south" rightLabel="level" rightValue="1" />
        </div>
      </TeamInfo>

      <ProgressBarHp currentHp={100} maxHp={100} top={264} left={14} />

      {/* Две кнопки: Armistice (слева) и Capture (справа) */}
      <Button text="armistice" top={356} left={14} width={156} height={48} onClick={() => navigate('armistice')} palette="green" />
      <Button text="capture" top={356} left={184} width={156} height={48} onClick={() => navigate('captured')} />
    </ModalContainer>
  );
}


