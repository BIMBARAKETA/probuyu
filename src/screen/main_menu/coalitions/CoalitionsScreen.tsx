import type { ReactElement } from 'react';
import { useEffect, useState } from 'react';
import { colors } from '../../../core/app_colors';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { TabSwitcher } from '../../../shared/widgets';
import background from '../../../assets/main_menu/menu_background.png';
import type { UserProfile } from '../../../api/game';
import { fetchCoalitionsList, type CoalitionListItemResponse, createCoalition, joinCoalition, leaveCoalition, deleteCoalition } from '../../../api/coalitions';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import { fetchMyCoalition, type MyCoalitionResponse } from '../../../api/game';
import CreateCoalitionModal from './CreateCoalitionModal';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';
// ScrollPanel no longer used here; whole screen scrolls via parent container
import DonorCard from '../../../shared/widgets/DonorCard';
import peopleIcon from '../../../assets/main_menu/faction_screen/people.png';
import JoinCoalitionModal from './JoinCoalitionModal';
import ConfirmCoalitionActionModal from './ConfirmCoalitionActionModal';
import { getMyFaction } from '../../../api/fractions';
import { useTranslation } from '../../../localization';

interface CoalitionsScreenProps {
    onClose?: () => void;
    userProfile?: UserProfile | null;
    activeMenuItem: NavItemKey;
    onNavigate: (item: NavItemKey) => void;
}

