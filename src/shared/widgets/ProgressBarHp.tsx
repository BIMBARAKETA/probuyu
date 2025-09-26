import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../core/text_styles';
import { colors } from '../../core/app_colors';

interface ProgressBarHpProps {
  currentHp?: number;  // Текущее HP (75) - также используется для расчета прогресса
  maxHp?: number;      // Максимальное HP (100)
  top?: number;
  left?: number;
}

export default function ProgressBarHp({ 
  currentHp = 75,
  maxHp = 100,
  top = 200, 
  left = 14 
}: ProgressBarHpProps): ReactElement {
  // Автоматический расчет прогресса из currentHp и maxHp
  const progress = maxHp > 0 ? Math.round((currentHp / maxHp) * 100) : 0;
  
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 74,
      background: colors.blue5,
      borderRadius: 11,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.blue6}`,
    }}>
      {/* Текст HP */}
      <div style={{
        ...BoldTitle(),
        fontSize: 20,
        letterSpacing: '-1px',
        transform: 'translateY(-6px)',
        position: 'absolute',
        top: 16,
        left: 12,
      } as React.CSSProperties}>
        HP: {currentHp}/{maxHp}
      </div>
      
      {/* Прогресс-бар */}
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 302,
        height: 12,
        background: colors.blue2,
        borderRadius: 6,
        overflow: 'hidden'
      }}>
        {/* Заполнение прогресс-бара */}
        {progress > 0 && (
          <div style={{
            width: `${progress}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${colors.green2} 0%, ${colors.green3} 100%)`,
            borderRadius: 6,
            transition: 'width 0.3s ease'
          }} />
        )}
      </div>
    </div>
  );
}
