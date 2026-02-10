import type { ReactElement } from 'react';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { useTranslation } from '../../../localization';

interface SkipTutorialConfirmProps {
  onClose: () => void;
  onConfirm: () => void;
}

export default function SkipTutorialConfirm({ onClose, onConfirm }: SkipTutorialConfirmProps): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <ModalContainer
      width={358}
      height={190}
      title={t('player_header/help/skip_tutorial_title')}
      onClose={onClose}
      showCloseButton={false}
      animateAppear={true}
      zIndex={200}
      titleFontSize='calc(var(--font-size-title) + 4px)'
    >
      {/* Текст предупреждения */}
      <div style={{
        position: 'absolute',
        top: 66,
        left: 16,
        right: 16,
      }}>
        <div style={{ position: 'relative', width: '100%' }}>
          {/* Контур */}
          <div style={{
            ...MediumValueTextStroke(),
            fontSize: isRussian ? 14 : 16,
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            lineHeight: isRussian ? '18px' : '20px',
          } as React.CSSProperties}>
            {t('player_header/help/skip_tutorial_text')}
          </div>
          {/* Заливка */}
          <div style={{
            ...MediumValueTextFill(),
            fontSize: isRussian ? 14 : 16,
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            lineHeight: isRussian ? '18px' : '20px',
          } as React.CSSProperties}>
            {t('player_header/help/skip_tutorial_text')}
          </div>
        </div>
      </div>
      
      {/* Кнопка "Вернуться к обучению" */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        left: 16
      }}>
        <Button
          text={t('player_header/help/skip_tutorial_cancel')}
          width={159}
          height={44}
          palette="blue"
          onClick={onClose}
          fontSize={isRussian ? 11 : 15}
        />
      </div>
      
      {/* Кнопка "Пропустить обучение" */}
      <div style={{
        position: 'absolute',
        bottom: 16,
        right: 16
      }}>
        <Button
          text={t('player_header/help/skip_tutorial_confirm')}
          width={159}
          height={44}
          palette="green"
          onClick={handleConfirm}
          fontSize={isRussian ? 11 : 15}
        />
      </div>
    </ModalContainer>
  );
}
