import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';

interface InnerContainerBlueProps {
  top: number;
  left: number;
  width?: number;
  height: number;
  zIndex?: number;
  background?: string;
  borderBlack?: boolean;
  borderRadius?: number | string;
  transitionHeightMs?: number;
  children?: React.ReactNode;
}

export default function InnerContainerBlue({
  top,
  left,
  width = 326,
  height,
  zIndex = 40,
  background = colors.blue_light_bright_container,
  borderBlack = true,
  borderRadius = 11,
  transitionHeightMs,
  children,
}: InnerContainerBlueProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width,
      height,
      background,
      borderRadius,
      border: borderBlack ? `1px solid ${colors.black}` : 'none',
      zIndex,
      transition: transitionHeightMs ? `height ${transitionHeightMs}ms ease-in-out` : undefined,
    }}>
      {children}
    </div>
  );
}


