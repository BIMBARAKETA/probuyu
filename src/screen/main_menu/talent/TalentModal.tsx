import type { ReactElement } from 'react';
import React from 'react';
import { fetchUserProfile, fetchLevelProgression, distributeTalentPoints, type LevelProgressionItem, type UserProfile } from '../../../api/game';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import MemberCardContainer from '../../../shared/widgets/MemberCardContainer';
import { ModalContainer } from '../../../shared/widgets/containers';
import Button from '../../../shared/widgets/active_elements/Button';
import { DonationThinText, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import MainMenuFooter, { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import background from '../../../assets/main_menu/menu_background.png';
import { tokenManager } from '../../../mock/tokens';

interface TalentModalProps {
  onClose?: () => void;
  activeMenuItem: NavItemKey;
  onNavigate: (item: NavItemKey) => void;
}


function ConfirmDistributeModal({
  onClose,
  onConfirm,
  getBody,
}: {
  onClose: () => void;
  onConfirm: (body: { attack: number; defense: number }) => void;
  getBody: () => { attack: number; defense: number };
}): ReactElement {
  const lines = [
    'This action cannot be undone.',
  ];
  return (
    <ModalContainer width={358} height={154} title="distribute points" onClose={onClose} showCloseButton={false} animateAppear>
      <div style={{ position: 'absolute', top: 60, left: 16 }}>
        {lines.map((t, i) => (
          <div key={i} style={{ position: 'relative', height: 24, marginBottom: -6 }}>
            <div style={{ ...MediumValueTextStroke(), fontSize: 14, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' } as React.CSSProperties}>{t}</div>
            <div style={{ ...MediumValueTextFill(), fontSize: 14, position: 'absolute', top: 0, left: 0, whiteSpace: 'nowrap' } as React.CSSProperties}>{t}</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', bottom: 16, left: 16 }}>
        <Button text="cancel" width={159} height={44} palette="blue" onClick={onClose} />
      </div>
      <div style={{ position: 'absolute', bottom: 16, right: 16 }}>
        <Button text="apply" width={159} height={44} palette="green" onClick={() => onConfirm(getBody())} />
      </div>
    </ModalContainer>
  );
}

export default function TalentModal({ activeMenuItem, onNavigate }: TalentModalProps): ReactElement {
  const [attack, setAttack] = React.useState(50);
  const [defence, setDefence] = React.useState(50);
  const [initialAttack, setInitialAttack] = React.useState(50);
  const [initialDefence, setInitialDefence] = React.useState(50);
  const [levelItems, setLevelItems] = React.useState<LevelProgressionItem[]>([]);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [levelCardHeight, setLevelCardHeight] = React.useState<number>(300);

  const loadProfile = React.useCallback((signal: AbortSignal) => {
    fetchUserProfile(signal)
      .then((profile) => {
        setProfile(profile);
        if (typeof profile.attack === 'number') {
          const a = Math.max(0, profile.attack);
          setAttack(a);
          setInitialAttack(a);
        }
        if (typeof profile.defense === 'number') {
          const d = Math.max(0, profile.defense);
          setDefence(d);
          setInitialDefence(d);
        }
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    const abort = new AbortController();
    loadProfile(abort.signal);
    fetchLevelProgression(abort.signal)
      .then(items => setLevelItems(items))
      .catch(() => setLevelItems([]));
    return () => abort.abort();
  }, [loadProfile]);

  // Listen for token changes and reload profile
  React.useEffect(() => {
    const unsubscribe = tokenManager.onTokenChange(() => {
      console.log('🔄 [TalentModal] Token changed, reloading profile...');
      const abort = new AbortController();
      
      loadProfile(abort.signal);
      fetchLevelProgression(abort.signal)
        .then(items => setLevelItems(items))
        .catch(() => setLevelItems([]));
      
      return () => abort.abort();
    });

    return unsubscribe;
  }, [loadProfile]);

  // Resize-aware height for Level Progression card – always up to top of footer
  React.useEffect(() => {
    const FOOTER_HEIGHT = 60; // Main nav bar height
    const FOOTER_PADDING = 16; // Bottom padding in footer container
    const CONTENT_TOP = 84; // Content area offset from top (under UserProfileHeader)
    const CARD_TOP_IN_CONTENT = 372 - 84; // Current card top within content area
    const EXTRA_GAP = 12; // visual gap above footer

    const updateHeight = () => {
      const cardTopFromViewport = CONTENT_TOP + CARD_TOP_IN_CONTENT; // 372px
      const footerTop = window.innerHeight - (FOOTER_HEIGHT + FOOTER_PADDING);
      const computed = Math.max(160, footerTop - cardTopFromViewport - EXTRA_GAP);
      setLevelCardHeight(computed);
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);



  return (
    <>
      {/* Фоновая подложка как у сундуков */}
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
      }} />

      {/* User Profile Header фиксировано сверху */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 61,
      }}>
        <UserProfileHeader 
          username={profile?.first_name || 'Player'}
          level={profile?.level ?? 0}
          avatarUrl={undefined}
          currencies={[
            { icon: currencyIcons.icon1, amount: profile?.attack ?? 0, type: 'gold' },
            { icon: currencyIcons.icon2, amount: profile?.defense ?? 0, type: 'xp' },
            { icon: currencyIcons.icon3, amount: profile?.gold_balance ?? 0, type: 'other' },
          ]}
        />
      </div>

      {/* Main content container с закругленными углами */}
      <div style={{
        position: 'fixed',
        top: 84,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        background: colors.blue_dark_container,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 60,
        overflow: 'hidden',
        borderRadius: '10px 10px 0 0',
      }}>
        <SubmenuHeader title="TALENT" />

        {/* Content */}
        <div 
          style={{
            position: 'absolute',
            top: 64,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 24,
            paddingBottom: 100,
          }}
        >
          {/* Верхняя карточка с Total points и контролами распределения */}
          <div style={{ position: 'relative', width: 358, height: 237, marginBottom: 12, flexShrink: 0 }}>
        <MemberCardContainer top={0} width={358} height={237}>
        </MemberCardContainer>
          </div>

        {/* Вторая карточка - список прогресса уровней */}
          <div style={{ position: 'relative', width: 358, height: levelCardHeight, marginBottom: 12, flexShrink: 0 }}>
        <MemberCardContainer top={0} width={358} height={levelCardHeight}>
        {/* Фон заголовка */}
        <div style={{
          position: 'absolute',
          top: 8,
          left: 8,
          right: 8,
          height: 32,
          background: '#215EC9',
          borderRadius: 6,
        }} />

        {/* Заголовок */}
        <div style={{
          ...DonationThinText(),
          position: 'absolute',
          top: 12,
          left: 18,
          fontSize: 14,
          color: colors.white,
          zIndex: 2,
        } as React.CSSProperties}>LEVEL PROGRESSION CHART</div>

        {/* Список строк */}
        <div style={{ position: 'absolute', top: 48, left: 10, right: 10, bottom: 10, overflowY: 'auto', overflowX: 'hidden', background: '#043792', borderRadius: 6, border: `1px solid ${colors.black}`, scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          <style>{`
            div::-webkit-scrollbar { display: none; }
          `}</style>
          {levelItems.map((row, idx) => (
            <div key={`${row.level}-${idx}`} style={{ position: 'relative', height: 36, borderBottom: `1px solid ${colors.blue_divider}` }}>
              <div style={{
                ...DonationThinText(),
                position: 'absolute',
                top: 8,
                left: 6,
                fontSize: 14,
              } as React.CSSProperties}>{`${row.level} LVL`}</div>
              <div style={{
                ...DonationThinText(),
                position: 'absolute',
                top: 8,
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: 14,
              } as React.CSSProperties}>{`${row.xp} XP`}</div>
              <div style={{
                ...DonationThinText(),
                position: 'absolute',
                top: 8,
                right: 6,
                fontSize: 14,
              } as React.CSSProperties}>{`${row.talent_points} POINTS`}</div>
            </div>
          ))}
        </div>
      </MemberCardContainer>
          </div>
        </div>
      </div>

        {showConfirm && (
          <ConfirmDistributeModal 
            onClose={() => setShowConfirm(false)}
            getBody={() => ({ attack: Math.max(0, attack - initialAttack), defense: Math.max(0, defence - initialDefence) })}
            onConfirm={async (body) => {
              try {
                const resp = await distributeTalentPoints(body);
                setAttack(resp.attack);
                setDefence(resp.defense);
                setInitialAttack(resp.attack);
                setInitialDefence(resp.defense);
              } catch (e) {
                console.error('Failed to distribute talent points', e);
              } finally {
                setShowConfirm(false);
              }
            }}
          />
        )}

      {/* Bottom Navigation Bar */}
      <MainMenuFooter 
        activeItem={activeMenuItem} 
        onNavigate={onNavigate}
      />
    </>
  );
}


