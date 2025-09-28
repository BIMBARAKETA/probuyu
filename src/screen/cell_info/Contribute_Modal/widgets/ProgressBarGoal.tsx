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
        gap: 6
      }}>
        <div style={{
          ...BoldTitle(),
          fontSize: 20,
          letterSpacing: '-1px',
          whiteSpace: 'nowrap',
        } as React.CSSProperties}>
          Goal: {currentGoal}/{maxGoal}
        </div>
        <img 
          src={coinIcon} 
          alt="Coin" 
          style={{
            width: 24,
            height: 24
          }}
        />
      </div>
    </div>
  );
}
