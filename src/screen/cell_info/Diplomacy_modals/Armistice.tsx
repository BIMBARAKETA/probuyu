import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { TopStatText, Button } from '../../../shared/widgets';
import ButtonMaskOverlay from '../../../shared/widgets/ButtonMaskOverlay';
import { ModalContainer } from '../../../shared/widgets/containers';
import { InfoBlock, TeamInfo } from '../../../shared/widgets/info';
import SecondaryInfoText from '../../../shared/widgets/info/SecondaryInfoText';
import { BoldTitle } from '../../../core/text_styles';

// Внутренний контейнер статуса (как InnerContainer в Donation)
function StatusInnerContainer({ valueText }: { valueText: string }): React.ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 264,
      left: 14,
      width: 326,
      height: 86,
      background: colors.blue_light_bright_container,
      borderRadius: 11,
      border: `1px solid ${colors.black}`,
      zIndex: 40,
    }}>
      <div style={{
        ...BoldTitle(),
        fontSize: 16,
        position: 'absolute',
        top: 4,
        left: 12,
        color: colors.blue_font_outline,
        WebkitTextStroke: `1px ${colors.blue_font}`,
        textStroke: `1px ${colors.blue_font}`,
        zIndex: 80,
      } as React.CSSProperties}>status</div>
      <StatusAdditionalRectangle valueText={valueText} />
    </div>
  );
}

// Нижний темный прямоугольник (как AdditionalRectangle в Donation)
function StatusAdditionalRectangle({ valueText }: { valueText: string }): React.ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 86 - 52 - 2,
      left: 0,
      width: 324,
      height: 52,
      background: colors.blue_container,
      borderRadius: '0 0 10px 10px',
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_elem_shadow_bright}`,
      zIndex: 70,
    }}>
      <SecondaryInfoText text={valueText} top={12} left={12} variant="default" fontSize={16} />
    </div>
  );
}

interface TileModalArmisticeProps {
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
      | 'foreign_tile_info'
      | 'armistice'
      | 'declare_war'
      | 'sign_pact'
  ) => void;
  diplomacyStatus: 'neutrality' | 'pact' | 'war';
  onResetDiplomacy?: () => void;
  teamName: string;
  ownerName: string;
}

export default function TileModal_Armistice({ tile, onClose, navigate, diplomacyStatus, onResetDiplomacy: _onResetDiplomacy, teamName, ownerName }: TileModalArmisticeProps): ReactElement {
  const statusValue = diplomacyStatus;
  const timerText = '1 action per hour';
  const isSignPactDisabled = statusValue === 'pact';
  const isDeclareWarDisabled = statusValue === 'war';
  const shortTeamName = teamName.length > 12 ? teamName.substring(0, 12) : teamName;
  const territory = tile.zone?.toUpperCase() ?? 'UNKNOWN';
  const level = String(tile.level ?? 1);
  return (
    <ModalContainer onClose={onClose} width={358} height={470} animateAppear appearDurationMs={400} title="Diplomacy info">

      <TopStatText text={timerText} top={62} left={16} />

      {/* Карточка команды */}
      <TeamInfo teamName={shortTeamName} ownerName={ownerName} top={98}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue={territory} rightLabel="level" rightValue={level} />
        </div>
      </TeamInfo>

      {/* Статус как в Donation (InnerContainer + AdditionalRectangle) */}
      <StatusInnerContainer valueText={statusValue} />

      {/* Кнопки действий */}
      <Button text="sign a pact" top={356} left={14} width={326} height={48} palette="green" onClick={() => navigate('sign_pact')} />
      <ButtonMaskOverlay top={356} left={14} width={326} height={48} isVisible={isSignPactDisabled} zIndex={20} />
      <Button text="declare war" top={410} left={14} width={326} height={48} onClick={() => navigate('declare_war')} />
      <ButtonMaskOverlay top={410} left={14} width={326} height={48} isVisible={isDeclareWarDisabled} zIndex={20} />
    </ModalContainer>
  );
}


