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
        if (!name.trim()) { return; }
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
        <ModalContainer width={358} height={194} title={t('coalitions/modal_create/title')} onClose={onClose} animateAppear>
            <style>
                {`
                    .coalition-name-input::placeholder {
                        color: rgba(255, 255, 255, 0.6);
                        -webkit-text-stroke: 3px ${colors.black};
                        text-stroke: 3px ${colors.black};
                        paint-order: stroke fill;
                    }
                    .coalition-name-input::-webkit-input-placeholder {
                        color: rgba(255, 255, 255, 0.6);
                        -webkit-text-stroke: 3px ${colors.black};
                        paint-order: stroke fill;
                    }
                    .coalition-name-input::-moz-placeholder {
                        color: rgba(255, 255, 255, 0.6);
                        -webkit-text-stroke: 3px ${colors.black};
                        text-stroke: 3px ${colors.black};
                        paint-order: stroke fill;
                    }
                `}
            </style>
            <div style={{ position: 'absolute', top: 70, left: 14, right: 16 }}>
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && name.trim()) {
                            handleCreate();
                        }
                    }}
                    placeholder={t('coalitions/modal_create/placeholder')}
                    maxLength={40}
                    className="coalition-name-input"
                    style={{
                        width: 326,
                        height: 44,
                        padding: '0 12px',
                        borderRadius: 12,
                        border: `1px solid ${colors.black}`,
                        background: `linear-gradient(180deg, ${colors.blue_shadow} 0%, ${colors.blue_grad_medium} 100%)`,
                        boxShadow: 'inset 0 2px 0 rgba(0, 0, 0, 0.25)',
                        outline: 'none',
                        fontFamily: 'Bowlby One SC, cursive, sans-serif',
                        fontSize: 16,
                        color: colors.white,
                        boxSizing: 'border-box',
                        WebkitTextStroke: `3px ${colors.black}`,
                        textStroke: `3px ${colors.black}`,
                        paintOrder: 'stroke fill',
                    } as React.CSSProperties}
                />
                {error && (
                    <div style={{ marginTop: 8, color: '#ff6b6b', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 12 }}>{error}</div>
                )}
            </div>
            <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', opacity: creating ? 0.7 : 1, pointerEvents: creating ? 'none' : 'auto' }}>
                <Button text={t('coalitions/modal_create/button_create')} width={326} height={44} palette="green" fontSize={isRussian ? 13 : 15} onClick={handleCreate} />
                {!name.trim() && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: 326,
                        height: 44,
                        background: colors.blue_dark_container,
                        opacity: 0.5,
                        zIndex: 50,
                        pointerEvents: 'none',
                        transition: 'opacity 300ms ease-in-out'
                    }} />
                )}
            </div>
        </ModalContainer>
    );
}


