import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle, SmallText } from '../../core/text_styles';
import { colors } from '../../core/app_colors';

interface InfoBlockProps {
  label: string;
  value: string;
  left?: string;
  top?: number;
  transform?: string;
  position?: 'left' | 'right';
}

// Фоновый контейнер InfoBlock
function InfoBackground({ position }: { position: 'left' | 'right' }): ReactElement {
  const isLeft = position === 'left';
  
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 161.5,
      height: 59,
      background: colors.blue_container,
      borderRadius: isLeft ? '0 0 0 11px' : '0 0 11px 0',
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
    }} />
  );
}

// Лейбл (подпись)
function InfoLabel({ label }: { label: string }): ReactElement {
  return (
    <div style={{
      ...SmallText(),
      WebkitTextStroke: `1px ${colors.blue_font}`,
      transform: 'translateY(-2px)',
      marginBottom: -6
    } as React.CSSProperties}>
      {label}
    </div>
  );
}

// Значение
function InfoValue({ value }: { value: string }): ReactElement {
  return (
    <div style={{
      ...BoldTitle(),
      fontSize: 20,
      letterSpacing: '-1px',
      transform: 'translateY(-6px)'
    } as React.CSSProperties}>
      {value}
    </div>
  );
}

export default function InfoBlock({ label, value, left = '50%', top = 147, transform = 'translate(-50%, -50%)', position = 'left' }: InfoBlockProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      transform,
      width: 161.5,
      height: 59,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <InfoBackground position={position} />
      <InfoLabel label={label} />
      <InfoValue value={value} />
    </div>
  );
}

