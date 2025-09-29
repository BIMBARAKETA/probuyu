import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../../../core/text_styles';
import { colors } from '../../../../core/app_colors';
import closeIcon from '../../../../assets/tile-info/X.svg';

interface ContributedNotifyProps {
  text?: string;
}

// Основной контейнер виджета
function NotifyContainer({ children }: { children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'fixed',
      top: 'calc(50vh - 229px - 58px - 42px)', // 50vh - половина высоты модального окна (229px) - высота виджета (58px) - расстояние (42px)
      left: '50%',
      transform: 'translateX(-50%)', // Центрирование по горизонтали
      width: 358,
      height: 58,
      zIndex: 50, // Выше модального окна (z-index: 40)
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

// Внутренний прямоугольник (темно-красный)
function NotifyInnerBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 1,
      left: 1,
      width: 356,
      height: 56,
      background: colors.red2,
      borderRadius: 7,
      border: 'none',
    }} />
  );
}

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
  text = "contributed"
}: ContributedNotifyProps): ReactElement {
  return (
    <NotifyContainer>
      <NotifyBackground />
      <NotifyIcon />
      <NotifyText text={text} />
    </NotifyContainer>
  );
}
