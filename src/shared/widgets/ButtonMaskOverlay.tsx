import type { ReactElement } from 'react';
import { colors } from '../../core/app_colors';

interface ButtonMaskOverlayProps {
  top: number;
  left: number;
  width: number;
  height: number;
  isVisible: boolean;
  zIndex?: number;
  transitionMs?: number;
  onClick?: () => void;
  opacity?: number;
}

export default function ButtonMaskOverlay({
  top,
  left,
  width,
  height,
  isVisible,
  zIndex = 5,
  transitionMs = 300,
  onClick,
  opacity = 0.2,
}: ButtonMaskOverlayProps): ReactElement {
  return (
    <div 
      onClick={onClick}
      style={{
        position: 'absolute',
        top,
        left,
        width,
        height,
        background: colors.blue_dark_container,
        opacity: isVisible ? opacity : 0,
        zIndex,
        pointerEvents: isVisible ? 'auto' : 'none',
        transform: isVisible ? 'translateY(0px)' : `translateY(-${height}px)`,
        transition: `transform ${transitionMs}ms ease-in-out, opacity ${transitionMs}ms ease-in-out`,
        cursor: onClick ? 'pointer' : 'default',
      }} 
    />
  );
}


