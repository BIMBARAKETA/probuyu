import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';

interface ExcludeFactionModalProps {
    factionName: string;
    onClose: () => void;
    onConfirm: () => Promise<void> | void;
}

export default function ExcludeFactionModal({ factionName, onClose, onConfirm }: ExcludeFactionModalProps): ReactElement {
    const { t, language } = useTranslation();
    const isRussian = language === 'ru';
    const [submitting, setSubmitting] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const handleConfirm = async () => {
        if (submitting) return;
        try {
            setSubmitting(true);
            setError(null);
            await onConfirm();
        } catch (e) {
            setError(e instanceof Error ? e.message : t('coalitions/modal_exclude/error_failed'));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ModalContainer width={358} height={190} title={t('coalitions/modal_exclude/title')} onClose={onClose} animateAppear>
            <div style={{ position: 'absolute', top: 54, left: 16, right: 16, color: colors.white, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>
                <div style={{ fontSize: isRussian ? 13 : 14, textShadow: `0px 1px 0px ${colors.black}`, lineHeight: '20px' }}>
                    {t('coalitions/modal_exclude/text', { factionName })}
                </div>
                {error && (
                    <div style={{ marginTop: 8, color: '#ff6b6b', fontSize: 12 }}>{error}</div>
                )}
            </div>
            <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', opacity: submitting ? 0.7 : 1, pointerEvents: submitting ? 'none' : 'auto' }}>
                <Button text={t('coalitions/modal_exclude/button_exclude')} width={326} height={44} palette="red" fontSize={isRussian ? 13 : 15} onClick={handleConfirm} />
            </div>
        </ModalContainer>
    );
}


