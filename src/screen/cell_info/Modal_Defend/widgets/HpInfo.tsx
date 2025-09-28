import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle } from '../../../../core/text_styles';
import { colors } from '../../../../core/app_colors';
import ProgressBar from '../../../../shared/widgets/ProgressBar';

interface HpInfoProps {
  currentHp?: number;
  maxHp?: number;
  top?: number;
  left?: number;
}

// Фоновый контейнер для HP
function HpBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 326,
      height: 74,
      background: colors.blue_container,
      borderRadius: 11,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
    }} />
  );
}

// Текст HP
function HpText({ currentHp, maxHp }: { currentHp: number; maxHp: number }): ReactElement {
  return (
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
  );
}

export default function HpInfo({ 
  currentHp = 75,
  maxHp = 100,
  top = 200, 
  left = 14 
}: HpInfoProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 74,
    }}>
      <HpBackground />
      <HpText currentHp={currentHp} maxHp={maxHp} />
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
      }}>
        <ProgressBar currentHp={currentHp} maxHp={maxHp} />
      </div>
    </div>
  );
}
