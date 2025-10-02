import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText, BoldTitle } from '../../core/text_styles';
import { colors } from '../../core/app_colors';

type Variant = 'goalLike' | 'buttonLike' | 'warningRed';

interface SecondaryInfoTextProps {
  text: string;
  top: number;
  left: number;
  zIndex?: number;
  variant?: Variant;
  fontSize?: number;
}

export default function SecondaryInfoText({ text, top, left, zIndex = 80, variant = 'goalLike', fontSize }: SecondaryInfoTextProps): ReactElement {
  const base = { ...BoldTitle(), letterSpacing: '-1px' } as React.CSSProperties;
  let style: React.CSSProperties = {};
  if (variant === 'goalLike') {
    style = { ...base, color: colors.white, fontSize: fontSize ?? 20 };
  } else if (variant === 'buttonLike') {
    style = { ...ButtonText(), textTransform: 'none', fontSize: fontSize ?? 20 } as React.CSSProperties;
  } else {
    style = { ...base, color: colors.red, fontSize: fontSize ?? 14 };
  }

  return (
    <div style={{ position: 'absolute', top, left, zIndex, ...style }}>
      {text}
    </div>
  );
}


