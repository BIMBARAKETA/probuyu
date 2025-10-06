import type { ReactElement } from 'react';
import React from 'react';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';

interface SecondaryInfoTextProps {
  text: string;
  top: number;
  left: number;
  zIndex?: number;
  variant?: 'goalLike' | 'default';
  fontSize?: number;
}

export default function SecondaryInfoText({ text, top, left, zIndex = 80, variant = 'goalLike', fontSize }: SecondaryInfoTextProps): ReactElement {
  return (
    <>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        fontSize: fontSize ?? 20,
        position: 'absolute',
        top,
        left,
        transform: 'translateY(-6px)',
        WebkitTextStroke: variant === 'goalLike' ? `1px ${colors.blue_font}` : `1px ${colors.black}`,
        textStroke: variant === 'goalLike' ? `1px ${colors.blue_font}` : `1px ${colors.black}`,
        zIndex: zIndex,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        fontSize: fontSize ?? 20,
        position: 'absolute',
        top,
        left,
        transform: 'translateY(-6px)',
        zIndex: zIndex + 1,
        whiteSpace: 'nowrap',
      } as React.CSSProperties}>
        {text}
      </div>
    </>
  );
}


