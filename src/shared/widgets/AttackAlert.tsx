import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { BoldTitle } from '../../core/text_styles';

interface AttackAlertProps {
  top?: number;
  left?: number;
}

// Фоновый контейнер для AttackAlert
function AlertContainer({ top, left, children }: { top: number; left: number; children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 54, // Увеличена высота для второго прямоугольника (46 + 8 = 54)
    }}>
      {children}
    </div>
  );
}

// Первый прямоугольник (основной)
function AlertBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 326,
      height: 46,
      background: colors.red_glare,
      borderRadius: '20px 20px 8px 8px', // Сильно скругленные верхние углы
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -4px 0 ${colors.red2}`,
      boxSizing: 'border-box',
    }} />
  );
}

// Второй прямоугольник (ярко-красный)
function AlertAccent(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 8, // На 8px ниже первого
      left: 1, // Сдвинут на 1px вправо для центрирования
      width: 324, // На 2px меньше
      height: 46,
      background: colors.red,
      borderRadius: '20px 20px 8px 8px', // Сильно скругленные верхние углы
      border: 'none',
      boxShadow: `inset 0 -4px 0 ${colors.red2}`,
    }} />
  );
}

// Текст "under attack"
function AlertText(): ReactElement {
  return (
    <div style={{
      ...BoldTitle(),
      fontSize: 20,
      letterSpacing: '-1px',
      position: 'absolute',
      top: 10, // 10px от верхнего ребра первого прямоугольника
      left: '50%',
      transform: 'translate(-50%, -6px)', // Центрирование по горизонтали + вертикальное смещение
      zIndex: 10, // Поверх всех остальных элементов
    } as React.CSSProperties}>
      under attack
    </div>
  );
}

export default function AttackAlert({ 
  top = 100, 
  left = 14 
}: AttackAlertProps): ReactElement {
  return (
    <AlertContainer top={top} left={left}>
      <AlertBackground />
      <AlertAccent />
      <AlertText />
    </AlertContainer>
  );
}
