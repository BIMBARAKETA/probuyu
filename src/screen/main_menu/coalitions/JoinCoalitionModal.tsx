import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { colors } from '../../../core/app_colors';

interface JoinCoalitionModalProps {
    coalitionName: string;
    onClose: () => void;
    onConfirm: () => Promise<void> | void;
}

export default function JoinCoalitionModal({ coalitionName, onClose, onConfirm }: JoinCoalitionModalProps): ReactElement {
    const [submitting, setSubmitting] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const handleConfirm = async () => {
        if (submitting) return;
        try {
            setSubmitting(true);
            setError(null);
            await onConfirm();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Failed to join coalition');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ModalContainer width={358} height={220} title="join coalition" onClose={onClose} animateAppear>
            <div style={{ position: 'absolute', top: 70, left: 16, right: 16, color: colors.white, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>
                <div style={{ fontSize: 14, textShadow: `0px 1px 0px ${colors.black}` }}>
                    Are you sure want to join {coalitionName} coalition?
                </div>
                {error && (
                    <div style={{ marginTop: 8, color: '#ff6b6b', fontSize: 12 }}>{error}</div>
                )}
            </div>
            <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
                <Button text="cancel" width={159} height={44} palette="blue" onClick={onClose} />
            </div>
            <div style={{ position: 'absolute', bottom: 16, right: 16, opacity: submitting ? 0.7 : 1, pointerEvents: submitting ? 'none' : 'auto' }}>
                <Button text="join" width={159} height={44} palette="green" onClick={handleConfirm} />
            </div>
        </ModalContainer>
    );
}


