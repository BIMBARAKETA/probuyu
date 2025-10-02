import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../../../core/text_styles';

interface AttackRateProps {
  attacksPerHour?: number;
  top?: number;
  left?: number;
}

// Контейнер для количества атак в час
function RateContainer({ top, left, children }: { top: number; left: number; children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326, // Такая же ширина как у AttackTime
      height: 30, // Добавляем высоту для контейнера
    }}>
      {children}
    </div>
  );
}

// Текст количества атак
function RateText({ attacksPerHour }: { attacksPerHour: number }): ReactElement {
  return (
    <div style={{
      ...BoldTitle(),
      fontSize: 20,
      letterSpacing: '-1px',
      position: 'absolute',
      top: 0,
      left: 0, // 0px от левого края виджета (16 + 0 = 16px от края модального окна)
      transform: 'translateY(-6px)', // Только вертикальное смещение
      zIndex: 100, // Увеличиваем z-index для отображения поверх всех элементов
      whiteSpace: 'nowrap', // Запрещаем перенос на новую строку
    } as React.CSSProperties}>
      attack {attacksPerHour} tiles per hour
    </div>
  );
}

export default function AttackRate({
  attacksPerHour = 1,
  top = 62,
  left = 16
}: AttackRateProps): ReactElement {
  return (
    <RateContainer top={top} left={left}>
      <RateText attacksPerHour={attacksPerHour} />
    </RateContainer>
  );
}