export default function CoalitionsScreen({ onClose, userProfile, activeMenuItem, onNavigate }: CoalitionsScreenProps): ReactElement {
    void onClose;
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<'coalitions' | 'mine'>('coalitions');
    const [activeNavItem, setActiveNavItem] = useState<NavItemKey>(activeMenuItem || 'EVENT');
    const PANEL_WIDTH = 358;
    const LIST_HORIZONTAL_PADDING = 16; // должен совпадать с padding в list-area ('0 16px 100px')
    const [panelLeft, setPanelLeft] = useState<number>(0);
    const [items, setItems] = useState<CoalitionListItemResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [myCoalition, setMyCoalition] = useState<MyCoalitionResponse | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    // no detail toggle — show immediately
    const [joinTarget, setJoinTarget] = useState<{ id: string; name: string } | null>(null);
    const [confirmAction, setConfirmAction] = useState<'leave' | 'delete' | null>(null);
    const [myFactionId, setMyFactionId] = useState<string | null>(null);
    
    // console.log('CoalitionsScreen rendered, activeTab:', activeTab, 'myCoalition:', myCoalition ? 'exists' : 'null', 'confirmAction:', confirmAction);

    useEffect(() => {
        const abort = new AbortController();
        if (activeTab === 'coalitions') {
            setLoading(true);
            setError(null);
            fetchCoalitionsList(50, 0, abort.signal)
                .then((resp) => setItems(resp.coalitions || []))
                .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load coalitions'))
                .finally(() => setLoading(false));
        } else {
            fetchMyCoalition(abort.signal)
                .then((resp) => setMyCoalition(resp))
                .catch(() => setMyCoalition(null));
        }
        return () => abort.abort();
    }, [activeTab]);

    // Load my faction id for owner check
    useEffect(() => {
        const abort = new AbortController();
        const localId = localStorage.getItem('fraction_id');
        if (localId) {
            setMyFactionId(localId);
        } else {
            getMyFaction(abort.signal).then(f => setMyFactionId(f?.id || null)).catch(() => setMyFactionId(null));
        }
        return () => abort.abort();
    }, []);

    useEffect(() => {
        if (activeMenuItem) {
            setActiveNavItem(activeMenuItem);
        }
    }, [activeMenuItem]);

    const handleNavigate = (item: NavItemKey) => {
        setActiveNavItem(item);
        onNavigate(item);
    };
    void activeNavItem;
    void handleNavigate;

    // Center content like other panels
    useEffect(() => {
        const updateLeft = () => {
            const vw = typeof window !== 'undefined' ? window.innerWidth : 390;
            // позиционируем относительно внутренней области списка, у которой слева padding 16px
            const centeredFromViewport = Math.max(16, Math.floor((vw - PANEL_WIDTH) / 2));
            const relativeLeftInsideList = Math.max(0, centeredFromViewport - LIST_HORIZONTAL_PADDING);
            setPanelLeft(relativeLeftInsideList);
        };
        updateLeft();
        window.addEventListener('resize', updateLeft);
        return () => window.removeEventListener('resize', updateLeft);
    }, []);

    return (
        <>
        {/* Background */}
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.blue_dark_container,
            background: `url(${background}) repeat`,
            backgroundSize: 'contain',
            zIndex: 59,
            pointerEvents: 'none',
        }} />

        {/* Header */}
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 61, overflow: 'visible' }}>
            <UserProfileHeader 
                username={userProfile?.first_name || 'Player'}
                level={userProfile?.level || 1}
                avatarUrl={userProfile?.photo_url}
                currencies={[
                    { icon: currencyIcons.icon1, amount: userProfile?.attack || 0, type: 'other' },
                    { icon: currencyIcons.icon2, amount: userProfile?.defense || 0, type: 'other' },
                    { icon: currencyIcons.icon3, amount: userProfile?.gold_balance || 0, type: 'gold' },
                ]}
                isUserInFaction={!!localStorage.getItem('fraction_id')}
            />
        </div>

        {/* Content */}
        <div style={{ position: 'fixed', top: 84, left: 0, right: 0, bottom: 0, width: '100vw', background: colors.blue_dark_container, display: 'flex', flexDirection: 'column', zIndex: 60, overflow: 'hidden', borderRadius: '10px 10px 0 0', pointerEvents: 'auto' }}>
            <SubmenuHeader title={t('coalitions/title')} />

            {/* Tab Switcher */}
            <div style={{ position: 'absolute', top: 88, left: '50%', transform: 'translateX(-50%)', zIndex: 10 }}>
                <TabSwitcher
                    width={358}
                    height={44}
                    leftLabel={t('coalitions/tab_coalitions')}
                    rightLabel={t('coalitions/tab_my_coalition')}
                    leftWidth={175}
                    rightWidth={175}
                    activeTab={activeTab === 'coalitions' ? 'left' : 'right'}
                    onTabChange={(tab) => setActiveTab(tab === 'left' ? 'coalitions' : 'mine')}
                />
            </div>

            {/* List area */}
            <div style={{ position: 'absolute', top: 152, left: 0, right: 0, bottom: 0, overflowY: 'auto', padding: '0 16px 140px', display: 'flex', flexDirection: 'column', gap: 12, pointerEvents: 'auto' }}>
                {activeTab === 'coalitions' && (
                    <>
                        {loading && (
                            <div style={{ padding: '40px', textAlign: 'center', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 16, color: colors.white, textShadow: `0px 1px 0px ${colors.black}`, WebkitTextStroke: `1px ${colors.black}` }}>{t('coalitions/loading')}</div>
                        )}
                        {!loading && error && (
                            <div style={{ padding: '40px 20px', textAlign: 'center', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 14, color: '#ff6b6b', textShadow: `0px 1px 0px ${colors.black}`, WebkitTextStroke: `0.5px ${colors.black}`, background: colors.blue_container, border: `1px solid ${colors.black}`, borderRadius: 8 }}>{error}</div>
                        )}
                        {!loading && !error && items.map((c) => (
                            <div key={c.id} onClick={() => { if (!myCoalition) setJoinTarget({ id: c.id, name: c.name }); }} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: colors.blue_container, border: `1px solid ${colors.black}`, borderRadius: 8, boxShadow: `0px 4px 16px 0px rgba(0, 0, 0, 0.16), inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px ${colors.blue_shadow}`, cursor: myCoalition ? 'default' : 'pointer' }}>
                                <img src={gerbIcon} alt="gerb" style={{ width: 28, height: 34 }} />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 16, lineHeight: '20px', color: colors.white, textShadow: `0px 1px 0px ${colors.black}`, WebkitTextStroke: `1px ${colors.black}` }}>{c.name}</div>
                                    <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 12, lineHeight: '16px', color: colors.blue_font_outline, textShadow: `0px 0.5px 0px ${colors.blue_font}`, WebkitTextStroke: `1px ${colors.blue_font}` }}>{c.owner_name}</div>
                                </div>
                            </div>
                        ))}
                        {!loading && !error && items.length === 0 && (
                            <div style={{ padding: '40px 20px', textAlign: 'center', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 16, color: colors.white, textShadow: `0px 1px 0px ${colors.black}`, WebkitTextStroke: `1px ${colors.black}` }}>{t('coalitions/no_coalitions')}</div>
                        )}
                    </>
                )}

                {activeTab === 'mine' && (
                    <>
                        {myCoalition ? (
                            <>
                                {/* Coalition header */}
                                <div style={{ marginLeft: panelLeft, width: PANEL_WIDTH, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: colors.blue_container, border: `1px solid ${colors.black}`, borderRadius: 8, boxShadow: `0px 4px 16px 0px rgba(0, 0, 0, 0.16), inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px ${colors.blue_shadow}` }}>
                                    <img src={gerbIcon} alt="gerb" style={{ width: 28, height: 34 }} />
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'flex-start' }}>
                                        <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 16, lineHeight: '20px', color: colors.white, textShadow: `0px 1px 0px ${colors.black}`, WebkitTextStroke: `1px ${colors.black}` }}>{myCoalition.name}</div>
                                        <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 12, lineHeight: '16px', color: colors.blue_font_outline, textShadow: `0px 0.5px 0px ${colors.blue_font}`, WebkitTextStroke: `1px ${colors.blue_font}` }}>{t('coalitions/owner')}: {myCoalition.factions.find(f => f.id === myCoalition.owner_faction_id)?.owner_name || t('coalitions/owner_default')}</div>
                                        <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 12, lineHeight: '16px', color: colors.blue_font_outline, textShadow: `0px 0.5px 0px ${colors.blue_font}`, WebkitTextStroke: `1px ${colors.blue_font}` }}>{t('coalitions/participants_label')}: {myCoalition.factions.length}</div>
                                    </div>
                                </div>

                                {/* Participants section (screen scrolls as a whole) */}
                                <div style={{ marginTop: 12, marginLeft: panelLeft, width: PANEL_WIDTH, background: colors.blue_container, border: `1px solid ${colors.black}`, borderRadius: 8, boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}` }}>
                                    <div style={{ position: 'relative', padding: '10px 12px', borderBottom: `1px solid ${colors.blue_outline}` }}>
                                        <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 12, color: colors.white, textShadow: `0px 1px 0px ${colors.black}` }}>{t('coalitions/participants')}</div>
                                        <div style={{ marginTop: 6, fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 18, color: colors.white, WebkitTextStroke: `1px ${colors.black}` }}>{myCoalition.factions.length}/100</div>
                                    </div>
                                    <div style={{ padding: 8 }}>
                                        {myCoalition.factions.map((f, index) => (
                                            <DonorCard
                                                key={f.id}
                                                rank={index + 1}
                                                name={f.name}
                                                owner={f.owner_name}
                                                amount={f.members_count}
                                                photo={gerbIcon}
                                                badgeType={index === 1 ? 'silver' : index === 2 ? 'bronze' : index === 0 ? 'gold' : 'common'}
                                                width={PANEL_WIDTH - 16}
                                                amountIconSrc={peopleIcon}
                                            />
                                        ))}
                                        {myCoalition.factions.length === 0 && (
                                            <div style={{ padding: 8, color: colors.white, fontFamily: 'Bowlby One SC, cursive, sans-serif' }}>{t('coalitions/no_factions')}</div>
                                        )}
                                    </div>
                                </div>

                                {/* Action button (leave/delete) fixed after participants */}
                                <div style={{ marginTop: 16, marginBottom: 20, marginLeft: panelLeft, width: PANEL_WIDTH, position: 'relative', zIndex: 1, pointerEvents: 'auto' }}>
                                    <button 
                                        onMouseEnter={() => {/* console.log('Button hover') */}}
                                        onClick={(_e) => {
                                            // console.log('Button click event:', e);
                                            const action = myFactionId && myCoalition?.owner_faction_id === myFactionId ? 'delete' : 'leave';
                                            // console.log('Button clicked, action:', action, 'myFactionId:', myFactionId, 'owner_faction_id:', myCoalition?.owner_faction_id);
                                            setConfirmAction(action);
                                        }} 
                                        style={{ width: '100%', padding: '12px 16px', background: '#D63E3E', border: `1px solid ${colors.black}`, borderRadius: 8, boxShadow: 'inset 0 -4px 0 rgba(0,0,0,0.25)', cursor: 'pointer', pointerEvents: 'auto' }}
                                    >
                                        <span style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 16, color: colors.white, WebkitTextStroke: `0.5px ${colors.black}` }}>
                                            {myFactionId && myCoalition.owner_faction_id === myFactionId ? t('coalitions/button_delete') : t('coalitions/button_leave')}
                                        </span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', marginTop: 40 }}>
                                <div style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 700, fontSize: 22, color: colors.white, textShadow: `0px 1px 0px ${colors.black}`, WebkitTextStroke: `1px ${colors.black}` }}>{t('coalitions/create_title')}</div>
                                <div style={{ marginTop: 10, fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 14, color: colors.blue_font_outline, textShadow: `0px 0.5px 0px ${colors.blue_font}`, WebkitTextStroke: `1px ${colors.blue_font}` }}>{t('coalitions/create_subtitle1')}</div>
                                <div style={{ marginTop: 2, fontFamily: 'Bowlby One SC, cursive, sans-serif', fontWeight: 400, fontSize: 14, color: colors.blue_font_outline, textShadow: `0px 0.5px 0px ${colors.blue_font}`, WebkitTextStroke: `1px ${colors.blue_font}` }}>{t('coalitions/create_subtitle2')}</div>
                                <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}>
                                    <button onClick={() => setShowCreateModal(true)} style={{ padding: '10px 18px', background: 'linear-gradient(180deg, #5CD63E 0%, #48A72E 100%)', border: `1px solid ${colors.black}`, borderRadius: 8, boxShadow: '0 3px 0 rgba(0,0,0,0.3)', cursor: 'pointer' }}>
                                        <span style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 14, color: colors.white, WebkitTextStroke: `0.5px ${colors.black}` }}>{t('coalitions/button_create')}</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>

        {showCreateModal && (
            <CreateCoalitionModal 
                onClose={() => setShowCreateModal(false)}
                onCreate={async (name: string) => {
                    await createCoalition(name);
                    setShowCreateModal(false);
                    const c = await fetchMyCoalition();
                    setMyCoalition(c);
                    setActiveTab('mine');
                }}
            />
        )}

        {joinTarget && (
            <JoinCoalitionModal
                coalitionName={joinTarget.name}
                onClose={() => setJoinTarget(null)}
                onConfirm={async () => {
                    await joinCoalition(joinTarget.id);
                    setJoinTarget(null);
                    const c = await fetchMyCoalition();
                    setMyCoalition(c);
                    setActiveTab('mine');
                }}
            />
        )}

        {confirmAction && (
            <>
                {/* console.log('Rendering ConfirmCoalitionActionModal with action:', confirmAction) */}
                <ConfirmCoalitionActionModal
                    action={confirmAction}
                    onClose={() => {
                        // console.log('Modal closed');
                        setConfirmAction(null);
                    }}
                    onConfirm={async () => {
                        // console.log('Modal confirmed, action:', confirmAction);
                        if (confirmAction === 'delete') {
                            await deleteCoalition();
                        } else {
                            await leaveCoalition();
                        }
                        setConfirmAction(null);
                        setMyCoalition(null);
                        setActiveTab('coalitions');
                        // Refresh list
                        try {
                            const resp = await fetchCoalitionsList(50, 0);
                            setItems(resp.coalitions || []);
                        } catch {}
                    }}
                />
            </>
        )}

        {/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}
        </>
    );
}


