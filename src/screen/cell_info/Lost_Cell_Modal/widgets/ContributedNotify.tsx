import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../../../core/text_styles';
import { colors } from '../../../../core/app_colors';
import closeIcon from '../../../../assets/tile-info/X.svg';

interface ContributedNotifyProps {
  text?: string;
  isVisible?: boolean;
}

// Контейнер с анимацией по аналогии с DefenceSuccessfullNotify
function NotifyContainer({ children, isVisible }: { children: React.ReactNode; isVisible: boolean }): ReactElement {
  const [phase, setPhase] = React.useState<'hidden' | 'drop' | 'normal'>('hidden');

  React.useEffect(() => {
    if (isVisible) {
      setPhase('drop');
      setTimeout(() => setPhase('normal'), 500);
    } else {
      setPhase('hidden');
    }
  }, [isVisible]);

  const getTop = () => {
    const baseTop = 'calc(50vh - 229px - 58px - 42px)';
    if (phase === 'hidden') return 'calc(50vh - 229px - 58px - 42px - 150px)';
    if (phase === 'drop') return 'calc(50vh - 229px - 58px - 42px + 35px)';
    return baseTop;
  };

  const getTransition = () => {
    if (phase === 'drop') return 'top 0.5s ease-in';
    if (phase === 'normal') return 'top 0.3s ease-out';
    return 'top 0.4s ease-in, opacity 0.2s ease-in';
  };

  return (
    <div style={{
      position: 'fixed',
      top: getTop(),
      left: '50%',
      transform: 'translateX(-50%)',
      width: 358,
      height: 58,
      zIndex: 50,
      transition: getTransition(),
      opacity: phase === 'hidden' ? 0 : 1,
    }}>
      {children}
    </div>
  );
}

// Внешний прямоугольник (красный)
function NotifyBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 358,
      height: 58,
      background: colors.red,
      borderRadius: 20,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.red_shadow}, inset 0 -7px 0 ${colors.red_bright_glare}`, // Две внутренние тени снизу
    }} />
  );
}

// Внутренний прямоугольник (темно-красный) - функция удалена, так как не используется

// Иконка X
function NotifyIcon(): ReactElement {
  return (
    <img 
      src={closeIcon} 
      alt="Close" 
      style={{
        position: 'absolute',
        top: 12,
        right: 12,
        width: 32,
        height: 32,
        zIndex: 10,
      }}
    />
  );
}

// Текст уведомления
function NotifyText({ text }: { text: string }): ReactElement {
  return (
    <div style={{
      ...ButtonText(),
      position: 'absolute',
      top: '50%',
      left: 12,
      transform: 'translateY(-50%)',
      zIndex: 10,
    } as React.CSSProperties}>
      {text}
    </div>
  );
}

export default function ContributedNotify({ 
  text = "contributed",
  isVisible = false
}: ContributedNotifyProps): ReactElement {
  return (
    <NotifyContainer isVisible={isVisible}>
      <NotifyBackground />
      <NotifyIcon />
      <NotifyText text={text} />
    </NotifyContainer>
  );
}
