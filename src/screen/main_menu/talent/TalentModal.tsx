import type { ReactElement } from 'react';
import React from 'react';
import { fetchUserProfile, fetchLevelProgression, distributeTalentPoints, type LevelProgressionItem, type UserProfile } from '../../../api/game';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import MemberCardContainer from '../../../shared/widgets/MemberCardContainer';
import { ModalContainer } from '../../../shared/widgets/containers';
import Button from '../../../shared/widgets/active_elements/Button';
import { DonationThinText, SmallCursiveSubTitle, MediumValueText, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import MainMenuFooter, { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import background from '../../../assets/main_menu/menu_background.png';
import { tokenManager } from '../../../mock/tokens';

interface TalentModalProps {
  onClose?: () => void;
  activeMenuItem: NavItemKey;
  onNavigate: (item: NavItemKey) => void;
}

// removed old PercentText helper (no longer used)

function TalentRow({
  label,
  top,
  value,
  onAdd,
  onSub,
  addDisabled = false,
  subDisabled = false,
}: {
  label: string;
  top: number;
  value: number;
  onAdd: () => void;
  onSub: () => void;
  addDisabled?: boolean;
  subDisabled?: boolean;
}): ReactElement {
  const left = 18;
  return (
    <div style={{ position: 'absolute', top, left: 0, width: '100%', height: 48 }}>
      {/* Label */}
      <div style={{
        ...DonationThinText(),
        position: 'absolute',
        top: 12,
        left: left,
        fontSize: 14,
        color: colors.white,
      } as React.CSSProperties}>{label}</div>

      {/* Правый блок: [-] value [+] в одной линии */}
      <div style={{ position: 'absolute', top: 10, right: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
        {/* Minus */}
        <div style={{ opacity: subDisabled ? 0.5 : 1, pointerEvents: subDisabled ? 'none' : 'auto' }}>
          <Button width={36} height={28} palette="blue" onClick={onSub}>-</Button>
        </div>
        {/* Value */}
        <div style={{ position: 'relative', minWidth: 40, textAlign: 'center' }}>
          <div style={{
            ...MediumValueTextStroke(),
            position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
          } as React.CSSProperties}>{value}</div>
          <div style={{
            ...MediumValueTextFill(),
            position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
          } as React.CSSProperties}>{value}</div>
          <div style={{ ...MediumValueText(), visibility: 'hidden' } as React.CSSProperties}>{value}</div>
        </div>
        {/* Plus */}
        <div style={{ opacity: addDisabled ? 0.5 : 1, pointerEvents: addDisabled ? 'none' : 'auto' }}>
          <Button width={36} height={28} palette="blue" onClick={onAdd}>+</Button>
        </div>
      </div>
    </div>
  );
}

function SubmitDistributionButton({
  top,
  getBody,
  disabled,
  onSuccess,
  onOpenConfirm,
}: {
  top: number;
  getBody: () => { attack: number; defense: number };
  disabled?: boolean;
  onSuccess?: (resp: { talent_points: number; attack: number; defense: number }) => void;
  onOpenConfirm?: () => void;
}): ReactElement {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const handleClick = async () => {
    if (disabled || isSubmitting) return;
    if (onOpenConfirm) {
      onOpenConfirm();
      return;
    }
    setIsSubmitting(true);
    const abort = new AbortController();
    try {
      const body = getBody();
      const resp = await distributeTalentPoints(body, abort.signal);
      onSuccess?.(resp);
    } catch (e) {
      console.error('Failed to distribute talent points', e);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div style={{ position: 'absolute', top, left: '50%', transform: 'translateX(-50%)' }}>
      <div style={{ opacity: disabled || isSubmitting ? 0.6 : 1, pointerEvents: disabled || isSubmitting ? 'none' : 'auto' }}>
        <Button width={156} height={32} palette="blue" onClick={handleClick}>
          APPLY
        </Button>
      </div>
    </div>
  );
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
  const [totalPoints, setTotalPoints] = React.useState<number>(80);
  const [attack, setAttack] = React.useState(50);
  const [defence, setDefence] = React.useState(50);
  const [initialAttack, setInitialAttack] = React.useState(50);
  const [initialDefence, setInitialDefence] = React.useState(50);
  const [initialTotalPoints, setInitialTotalPoints] = React.useState<number>(80);
  const [levelItems, setLevelItems] = React.useState<LevelProgressionItem[]>([]);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [levelCardHeight, setLevelCardHeight] = React.useState<number>(300);

  const reset = () => {
    setAttack(initialAttack);
    setDefence(initialDefence);
    setTotalPoints(initialTotalPoints);
  };

  const isDefaultSplit = attack === initialAttack && defence === initialDefence && totalPoints === initialTotalPoints;

  const loadProfile = React.useCallback((signal: AbortSignal) => {
    fetchUserProfile(signal)
      .then((profile) => {
        setProfile(profile);
        if (typeof profile.talent_points === 'number') {
          setTotalPoints(profile.talent_points);
          setInitialTotalPoints(profile.talent_points);
        }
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

  const canAddAttack = totalPoints > 0;
  const canAddDefence = totalPoints > 0;
  const canSubAttack = attack > initialAttack;
  const canSubDefence = defence > initialDefence;
  const handleAddAttack = () => {
    if (!canAddAttack) return;
    setAttack(prev => prev + 1);
    setTotalPoints(prev => prev - 1);
  };
  const handleAddDefence = () => {
    if (!canAddDefence) return;
    setDefence(prev => prev + 1);
    setTotalPoints(prev => prev - 1);
  };
  const handleSubAttack = () => {
    if (!canSubAttack) return;
    setAttack(prev => prev - 1);
    setTotalPoints(prev => prev + 1);
  };
  const handleSubDefence = () => {
    if (!canSubDefence) return;
    setDefence(prev => prev - 1);
    setTotalPoints(prev => prev + 1);
  };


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

        {/* Scrollable Content */}
        <div 
          className="talent-scroll-panel"
          style={{
            position: 'absolute',
            top: 64,
            left: 0,
            right: 0,
            bottom: 0,
            overflowY: 'scroll',
            overflowX: 'hidden',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            paddingTop: 24,
            paddingBottom: 100,
          } as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string; WebkitOverflowScrolling?: string }}
        >
          {/* Верхняя карточка с Total points и контролами распределения */}
          <div style={{ position: 'relative', width: 358, height: 200, marginBottom: 12, flexShrink: 0 }}>
        <MemberCardContainer top={0} width={358} height={200}>
        {/* Шапка блока */}
        <div style={{
          position: 'absolute',
          top: 8,
          left: 8,
          right: 8,
          height: 40,
          background: '#215EC9',
          borderRadius: 6,
        }} />
        {/* Область слайдеров */}
        <div style={{
          position: 'absolute',
          top: 52,
          left: 8,
          right: 8,
          bottom: 8,
          background: '#0549C2',
          borderRadius: 6,
          boxShadow: 'none',
          border: 'none',
        }} />

        {/* TOTAL POINTS */}
        <div style={{ position: 'absolute', top: 10, left: 14, height: 24 }}>
          <div style={{
            ...DonationThinText(),
            position: 'relative',
            fontSize: 12,
            color: colors.blue_cyan_grad_bright,
            lineHeight: '20px',
            whiteSpace: 'nowrap',
          } as React.CSSProperties}>TOTAL POINTS</div>
          <div style={{
            ...SmallCursiveSubTitle(),
            position: 'absolute',
            top: 14,
            left: 0,
            fontSize: 18,
            WebkitTextStroke: `0.5px ${colors.black}`,
            color: colors.white,
          } as React.CSSProperties}>{totalPoints}</div>
        </div>

        <div style={{ position: 'absolute', top: 12, right: 14, width: 74, height: 30, opacity: isDefaultSplit ? 0.5 : 1, pointerEvents: isDefaultSplit ? 'none' : 'auto' }}>
          <Button
            width={74}
            height={30}
            palette="blue"
            onClick={isDefaultSplit ? undefined : () => { reset(); }}
          >
            RESET
          </Button>
        </div>

        {/* Ряды с "+" */}
        <TalentRow label="ATTACK" top={66} value={attack} onAdd={handleAddAttack} onSub={handleSubAttack} addDisabled={!canAddAttack} subDisabled={!canSubAttack} />
        <TalentRow label="DEFENCE" top={114} value={defence} onAdd={handleAddDefence} onSub={handleSubDefence} addDisabled={!canAddDefence} subDisabled={!canSubDefence} />

        {/* Кнопка отправки распределения */}
        <SubmitDistributionButton 
          top={156}
          getBody={() => ({ attack: Math.max(0, attack - initialAttack), defense: Math.max(0, defence - initialDefence) })}
          disabled={Math.max(0, attack - initialAttack) + Math.max(0, defence - initialDefence) <= 0}
          onOpenConfirm={() => setShowConfirm(true)}
        />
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
                setTotalPoints(resp.talent_points);
                setInitialTotalPoints(resp.talent_points);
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

      {/* CSS для скрытия scrollbar */}
      <style>{`
        .talent-scroll-panel::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </>
  );
}


