import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { MediumValueTextFill, MediumValueTextStroke } from '../../../core/text_styles';
import { useTranslation } from '../../../localization';

interface ConfirmBuyStarsProps {
  title: string;
  descriptionLines: string[];
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmBuyStars({ title, descriptionLines, onCancel, onConfirm }: ConfirmBuyStarsProps): ReactElement {
  const { t } = useTranslation();
  const line = (text: string, idx: number) => (
    <div key={idx} style={{ position: 'relative', height: 24, marginBottom: -6 }}>
      <div style={{ ...MediumValueTextStroke(), fontSize: 14, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' } as React.CSSProperties}>{text}</div>
      <div style={{ ...MediumValueTextFill(), fontSize: 14, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' } as React.CSSProperties}>{text}</div>
    </div>
  );

  return (
    <ModalContainer width={358} height={254} title={title} onClose={onCancel} showCloseButton={false} animateAppear>
      <div style={{ position: 'absolute', top: 52, left: 16 }}>
        {descriptionLines.map((t, i) => line(t, i))}
      </div>
      <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
        <Button text={t('footer_menu/shop/shop/button/cancel')} width={159} height={44} palette="blue" onClick={onCancel} />
      </div>
      <div style={{ position: 'absolute', bottom: 16, right: 16 }}>
        <Button text={t('footer_menu/shop/shop/button/confirm')} width={159} height={44} palette="green" onClick={onConfirm} />
      </div>
    </ModalContainer>
  );
}


