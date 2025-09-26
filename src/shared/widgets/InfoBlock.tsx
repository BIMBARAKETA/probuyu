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

export default function InfoBlock({ label, value, left = '50%', top = 147, transform = 'translate(-50%, -50%)', position = 'left' }: InfoBlockProps): ReactElement {
  const isLeft = position === 'left';
  
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      transform,
      width: 161.5,
      height: 59,
      background: colors.blue5,
      borderRadius: isLeft ? '0 0 0 11px' : '0 0 11px 0',
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${colors.blue6}`,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        ...SmallText(),
        WebkitTextStroke: `1px ${colors.blue8}`,
        transform: 'translateY(-2px)',
        marginBottom: -6
      } as React.CSSProperties}>
        {label}
      </div>
      <div style={{
        ...BoldTitle(),
        fontSize: 20,
        letterSpacing: '-1px',
        transform: 'translateY(-6px)'
      } as React.CSSProperties}>
        {value}
      </div>
    </div>
  );
}

