import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../core/text_styles';
import { colors } from '../../core/app_colors';

interface UpgradeButtonProps {
  onClick?: () => void;
  text?: string;
  width?: number;
  height?: number;
  top?: number;
  left?: number;
  style?: React.CSSProperties;
  className?: string;
}

export default function UpgradeButton({ 
  onClick, 
  text = "upgrade",
  width = 326,
  height = 48,
  top = 238,
  left = 14,
  style = {},
  className = ""
}: UpgradeButtonProps): ReactElement {
  const [isPressed, setIsPressed] = React.useState(false);

  return (
    <button 
      className={`upgrade-button ${className} ${isPressed ? 'pressed' : ''}`}
      onClick={onClick}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      style={{
        position: 'absolute',
        top,
        left,
        width,
        height,
        borderRadius: 10,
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
        width: `${width}px`,
        height: `${height - 4}px`,
        borderRadius: '12px',
        border: 'none',
        background: `linear-gradient(180deg, ${colors.green2} 0%, ${colors.green3} 100%)`,
        zIndex: 1,
        transition: 'top 0.1s ease-in-out'
      }} />
      
      {/* Текст кнопки */}
      <span style={{
        ...ButtonText(),
        position: 'relative',
        zIndex: 2
      } as React.CSSProperties}>
        {text}
      </span>
    </button>
  );
}

