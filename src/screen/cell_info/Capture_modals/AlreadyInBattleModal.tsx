import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';
import { MediumValueTextFill, MediumValueTextStroke } from '../../../core/text_styles';

interface AlreadyInBattleModalProps {
  onClose: () => void;
}

export default function AlreadyInBattleModal({ onClose }: AlreadyInBattleModalProps): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';

  const title = t('map/combat/already_in_battle_title');
  const message = t('map/combat/already_in_battle_message');
  const buttonText = t('map/combat/button_ok');

  const renderLine = (text: string, idx: number) => (
    <div key={idx} style={{ position: 'relative', height: 24, marginBottom: idx === 0 ? 8 : -6 }}>
      <div style={{ ...MediumValueTextStroke(), fontSize: 14, position: 'absolute', top: 0, left: 0 } as React.CSSProperties}>{text}</div>
      <div style={{ ...MediumValueTextFill(), fontSize: 14, position: 'absolute', top: 0, left: 0 } as React.CSSProperties}>{text}</div>
    </div>
  );

  const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;

  // Разбиваем сообщение на строки для многострочного отображения
  const messageLines = message.split('\n').filter(line => line.trim());

  return (
    <ModalContainer 
      width={358} 
      height={220} 
      title={title} 
      onClose={onClose} 
      showCloseButton={false}
      animateAppear
      titleFontSize={titleFontSize}
    >
      <div style={{ position: 'absolute', top: 70, left: 16, right: 16, color: colors.white }}>
        {messageLines.map((line, i) => renderLine(line, i))}
      </div>
      <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)' }}>
        <Button 
          text={buttonText} 
          width={326} 
          height={44} 
          palette="green" 
          fontSize={isRussian ? 13 : 15} 
          onClick={onClose} 
        />
      </div>
    </ModalContainer>
  );
}

