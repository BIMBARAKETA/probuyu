import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Button } from '../../../shared/widgets';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';

interface CreateCoalitionModalProps {
    onClose: () => void;
    onCreate: (name: string) => Promise<void> | void;
}

export default function CreateCoalitionModal({ onClose, onCreate }: CreateCoalitionModalProps): ReactElement {
    const { t, language } = useTranslation();
    const isRussian = language === 'ru';
    const [name, setName] = React.useState('');
    const [creating, setCreating] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const handleCreate = async () => {
        if (!name.trim()) { setError(t('coalitions/modal_create/error_empty')); return; }
        try {
            setCreating(true);
            setError(null);
            await onCreate(name.trim());
        } catch (e) {
            setError(e instanceof Error ? e.message : t('coalitions/modal_create/error_failed'));
        } finally {
            setCreating(false);
        }
    };

    return (
        <ModalContainer width={358} height={220} title={t('coalitions/modal_create/title')} onClose={onClose} animateAppear>
            <div style={{ position: 'absolute', top: 62, left: 16, right: 16 }}>
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('coalitions/modal_create/placeholder')}
                    maxLength={40}
                    style={{
                        width: '100%',
                        height: 40,
                        padding: '8px 12px',
                        borderRadius: 8,
                        border: `1px solid ${colors.blue_divider}`,
                        outline: 'none',
                        fontFamily: 'Bowlby One SC, cursive, sans-serif',
                        fontSize: 14,
                        color: colors.black,
                    }}
                />
                {error && (
                    <div style={{ marginTop: 8, color: '#ff6b6b', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 12 }}>{error}</div>
                )}
            </div>
            <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
                <Button text={t('coalitions/modal_create/button_cancel')} width={159} height={44} palette="blue" fontSize={isRussian ? 13 : 15} onClick={onClose} />
            </div>
            <div style={{ position: 'absolute', bottom: 16, right: 16, opacity: creating ? 0.7 : 1, pointerEvents: creating ? 'none' : 'auto' }}>
                <Button text={t('coalitions/modal_create/button_create')} width={159} height={44} palette="green" fontSize={isRussian ? 13 : 15} onClick={handleCreate} />
            </div>
        </ModalContainer>
    );
}


