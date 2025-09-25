import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';

interface GreenButtonProps {
  onClick?: () => void;
  iconSrc?: string;
  iconAlt?: string;
  iconWidth?: number;
  iconHeight?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export default function GreenButton({ 
  onClick, 
  iconSrc, 
  iconAlt = "Button Icon", 
  iconWidth = 24, 
  iconHeight = 24,
  className = "",
  style = {},
  children 
}: GreenButtonProps): ReactElement {
  const [isPressed, setIsPressed] = React.useState(false);

  return (
    <button 
      className={`green-button ${className} ${isPressed ? 'pressed' : ''}`}
      aria-label="Green Button"
      onClick={onClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      style={{
        position: 'relative',
        width: 44,
        height: 44,
        borderRadius: 12,
        border: `1px solid ${colors.black}`,
        background: colors.green1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        overflow: 'hidden',
        outline: 'none',
        ...style
      }}
    >
      {/* Эффект нажатия */}
      <div style={{
        position: 'absolute',
        top: isPressed ? '0px' : '-6px',
        left: '-1px',
        width: '44px',
        height: '44px',
        borderRadius: '12px',
        border: 'none',
        background: `linear-gradient(180deg, ${colors.green2} 0%, ${colors.green3} 100%)`,
        zIndex: 1,
        transition: 'top 0.1s ease-in-out'
      }} />
      
      {/* Иконка или содержимое */}
      {iconSrc ? (
        <img 
          src={iconSrc} 
          alt={iconAlt} 
          style={{ 
            display: 'block', 
            margin: '0 auto', 
            position: 'relative', 
            zIndex: 2, 
            transform: 'translateY(-2px)', 
            width: iconWidth, 
            height: iconHeight,
            backgroundColor: 'transparent',
            background: 'transparent',
            filter: 'drop-shadow(0 1px 0 black)',
            mixBlendMode: 'normal'
          }}
        />
      ) : (
        <div style={{ position: 'relative', zIndex: 2 }}>
          {children}
        </div>
      )}
    </button>
  );
}

