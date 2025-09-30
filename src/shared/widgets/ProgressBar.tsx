import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';

interface ProgressBarProps {
  progress?: number; // Процент прогресса от 0 до 100
  top?: number;
  left?: number;
  length?: number; // Длина полоски прогресса
  height?: number;
  zIndex?: number;
}

// Полоска прогресс-бара
function ProgressBarFill({ progress, length }: { progress: number; length: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: `${progress}%`,
      height: '100%',
      background: colors.green,
      borderRadius: 6,
      transition: 'width 0.3s ease',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Внутренняя тень - резкие границы, закрывает нижнюю половину, чуть уже прогресс-бара */}
      <div style={{
        position: 'absolute',
        top: '50%', // Начинается с середины
        left: 2, // Отступ слева
        width: 'calc(100% - 4px)', // Уже на 4px (по 2px с каждой стороны)
        height: '50%', // Нижняя половина
        background: colors.green_bright_shadow,
        borderRadius: '4px 4px 0 0', // Скругление только сверху, острые края снизу
      }} />
    </div>
  );
}

// Полная полоска с внутренней тенью
function ProgressBarFull({ length }: { length: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: colors.blue_panel,
      borderRadius: 6,
      overflow: 'hidden'
    }}>
      {/* Внутренняя тень полной полоски */}
      <div style={{
        position: 'absolute',
        top: '50%', // Начинается с середины
        left: 2, // Отступ слева
        width: 'calc(100% - 4px)', // Уже на 4px (по 2px с каждой стороны)
        height: '50%', // Нижняя половина
        background: colors.blue_panel_shadow,
        borderRadius: '4px 4px 0 0', // Скругление только сверху, острые края снизу
      }} />
    </div>
  );
}

export default function ProgressBar({ 
  progress = 75,
  top = 0,
  left = 0,
  length = 302,
  height = 12,
  zIndex = 50
}: ProgressBarProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: length,
      height,
      overflow: 'hidden',
      zIndex
    }}>
      {/* Полная полоска с внутренней тенью */}
      <ProgressBarFull length={length} />
      
      {/* Заполнение прогресс-бара */}
      {progress > 0 && (
        <ProgressBarFill progress={progress} length={length} />
      )}
    </div>
  );
}
