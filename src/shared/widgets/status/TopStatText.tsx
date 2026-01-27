import type { ReactElement } from 'react';
import React from 'react';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';

interface TopStatTextProps {
  text: string;
  top?: number;
  left?: number;
}

function Container({ top, left, children }: { top: number; left: number; children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 30,
    }}>
      {children}
    </div>
  );
}

export default function TopStatText({ text, top = 62, left = 14 }: TopStatTextProps): ReactElement {
  return (
    <Container top={top} left={left}>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        position: 'absolute',
        top: 0,
        left: 2,
        transform: 'translateY(-6px)',
        zIndex: 100,
        whiteSpace: 'nowrap',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        position: 'absolute',
        top: 0,
        left: 2,
        transform: 'translateY(-6px)',
        zIndex: 101,
        whiteSpace: 'nowrap',
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      } as React.CSSProperties}>
        {text}
      </div>
    </Container>
  );
}


