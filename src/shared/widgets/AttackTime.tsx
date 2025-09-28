import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../core/text_styles';

interface AttackTimeProps {
  hours?: number;
  minutes?: number;
  seconds?: number;
  top?: number;
  left?: number;
}

// Контейнер для времени атаки
function TimeContainer({ top, left, children }: { top: number; left: number; children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326, // Такая же ширина как у AttackAlert
      height: 30, // Добавляем высоту для контейнера
    }}>
      {children}
    </div>
  );
}

// Форматирование времени с ведущими нулями
function formatTime(value: number): string {
  return value.toString().padStart(2, '0');
}

// Текст времени
function TimeText({ hours, minutes, seconds }: { hours: number; minutes: number; seconds: number }): ReactElement {
  const timeString = `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;

  return (
    <div style={{
      ...BoldTitle(),
      fontSize: 20,
      letterSpacing: '-1px',
      position: 'absolute',
      top: 0,
      left: 2, // 2px от левого края виджета (14 + 2 = 16px от края модального окна)
      transform: 'translateY(-6px)', // Только вертикальное смещение
      zIndex: 100, // Увеличиваем z-index для отображения поверх всех элементов
      whiteSpace: 'nowrap', // Запрещаем перенос на новую строку
    } as React.CSSProperties}>
      {timeString} minutes left
    </div>
  );
}

export default function AttackTime({
  hours = 0,
  minutes = 30,
  seconds = 31,
  top = 62,
  left = 14
}: AttackTimeProps): ReactElement {
  return (
    <TimeContainer top={top} left={left}>
      <TimeText hours={hours} minutes={minutes} seconds={seconds} />
    </TimeContainer>
  );
}
