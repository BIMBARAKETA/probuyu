import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';

interface TimeWithBgProps {
  hours?: number;
  minutes?: number;
  seconds?: number;
  top?: number;
  left?: number;
}

// Отдельный прямоугольник с числом
function TimeBlock({ value, left }: { value: number; left: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left,
      width: 50,
      height: 46,
      background: `linear-gradient(to bottom, ${colors.blue_shadow} 0%, ${colors.blue_light_bright_container} 95%)`,
      border: `1px solid ${colors.black}`,
      borderRadius: 12,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {/* Контур (stroke) */}
      <span style={{
        ...MediumValueTextStroke(),
        textAlign: 'center',
        position: 'absolute',
        zIndex: 1
      } as React.CSSProperties}>
        {value.toString().padStart(2, '0')}
      </span>
      {/* Заливка (fill) */}
      <span style={{
        ...MediumValueTextFill(),
        textAlign: 'center',
        position: 'absolute',
        zIndex: 2
      } as React.CSSProperties}>
        {value.toString().padStart(2, '0')}
      </span>
    </div>
  );
}

export default function TimeWithBg({ 
  hours = 0,
  minutes = 30,
  seconds = 31,
  top = 62,
  left = 16 
}: TimeWithBgProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 162, // 3 блока по 50px + 2 промежутка по 4px = 50+4+50+4+50 = 158px + небольшой запас
      height: 46,
    }}>
      {/* Часы */}
      <TimeBlock value={hours} left={0} />
      
      {/* Минуты */}
      <TimeBlock value={minutes} left={54} /> {/* 50 + 4 */}
      
      {/* Секунды */}
      <TimeBlock value={seconds} left={108} /> {/* 50 + 4 + 50 + 4 */}
    </div>
  );
}
