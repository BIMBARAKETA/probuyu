import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../../../core/text_styles';
import { colors } from '../../../../core/app_colors';
import coinIcon from '../../../../assets/top-bottom-bar-icons/coin.svg';

interface ProgressBarGoalProps {
  currentGoal?: number;  // Текущая цель (100)
  maxGoal?: number;      // Максимальная цель (1000)
  top?: number;
  left?: number;
}

export default function ProgressBarGoal({ 
  currentGoal = 100,
  maxGoal = 1000,
  top = 200, 
  left = 14 
}: ProgressBarGoalProps): ReactElement {
  
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 58,
      background: colors.blue_container,
      borderRadius: 11,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
    }}>
      {/* Текст цели с монеткой */}
      <div style={{
        position: 'absolute',
        top: 14,
        left: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 0 // Без промежутка между текстом и монеткой
      }}>
        <div style={{
          ...BoldTitle(),
          fontSize: 20,
          letterSpacing: '-1px',
          whiteSpace: 'nowrap',
        } as React.CSSProperties}>
          Goal: {currentGoal}/{maxGoal}
        </div>
        <div style={{
          width: 20,
          height: 20,
          backgroundImage: `url(${coinIcon})`,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          transform: 'translateY(0px) translateX(6px)', // Как в тексте с балансом
        }} />
      </div>
    </div>
  );
}
