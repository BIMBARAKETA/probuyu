import type { ReactElement } from 'react';
import React from 'react';
import { ModalContainer } from './containers';
import { colors } from '../../core/app_colors';
import { BoldTitle, ButtonText } from '../../core/text_styles';
import Button from './active_elements/Button';
import iconTalent from '../../assets/main_menu/profile_menu/talent.png';
import iconEconomy from '../../assets/main_menu/profile_menu/economy.png';
import iconSettings from '../../assets/main_menu/profile_menu/settings.png';
import iconEvents from '../../assets/main_menu/profile_menu/events.png';
import iconHelp from '../../assets/main_menu/profile_menu/help.png';
import iconTasks from '../../assets/main_menu/Icons=BookBookmark.png';
import { useTranslation } from '../../localization';
import { getXpProgress } from '../../utils/xp';

type Currency = { icon: string; amount: number; type: 'xp' | 'gold' | 'other' };

interface ProfileModalProps {
  onClose: () => void;
  username: string;
  level: number;
  experience?: number;
  // Either pass specific stats or full currencies list
  attack?: number;
  defense?: number;
  gold?: number;
  currencies?: Currency[];
  avatarUrl?: string;
  onOpenTalent?: () => void;
  onOpenEconomy?: () => void;
  onOpenSettings?: () => void;
  onOpenEvents?: () => void;
  onOpenHelp?: () => void;
  onOpenTasks?: () => void;
  onOpenNotifyDebug?: () => void;
  onQuit?: () => void;
}

