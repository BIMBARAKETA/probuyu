import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';

interface ConfirmCoalitionActionModalProps {
  action: 'leave' | 'delete';
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function ConfirmCoalitionActionModal({ action, onClose, onConfirm }: ConfirmCoalitionActionModalProps): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const title = action === 'delete' ? t('coalitions/modal_confirm/title_delete') : t('coalitions/modal_confirm/title_leave');
  const message = action === 'delete' ? t('coalitions/modal_confirm/text_delete') : t('coalitions/modal_confirm/text_leave');

  const handleConfirm = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      setError(null);
      await onConfirm();
    } catch (e) {
      setError(e instanceof Error ? e.message : t('coalitions/modal_confirm/error_failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalContainer width={358} height={220} title={title} onClose={onClose} animateAppear>
      <div style={{ position: 'absolute', top: 70, left: 16, right: 16, color: colors.white, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>
        <div style={{ fontSize: 14, textShadow: `0px 1px 0px ${colors.black}` }}>{message}</div>
        {error && <div style={{ marginTop: 8, color: '#ff6b6b', fontSize: 12 }}>{error}</div>}
      </div>
      <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
        <Button text={t('coalitions/modal_confirm/button_cancel')} width={159} height={44} palette="blue" fontSize={isRussian ? 13 : 15} onClick={onClose} />
      </div>
      <div style={{ position: 'absolute', bottom: 16, right: 16, opacity: submitting ? 0.7 : 1, pointerEvents: submitting ? 'none' : 'auto' }}>
        <Button text={t('coalitions/modal_confirm/button_confirm')} width={159} height={44} palette="red" fontSize={isRussian ? 13 : 15} onClick={handleConfirm} />
      </div>
    </ModalContainer>
  );
}


