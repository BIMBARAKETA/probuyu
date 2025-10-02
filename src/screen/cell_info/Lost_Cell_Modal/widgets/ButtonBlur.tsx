import type { ReactElement } from 'react';
// no default React import required
import { colors } from '../../../../core/app_colors';

interface ButtonBlurProps {
  top?: number;
  left?: number;
  width?: number;
  height?: number;
  isActive?: boolean; // true: маска на кнопке, false: поднята вверх
  transitionMs?: number; // длительность transform
}

export default function ButtonBlur({ 
  top = 394, 
  left = 14,
  width = 326,
  height = 48,
  isActive = true,
  transitionMs = 300
}: ButtonBlurProps): ReactElement {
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
      zIndex: 5,
      overflow: 'hidden',
      pointerEvents: 'none',
      transform: isActive ? 'translateY(0px)' : `translateY(-${height}px)`,
      transition: `transform ${transitionMs}ms ease-in-out`,
      // Заметка: обрезка частей вне кнопки происходит за счёт overflow: hidden
    }} />
  );
}
