import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';

interface AdditionalBluePanelProps {
  anchor?: 'top' | 'bottom';
  top?: number;
  left?: number;
  width?: number;
  height: number;
  zIndex?: number;
  background?: string;
  borderRadius?: string;
  withBlackBorder?: boolean;
  innerShadows?: { mainPx?: number; brightPx?: number };
  borderTop?: { enabled: boolean; color?: string };
  transitionHeightMs?: number;
  children?: React.ReactNode;
}

export default function AdditionalBluePanel({
  anchor = 'bottom',
  top,
  left = 0,
  width = 326,
  height,
  zIndex = 70,
  background = colors.blue_container,
  borderRadius = '0 0 10px 10px',
  withBlackBorder = false,
  innerShadows = { mainPx: 6, brightPx: 7 },
  borderTop = { enabled: false, color: colors.blue_elem_shadow_bright },
  transitionHeightMs,
  children,
}: AdditionalBluePanelProps): ReactElement {
  const boxShadow = `inset 0 -${innerShadows.mainPx ?? 6}px 0 ${colors.blue_shadow}, inset 0 -${innerShadows.brightPx ?? 7}px 0 ${colors.blue_elem_shadow_bright}`;

  const style: React.CSSProperties = {
    position: 'absolute',
    left,
    width,
    height,
    background,
    borderRadius,
    border: withBlackBorder ? `1px solid ${colors.black}` : 'none',
    boxShadow,
    zIndex,
    transition: transitionHeightMs ? `height ${transitionHeightMs}ms ease-in-out` : undefined,
  };

  if (anchor === 'bottom') {
    Object.assign(style, { bottom: 0 });
  } else if (top !== undefined) {
    Object.assign(style, { top });
  }

  if (borderTop.enabled) {
    Object.assign(style, { borderTop: `1px solid ${borderTop.color ?? colors.blue_elem_shadow_bright}` });
  }

  return (
    <div style={style}>
      {children}
    </div>
  );
}


