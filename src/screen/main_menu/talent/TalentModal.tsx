import type { ReactElement } from 'react';
import React from 'react';
import { fetchUserProfile, fetchLevelProgression, type LevelProgressionItem, type UserProfile } from '../../../api/game';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import { colors } from '../../../core/app_colors';
import SubmenuHeader from '../widgets/SubmenuHeader';
import MemberCardContainer from '../../../shared/widgets/MemberCardContainer';
import Button from '../../../shared/widgets/active_elements/Button';
import { DonationThinText, SmallCursiveSubTitle, MediumValueText, MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import MainMenuFooter, { type NavItemKey } from '../faction/widgets/MainMenuFooter';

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

export default function TalentModal({ activeMenuItem, onNavigate }: TalentModalProps): ReactElement {
  const [totalPoints, setTotalPoints] = React.useState<number>(80);
  const [attack, setAttack] = React.useState(50);
  const [defence, setDefence] = React.useState(50);
  const [initialAttack, setInitialAttack] = React.useState(50);
  const [initialDefence, setInitialDefence] = React.useState(50);
  const [initialTotalPoints, setInitialTotalPoints] = React.useState<number>(80);
  const [levelItems, setLevelItems] = React.useState<LevelProgressionItem[]>([]);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);

  const reset = () => {
    setAttack(initialAttack);
    setDefence(initialDefence);
    setTotalPoints(initialTotalPoints);
  };

  const isDefaultSplit = attack === initialAttack && defence === initialDefence && totalPoints === initialTotalPoints;

  React.useEffect(() => {
    const abort = new AbortController();
    fetchUserProfile(abort.signal)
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
      .catch(() => {})
    fetchLevelProgression(abort.signal)
      .then(items => setLevelItems(items))
      .catch(() => setLevelItems([]));
    return () => abort.abort();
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
    <div style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 390,
      height: 644,
      background: colors.blue_dark_container,
      display: 'flex',
      flexDirection: 'column',
      zIndex: 40,
      overflow: 'hidden',
    }}>
      {/* User profile header above TALENT */}
      <div style={{ position: 'absolute', top: 8, left: 0, width: '100%' }}>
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

      <div style={{ position: 'absolute', top: 90, left: 0, width: '100%' }}>
        <SubmenuHeader title="TALENT" />
      </div>

      {/* Верхняя карточка с Total points и слайдерами */}
      <MemberCardContainer top={160} width={358} height={170}>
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
      </MemberCardContainer>

      {/* Вторая карточка - список прогресса уровней */}
      <MemberCardContainer top={340} width={358} height={220}>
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
      {/* Bottom fixed menu */}
      <MainMenuFooter activeItem={activeMenuItem} onNavigate={onNavigate} />
    </div>
  );
}


