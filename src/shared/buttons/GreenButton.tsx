import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../core/text_styles';
import { colors } from '../../core/app_colors';

interface GreenButtonProps {
  onClick?: () => void;
  text?: string;
  iconSrc?: string;
  iconAlt?: string;
  iconWidth?: number;
  iconHeight?: number;
  width?: number;
  height?: number;
  top?: number;
  left?: number;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
}

export default function GreenButton({ 
  onClick, 
  text,
  iconSrc, 
  iconAlt = "Button Icon", 
  iconWidth = 24, 
  iconHeight = 24,
  width = 326,
  height = 48,
  top,
  left,
  style = {},
  className = "",
  children,
  disabled = false
}: GreenButtonProps): ReactElement {
  const [isPressed, setIsPressed] = React.useState(false);

  const buttonStyle: React.CSSProperties = {
    position: top !== undefined || left !== undefined ? 'absolute' : 'relative',
    top,
    left,
    width,
    height,
    borderRadius: 10,
    border: `1px solid ${colors.black}`,
    background: colors.green_shadow,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: disabled ? 'not-allowed' : 'pointer',
    overflow: 'hidden',
    outline: 'none',
    transition: 'top 0.3s ease-in-out',
    ...style
  };

  return (
    <button 
      className={`green-button ${className} ${isPressed ? 'pressed' : ''}`}
      onClick={disabled ? undefined : onClick}
      onMouseDown={disabled ? undefined : () => setIsPressed(true)}
      onMouseUp={disabled ? undefined : () => setIsPressed(false)}
      onMouseLeave={disabled ? undefined : () => setIsPressed(false)}
      disabled={disabled}
      style={buttonStyle}
    >
      {/* Второй квадрат (green_glare) с анимацией */}
      <div style={{
        position: 'absolute',
        bottom: isPressed ? '-1px' : '3px', // glare: 3px обычно, -1px при нажатии
        left: '-1px',
        width: `${width}px`,
        height: `${height - 4}px`,
        borderRadius: '12px',
        border: 'none',
        background: colors.green_glare,
        zIndex: 0.9,
        transition: 'bottom 0.15s ease-in-out'
      }} />

      {/* Эффект нажатия (ярко-зеленый квадрат) с анимацией */}
      <div style={{
        position: 'absolute',
        bottom: isPressed ? '0px' : '4px', // grad: 4px обычно, 0px при нажатии
        left: '-1px',
        width: `${width}px`,
        height: `${height - 4 + 4}px`, // Увеличен на 4px по вертикали: было (height - 4), стало (height - 4 + 4) = height
        borderRadius: '12px',
        border: 'none',
        background: `linear-gradient(180deg, ${colors.green_grad} 0%, ${colors.green_grad} 15%, ${colors.green_grad_dark} 16%, ${colors.green_grad_dark} 100%)`,
        zIndex: 1,
        transition: 'bottom 0.15s ease-in-out'
      }}>
        {/* Внутренняя тень полукругом - опущена на 15% от верха, эллипс с меньшим радиусом */}
        <div style={{
          position: 'absolute',
          top: '15%', // Опущена на 15% от верха
          left: 0,
          width: '100%',
          height: '50%', // Ограничиваем высоту до центра прямоугольника
          borderRadius: '0 0 0 0', // Убираем скругление, так как не касается краев
          background: `radial-gradient(ellipse at center top, ${colors.green_grad_bright}80 0%, ${colors.green_grad_bright}80 85%, transparent 86%)`,
          pointerEvents: 'none'
        }} />
      </div>
      
      {/* Иконка - позиционируется относительно кнопки */}
      {iconSrc && (
        <img 
          src={iconSrc} 
          alt={iconAlt} 
          style={{ 
            display: 'block', 
            position: 'absolute',
            top: '6px', // 8 пикселей от верхней грани кнопки
            left: '50%',
            transform: 'translateX(-50%)', // Центрирование по горизонтали
            width: iconWidth, 
            height: iconHeight,
            filter: 'drop-shadow(0 1px 0 black)',
            mixBlendMode: 'normal',
            zIndex: 2
          }}
        />
      )}
      
      {/* Содержимое кнопки */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {!iconSrc && text ? (
          <span style={{
            ...ButtonText(),
            position: 'relative',
            zIndex: 2
          } as React.CSSProperties}>
            {text}
          </span>
        ) : !iconSrc ? (
          children
        ) : null}
      </div>
    </button>
  );
}