export default function ProfileModal({ onClose, username, level, experience, avatarUrl, onOpenTalent, onOpenEconomy, onOpenSettings, onOpenEvents, onOpenHelp, onOpenTasks, onOpenNotifyDebug, onQuit }: ProfileModalProps): ReactElement {
  void onQuit;
  const { t } = useTranslation();
  const xp = getXpProgress(experience ?? 0, level);
  const [pressedIndex, setPressedIndex] = React.useState<number | null>(null);
  
  const menuItems = [
    // { key: 'tasks', label: t('player_header/tasks'), icon: iconTasks, onClick: onOpenTasks },
    { key: 'talent', label: t('player_header/talent'), icon: iconTalent, onClick: onOpenTalent },
    // { key: 'events', label: t('player_header/events'), icon: iconEvents, onClick: onOpenEvents },
    { key: 'economy', label: t('player_header/economy'), icon: iconEconomy, onClick: onOpenEconomy },
    { key: 'settings', label: t('player_header/settings'), icon: iconSettings, onClick: onOpenSettings },
    // { key: 'help', label: t('player_header/help'), icon: iconHelp, onClick: onOpenHelp },
    // { key: 'notify_debug', label: 'Notify Debug', icon: iconSettings, onClick: onOpenNotifyDebug }, // Используем iconSettings временно
  ];
  
  return (
    <>
      <style>{`
        .profile-modal-scroll::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }
      `}</style>
      <ModalContainer onClose={onClose} width={358} height={470} title={t('player_header/title')}>
      {/* Avatar circle centered */}
      <div style={{ position: 'absolute', top: 56, left: '50%', transform: 'translateX(-50%)', width: 88, height: 88, borderRadius: '50%', backgroundColor: colors.gray1, border: `2px solid ${colors.black}`, backgroundImage: avatarUrl ? `url(${avatarUrl})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />

      {/* Username centered */}
      <div style={{ position: 'absolute', top: 154, left: '50%', transform: 'translateX(-50%)' }}>
        {/* <div style={{ ...BoldTitle(), fontSize: 18, color: 'transparent', WebkitTextStroke: `2px ${colors.black}`, textAlign: 'center' } as React.CSSProperties}>{username}</div> */}
        <div style={{ ...BoldTitle(), fontSize: 18, color: colors.white, WebkitTextStroke: '0 transparent', textAlign: 'center' } as React.CSSProperties}>{username}</div>
      </div>

      {/* Level progress bar (as in header), centered */}
      <div style={{ position: 'absolute', top: 186, left: '50%', transform: 'translateX(-50%)', width: 220, height: 10, background: 'rgba(0,0,0,0.4)', border: `1px solid ${colors.black}`, borderRadius: 6, boxShadow: 'inset 0px 4px 0 rgba(255,255,255,0.1)' }}>
        {/* Progress fill — реальный прогресс XP */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: `${xp.progressPercent}%`, height: '100%', background: colors.green, border: `1px solid ${colors.black}`, borderRadius: 6, boxShadow: 'inset 0px 2px 0 rgba(255,255,255,0.5)', transition: 'width 0.3s ease' }} />
        {/* Level badge */}
        <div style={{ position: 'absolute', top: -5, left: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', background: colors.green, border: `1px solid ${colors.black}`, borderRadius: 3, boxShadow: 'inset 0px 4px 0 rgba(255,255,255,0.4)' }}>
          <span style={{ fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 12, color: colors.white, WebkitTextStroke: `0.5px ${colors.black}` } as React.CSSProperties}>{level}</span>
        </div>
      </div>
      {/* XP text under progress bar */}
      <div style={{ position: 'absolute', top: 200, left: '50%', transform: 'translateX(-50%)', fontFamily: 'Bowlby One SC, cursive, sans-serif', fontSize: 10, color: colors.white, WebkitTextStroke: `0.3px ${colors.black}`, whiteSpace: 'nowrap' } as React.CSSProperties}>
        {xp.xpInCurrentLevel}/{xp.xpNeededForNextLevel} XP
      </div>

      {/* Scrollable buttons list */}
      <div 
        className="profile-modal-scroll"
        style={{ 
          position: 'absolute', 
          top: 218, 
          left: 14, 
          right: 14, 
          height: 238, // Высота для 4 кнопок: 4 * 52px + 3 * 10px (gap) = 208px + 20px отступ + 10px
          overflowY: 'auto',
          overflowX: 'hidden',
          // Скрываем скроллбар, но оставляем возможность скролла
          scrollbarWidth: 'none', // Firefox
          msOverflowStyle: 'none', // IE и Edge
        } as React.CSSProperties}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {menuItems.map((item, idx) => {
            const isPressed = pressedIndex === idx;
            
            return (
              <div 
                key={item.key}
                style={{ position: 'relative' }}
                onMouseDown={() => setPressedIndex(idx)}
                onMouseUp={() => setPressedIndex(null)}
                onMouseLeave={() => setPressedIndex(null)}
                onTouchStart={() => setPressedIndex(idx)}
                onTouchEnd={() => setPressedIndex(null)}
              >
                <Button 
                  palette="darkblue" 
                  width={326} 
                  height={52} 
                  onClick={() => {
                    item.onClick?.();
                    onClose();
                  }}
                >
                  <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    display: 'flex', alignItems: 'center', paddingLeft: 12, zIndex: 12,
                  }}>
                    {/* Left icon */}
                    <img 
                      src={item.icon}
                      alt={`${item.label} icon`}
                      style={{
                        position: 'absolute',
                        top: '35%',
                        left: 12,
                        width: 24,
                        height: 24,
                        transform: 'translateY(-50%)',
                        zIndex: 13,
                        pointerEvents: 'none',
                      }}
                    />
                  {/* Outline text */}
                  <div style={{
                    ...ButtonText(), color: 'transparent', position: 'absolute',
                    top: '50%', left: 44,
                    transform: isPressed ? 'translate(0, calc(-50% - 2px))' : 'translate(0, calc(-50% - 6px))',
                    transition: 'transform 0.35s ease-in-out',
                  } as React.CSSProperties}>
                    {item.label}
                  </div>
                  {/* Fill text */}
                  <div style={{
                    ...ButtonText(), color: '#ffffff', WebkitTextStroke: '0 transparent', textStroke: '0 transparent', textShadow: 'none',
                    position: 'absolute', top: '50%', left: 44,
                    transform: isPressed ? 'translate(0, calc(-50% - 2px))' : 'translate(0, calc(-50% - 6px))',
                    transition: 'transform 0.15s ease-in-out',
                  } as React.CSSProperties}>
                    {item.label}
                  </div>
                  </div>
                  {/* Right triangles */}
                  {/* Black outline (bigger) */}
                  <svg
                    width="15" height="21" viewBox="0 0 15 21"
                    style={{ position: 'absolute', top: 'calc(50% - 4px)', right: isPressed ? 9 : 15, transform: 'translateY(-50%)', transition: 'right 0.4s ease-in-out', zIndex: 11 }}
                  >
                    <polygon points="2,2 13,10.5 2,19" fill={colors.black} stroke={colors.black} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                  {/* White fill (smaller) */}
                  <svg
                    width="11" height="17" viewBox="0 0 11 17"
                    style={{ position: 'absolute', top: 'calc(50% - 4px)', right: isPressed ? 11 : 17, transform: 'translateY(-50%)', transition: 'right 0.3s ease-in-out', zIndex: 12 }}
                  >
                    <polygon points="2,2 10,8.5 2,15" fill="#ffffff" stroke="#ffffff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </ModalContainer>
    </>
  );
}


