import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../../core/app_colors';

interface ButtonBlurProps {
  top?: number;
  left?: number;
  width?: number;
  height?: number;
}

export default function ButtonBlur({ 
  top = 394, 
  left = 14,
  width = 326,
  height = 48
}: ButtonBlurProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width,
      height,
      background: `${colors.blue_dark_container}66`, // 40% прозрачность (66 в hex = 40%)
      borderRadius: 10, // Такой же радиус как у GreenButton
      zIndex: 100, // Большой z-index чтобы быть поверх кнопки
      pointerEvents: 'none', // Чтобы не блокировать клики, если нужно
    }} />
  );
}
