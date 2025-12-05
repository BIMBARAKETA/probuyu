import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { declareWar as apiDeclareWar } from '../../../api/diplomacy';
import { fetchCoalitionByFactionId } from '../../../api/coalitions';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { useTranslation } from '../../../localization';

interface DeclareWarProps {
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
  ) => void;
  onSetDiplomacy: (status: 'neutrality' | 'pact' | 'war', timer: string) => void;
}

export default function DeclareWar({ tile, navigate, onSetDiplomacy }: DeclareWarProps): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  const handleBack = () => navigate('armistice');
  const handleConfirm = async () => {
    try {
      const factionId = tile.faction_id;
      if (!factionId) throw new Error('No target coalition selected');
      const coalition = await fetchCoalitionByFactionId(factionId);
      if (!coalition?.id) throw new Error('Target coalition not found');
      await apiDeclareWar({ target_coalition_id: coalition.id });
      onSetDiplomacy('war', '00:49:10 minutes left');
    } catch (e) {
      console.error('Failed to declare war:', e);
    } finally {
      navigate('armistice');
    }
  };

  const line = (text: string, idx: number) => (
    <div key={idx} style={{ position: 'relative', marginBottom: 0 }}>
      <div style={{
        ...MediumValueTextStroke(),
        fontSize: isRussian ? 13 : 15,
        lineHeight: isRussian ? '13px' : '15px',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        whiteSpace: 'normal'
      } as React.CSSProperties}>{text}</div>
      <div style={{
        ...MediumValueTextFill(),
        fontSize: isRussian ? 13 : 15,
        lineHeight: isRussian ? '13px' : '15px',
        position: 'relative',
        top: 0,
        left: 0,
        width: '100%',
        whiteSpace: 'normal'
      } as React.CSSProperties}>{text}</div>
    </div>
  );

  const textLines = [t('map/diplomacy/declare_war_text')];

  return (
    <ModalContainer
      width={358}
      height={254}
      title={t('map/diplomacy/declare_war_title')}
      onClose={handleBack}
      showCloseButton={false}
      animateAppear={true}
    >
      <div style={{ position: 'absolute', top: 52, left: 16, width: 326 }}>
        {textLines.map((t, i) => line(t, i))}
      </div>

      {/* Кнопки */}
      <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
        <Button text={t('map/diplomacy/button_cancel')} width={159} height={44} palette="blue" onClick={handleBack} />
      </div>
      <div style={{ position: 'absolute', bottom: 16, right: 16 }}>
        <Button text={t('map/diplomacy/button_declare_war')} width={159} height={44} palette="red" onClick={handleConfirm} />
      </div>
    </ModalContainer>
  );
}


