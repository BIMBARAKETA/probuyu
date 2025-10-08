import type { ReactElement } from 'react';
// React import not needed (TSX auto import for types only)
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { ButtonMaskOverlay, NotifyBanner, RedButton } from '../../../shared/widgets';
import { ModalContainer, InnerContainerBlue, AdditionalBluePanel } from '../../../shared/widgets/containers';
import { ProgressBarHp, ProgressBar, GoalProgress } from '../../../shared/widgets/progress';
import { AttackTime } from '../../../shared/widgets/status';

interface TileModalAllWidgetsProps {
  onClose: () => void;
}

export default function TileModal_AllWidgets({ onClose }: TileModalAllWidgetsProps): ReactElement {
  // Базовые левые координаты для 4 «колонок»
  const L1 = 392;  // ~14 + 358 + 20
  const L2 = 770;  // L1 + 358 + 20
  const L3 = 1148; // L2 + 358 + 20

  return (
    <ModalContainer onClose={onClose} width={358 * 4} height={820} animateAppear appearDurationMs={400} title="All Widgets">

      {/* Верхний баннер (будет на -100px от верха контейнера) */}
      <NotifyBanner text="defence successful" palette="green" isVisible={true} />

      {/* Колонка 1 (слева) — TeamInfo и InfoBlock убраны */}

      {/* Колонка 2 */}
      <AttackTime hours={0} minutes={30} seconds={31} top={62} left={L1} />
      <ProgressBar progress={60} top={170} left={L1 + 14} length={302} height={12} zIndex={50} />
      <ProgressBarHp currentHp={64} maxHp={100} top={210} left={L1} />

      {/* Колонка 3 */}
      
      <GoalProgress current={420} max={1000} top={180} left={L2} />
      {/* HP-инфоблок убран: теперь используется универсальный InfoBlock */}
      <RedButton text="primary" top={330} left={L2} palette="blue" />

      {/* Колонка 4 */}
      <InnerContainerBlue top={62} left={L3} height={180}>
        <AdditionalBluePanel anchor="bottom" height={60} borderTop={{ enabled: true, color: colors.blue_elem_shadow_bright }}>
          <div style={{ position: 'absolute', top: 12, left: 12, color: colors.white }}>panel</div>
        </AdditionalBluePanel>
      </InnerContainerBlue>
      <ButtonMaskOverlay top={260} left={L3} width={326} height={48} isVisible={false} />
    </ModalContainer>
  );
}


