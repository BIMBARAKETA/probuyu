import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../../../core/text_styles';
import { colors } from '../../../../core/app_colors';
import closeIcon from '../../../../assets/tile-info/X.svg';

interface DefenceSuccessfullNotifyProps {
  text?: string;
  isVisible?: boolean;
}

// Основной контейнер виджета с анимацией
function NotifyContainer({ children, isVisible }: { children: React.ReactNode; isVisible: boolean }): ReactElement {
  const [phase, setPhase] = React.useState<'hidden' | 'drop' | 'normal'>('hidden');

  React.useEffect(() => {
    console.log('isVisible changed:', isVisible);
    if (isVisible) {
      console.log('Starting drop phase - falling below normal position');
      setPhase('drop');
      // Через время анимации опускания переходим к обычной позиции
      setTimeout(() => {
        console.log('Moving to normal position');
        setPhase('normal');
      }, 500); // время опускания
    } else {
      console.log('Hiding notification');
      setPhase('hidden');
    }
  }, [isVisible]);

  // Вычисляем позицию в зависимости от фазы
  const getTopPosition = () => {
    const baseTop = 'calc(50vh - 229px - 58px - 42px)'; // Обычная позиция модального окна
    
    switch (phase) {
      case 'hidden':
        return 'calc(50vh - 229px - 58px - 42px - 150px)'; // Скрыта сверху
      case 'drop':
        return 'calc(50vh - 229px - 58px - 42px + 35px)'; // На 35px ниже обычной позиции
      case 'normal':
        return baseTop; // Обычная позиция
      default:
        return baseTop;
    }
  };

  // Определяем скорость анимации для каждой фазы
  const getTransition = () => {
    switch (phase) {
      case 'drop':
        return 'top 0.5s ease-in'; // Падение с ускорением к концу (без замедления)
      case 'normal':
        return 'top 0.3s ease-out'; // Быстрый старт, замедление к концу (0.3s)
      case 'hidden':
        return 'top 0.4s ease-in, opacity 0.2s ease-in'; // Быстрое скрытие
      default:
        return 'top 0.3s ease-out';
    }
  };

  const position = getTopPosition();
  console.log(`Phase: ${phase}, Position: ${position}`);

  return (
    <div style={{
      position: 'fixed',
      top: position,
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

// Внешний прямоугольник (зеленый градиент)
function NotifyBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 358,
      height: 58,
      background: `linear-gradient(180deg, ${colors.green_grad_bright} 0%, ${colors.green_grad_dark} 100%)`,
      borderRadius: 20,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.green_shadow}, inset 0 -7px 0 ${colors.green_glare}`, // Две внутренние тени снизу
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

export default function DefenceSuccessfullNotify({ 
  text = "defence successful",
  isVisible = false
}: DefenceSuccessfullNotifyProps): ReactElement {
  return (
    <NotifyContainer isVisible={isVisible}>
      <NotifyBackground />
      <NotifyIcon />
      <NotifyText text={text} />
    </NotifyContainer>
  );
}