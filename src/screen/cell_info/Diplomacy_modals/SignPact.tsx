import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { proposeTruce } from '../../../api/diplomacy';
import { fetchCoalitionByFactionId } from '../../../api/coalitions';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';

interface SignPactProps {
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
      | 'mine_info'
      | 'test'
      | 'faction'
      | 'faction_members_list'
      | 'remove_player'
      | 'promote_player'
      | 'create_task'
      | 'delete_task'
      | 'update_task'
      | 'foreign_tile_info'
      | 'armistice'
      | 'declare_war'
      | 'sign_pact'
  ) => void;
  onSetDiplomacy: (status: 'neutrality' | 'pact' | 'war', timer: string) => void;
}

export default function SignPact({ tile, navigate, onSetDiplomacy }: SignPactProps): ReactElement {
  const handleBack = () => navigate('armistice');
  const handleConfirm = async () => {
    try {
      const factionId = tile.faction_id;
      if (!factionId) throw new Error('No target coalition selected');
      const coalition = await fetchCoalitionByFactionId(factionId);
      if (!coalition?.id) throw new Error('Target coalition not found');
      await proposeTruce({ target_coalition_id: coalition.id });
      onSetDiplomacy('pact', '00:49:10 minutes left');
    } catch (e) {
      console.error('Failed to sign pact:', e);
    } finally {
      navigate('armistice');
    }
  };

  const line = (text: string, idx: number) => (
    <div key={idx} style={{ position: 'relative', height: 24, marginBottom: -6 }}>
      <div style={{
        ...MediumValueTextStroke(),
        fontSize: 14,
        position: 'absolute',
        top: 0,
        left: 0,
        whiteSpace: 'nowrap'
      } as React.CSSProperties}>{text}</div>
      <div style={{
        ...MediumValueTextFill(),
        fontSize: 14,
        position: 'absolute',
        top: 0,
        left: 0,
        whiteSpace: 'nowrap'
      } as React.CSSProperties}>{text}</div>
    </div>
  );

  const textLines = [
    'You propose to form an alliance with',
    'this faction. The Pact provides support,',
    'joint bonuses, and a cessation of all',
    'hostilities. After signing the pact, war',
    'cannot be declared until it expires or',
    'the agreement is broken.'
  ];

  return (
    <ModalContainer
      width={358}
      height={254}
      title="sign pact"
      onClose={handleBack}
      showCloseButton={false}
      animateAppear={true}
    >
      <div style={{ position: 'absolute', top: 52, left: 16 }}>
        {textLines.map((t, i) => line(t, i))}
      </div>

      {/* Кнопки */}
      <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
        <Button text="cancel" width={159} height={44} palette="blue" onClick={handleBack} />
      </div>
      <div style={{ position: 'absolute', bottom: 16, right: 16 }}>
        <Button text="sign pact" width={159} height={44} palette="green" onClick={handleConfirm} />
      </div>
    </ModalContainer>
  );
}


