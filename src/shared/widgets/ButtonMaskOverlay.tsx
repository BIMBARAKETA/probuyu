import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';

interface ButtonMaskOverlayProps {
  top: number;
  left: number;
  width: number;
  height: number;
  isVisible: boolean; // true: поднята (скрыта), false: на кнопке
  zIndex?: number;
  transformDurationMs?: number;
}

export default function ButtonMaskOverlay({
  top,
  left,
  width,
  height,
  isVisible,
  zIndex = 60,
  transformDurationMs = 300,
}: ButtonMaskOverlayProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width,
      height,
      background: colors.blue_dark_container,
      opacity: 0.2,
      borderRadius: 10,
      transform: isVisible ? `translateY(-${height}px)` : 'translateY(0px)',
      zIndex,
      overflow: 'hidden',
      transition: `transform ${transformDurationMs}ms ease-in-out`,
      pointerEvents: 'none',
    }} />
  );
}


