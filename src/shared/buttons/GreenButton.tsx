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
  children 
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
    cursor: 'pointer',
    overflow: 'hidden',
    outline: 'none',
    ...style
  };

  return (
    <button 
      className={`green-button ${className} ${isPressed ? 'pressed' : ''}`}
      onClick={onClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      style={buttonStyle}
    >
      {/* Эффект нажатия */}
      <div style={{
        position: 'absolute',
        top: isPressed ? '0px' : '-6px',
        left: '-1px',
        width: `${width}px`,
        height: `${height - 4}px`,
        borderRadius: '12px',
        border: 'none',
        background: `linear-gradient(180deg, ${colors.green_grad_bright} 0%, ${colors.green_grad_dark} 100%)`,
        zIndex: 1,
        transition: 'top 0.1s ease-in-out'
      }} />
      
      {/* Содержимое кнопки */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        {iconSrc ? (
          <img 
            src={iconSrc} 
            alt={iconAlt} 
            style={{ 
              display: 'block', 
              margin: '0 auto', 
              width: iconWidth, 
              height: iconHeight,
              filter: 'drop-shadow(0 1px 0 black)',
              mixBlendMode: 'normal'
            }}
          />
        ) : text ? (
          <span style={{
            ...ButtonText(),
            position: 'relative',
            zIndex: 2
          } as React.CSSProperties}>
            {text}
          </span>
        ) : (
          children
        )}
      </div>
    </button>
  );
}
