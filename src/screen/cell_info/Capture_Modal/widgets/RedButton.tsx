import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../../../core/text_styles';
import { colors } from '../../../../core/app_colors';

interface RedButtonProps {
  text?: string;
  top?: number;
  left?: number;
  width?: number;
  height?: number;
  onClick?: () => void;
}

// Контейнер для кнопки
function ButtonContainer({ top, left, width, height, children, onClick }: { 
  top: number; 
  left: number; 
  width: number; 
  height: number; 
  children: React.ReactNode;
  onClick?: () => void;
}): ReactElement {
  return (
    <div 
      onClick={onClick}
      style={{
        position: 'absolute',
        top,
        left,
        width,
        height,
        cursor: onClick ? 'pointer' : 'default',
        zIndex: 10,
      }}>
      {children}
    </div>
  );
}

// Фон кнопки (красный)
function ButtonBackground({ width, height }: { width: number; height: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
      background: colors.red,
      borderRadius: 10, // Такой же как у GreenButton
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.red_shadow}, inset 0 -7px 0 ${colors.red_bright_glare}`, // Такие же тени как у ContributedNotify
      overflow: 'hidden', // Для обрезки внутренней тени
    }}>
      {/* Внутренняя тень полукругом - касается верхнего края, эллипс с радиусом 85% */}
      <div style={{
        position: 'absolute',
        top: '0%', // Касается верхнего края
        left: 0,
        width: '100%',
        height: '50%', // Ограничиваем высоту до центра прямоугольника
        borderRadius: '0 0 0 0', // Убираем скругление, так как не касается краев
        background: `radial-gradient(ellipse at center top, ${colors.red_rad_glare}80 0%, ${colors.red_rad_glare}80 85%, transparent 86%)`,
        pointerEvents: 'none'
      }} />
    </div>
  );
}

// Текст кнопки
function ButtonTextComponent({ text, width, height }: { text: string; width: number; height: number }): ReactElement {
  return (
    <div style={{
      ...ButtonText(),
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      zIndex: 10,
      textAlign: 'center',
      width: '100%',
    } as React.CSSProperties}>
      {text}
    </div>
  );
}

export default function RedButton({ 
  text = "button",
  top = 0,
  left = 0,
  width = 326,
  height = 48,
  onClick
}: RedButtonProps): ReactElement {
  return (
    <ButtonContainer top={top} left={left} width={width} height={height} onClick={onClick}>
      <ButtonBackground width={width} height={height} />
      <ButtonTextComponent text={text} width={width} height={height} />
    </ButtonContainer>
  );
}
