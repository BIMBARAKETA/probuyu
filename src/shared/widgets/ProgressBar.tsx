import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';

interface ProgressBarProps {
  currentHp: number;
  maxHp: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

export default function ProgressBar({ 
  currentHp, 
  maxHp, 
  width = 302, 
  height = 12,
  style = {}
}: ProgressBarProps): ReactElement {
  // Автоматический расчет прогресса из currentHp и maxHp
  const progress = maxHp > 0 ? Math.round((currentHp / maxHp) * 100) : 0;

  return (
    <div style={{
      width,
      height,
      background: colors.blue_panel,
      borderRadius: 6,
      overflow: 'hidden',
      ...style
    }}>
      {/* Заполнение прогресс-бара */}
      {progress > 0 && (
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: `linear-gradient(90deg, ${colors.green_grad_bright} 0%, ${colors.green_grad_dark} 100%)`,
          borderRadius: 6,
          transition: 'width 0.3s ease'
        }} />
      )}
    </div>
  );
}
