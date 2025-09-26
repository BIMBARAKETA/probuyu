import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { BoldTitle } from '../../core/text_styles';

interface AttackAlertProps {
  top?: number;
  left?: number;
}

export default function AttackAlert({ 
  top = 100, 
  left = 14 
}: AttackAlertProps): ReactElement {
  
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 54, // Увеличена высота для второго прямоугольника (46 + 8 = 54)
    }}>
      {/* Первый прямоугольник */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 326,
        height: 46,
        background: colors.red1,
        borderRadius: '20px 20px 8px 8px', // Сильно скругленные верхние углы
        border: `1px solid ${colors.black}`,
        boxShadow: `inset 0 -4px 0 ${colors.red2}`,
        boxSizing: 'border-box',
      }}>
        {/* Текст "under attack" */}
        <div style={{
          ...BoldTitle(),
          fontSize: 20,
          letterSpacing: '-1px',
          position: 'absolute',
          top: 10, // 10px от верхнего ребра первого прямоугольника
          left: '50%',
          transform: 'translate(-50%, -6px)', // Центрирование по горизонтали + вертикальное смещение
          zIndex: 10, // Поверх всех остальных элементов
        } as React.CSSProperties}>
          under attack
        </div>
      </div>
      
      {/* Второй прямоугольник (ярко-красный) */}
      <div style={{
        position: 'absolute',
        top: 8, // На 8px ниже первого
        left: 1, // Сдвинут на 1px вправо для центрирования
        width: 324, // На 2px меньше
        height: 46,
        background: colors.red3,
        borderRadius: '20px 20px 8px 8px', // Сильно скругленные верхние углы
        border: 'none',
        boxShadow: `inset 0 -4px 0 ${colors.red2}`,
      }}>
        {/* Содержимое второго прямоугольника */}
      </div>
    </div>
  );
}
