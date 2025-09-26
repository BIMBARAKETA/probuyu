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

export default function AttackTime({
  hours = 0,
  minutes = 30,
  seconds = 31,
  top = 62,
  left = 14
}: AttackTimeProps): ReactElement {
  // Форматирование времени с ведущими нулями
  const formatTime = (value: number): string => {
    return value.toString().padStart(2, '0');
  };

  const timeString = `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;

  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326, // Такая же ширина как у AttackAlert
    }}>
      {/* Текст времени */}
      <div style={{
        ...BoldTitle(),
        fontSize: 20,
        letterSpacing: '-1px',
        position: 'absolute',
        top: 0,
        left: 2, // 2px от левого края виджета (14 + 2 = 16px от края модального окна)
        transform: 'translateY(-6px)', // Только вертикальное смещение
        zIndex: 10, // Поверх всех остальных элементов
        whiteSpace: 'nowrap', // Запрещаем перенос на новую строку
      } as React.CSSProperties}>
        {timeString} minutes left
      </div>
    </div>
  );
}
