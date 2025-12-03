import type { ReactElement } from 'react';
import React from 'react';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { useTranslation } from '../../../localization';

interface AttackTimeProps {
  hours?: number;
  minutes?: number;
  seconds?: number;
  top?: number;
  left?: number;
  fontSize?: number | string;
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

// Текст времени - двухслойный
function TimeText({ hours, minutes, seconds, fontSize }: { hours: number; minutes: number; seconds: number; fontSize?: number | string }): ReactElement {
  const { t, language } = useTranslation();
  const isRussian = language === 'ru';
  // Для русского языка делаем шрифт чуть больше базового medium (на ~2px)
  const effectiveFontSize = isRussian ? '20px' : fontSize;
  const timeString = `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}`;
  const text = t('map/defence/time_left', { time: timeString });

  return (
    <>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        ...(effectiveFontSize !== undefined ? { fontSize: effectiveFontSize } : {}),
        position: 'absolute',
        top: 0,
        left: 2,
        transform: 'translateY(-6px)',
        zIndex: 100,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        ...(effectiveFontSize !== undefined ? { fontSize: effectiveFontSize } : {}),
        position: 'absolute',
        top: 0,
        left: 2,
        transform: 'translateY(-6px)',
        zIndex: 101,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {text}
      </div>
    </>
  );
}

export default function AttackTime({
  hours = 0,
  minutes = 30,
  seconds = 31,
  top = 62,
  left = 14,
  fontSize,
}: AttackTimeProps): ReactElement {
  return (
    <TimeContainer top={top} left={left}>
      <TimeText hours={hours} minutes={minutes} seconds={seconds} fontSize={fontSize} />
    </TimeContainer>
  );
}
