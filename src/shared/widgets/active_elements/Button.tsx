import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';

interface ButtonProps {
  text?: string;
  children?: React.ReactNode;
  top?: number;
  left?: number;
  right?: number;
  width?: number;
  height?: number;
  onClick?: () => void;
  palette?: 'red' | 'green' | 'blue' | 'darkblue';
  iconSrc?: string;
  iconAlt?: string;
  iconWidth?: number;
  iconHeight?: number;
  iconOffsetTop?: number;
  iconAnimationDirection?: 'down' | 'left'; // Направление анимации иконки при нажатии
  childrenPressDirection?: 'down' | 'left'; // Направление анимации children при нажатии
  ensureAnimationMs?: number; // минимальная длительность удержания нажатого состояния
  zIndex?: number;
  fontSize?: number;
  borderRadius?: number;
  disabled?: boolean; // Отключить кнопку
}

// Контейнер для кнопки
function ButtonContainer({ top, left, right, width, height, children, onClick, onMouseDown, onMouseUp, onMouseLeave, zIndex = 10, disabled = false }: { 
  top?: number; 
  left?: number;
  right?: number;
  width: number; 
  height: number; 
  children: React.ReactNode;
  onClick?: () => void;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  onMouseLeave?: () => void;
  zIndex?: number;
  disabled?: boolean;
}): ReactElement {
  return (
    <div 
      role="button"
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={(e) => {
        // Не даем клику протечь в родителя (в модалках это может закрывать/триггерить другие обработчики)
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) onClick?.();
      }}
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) onMouseDown?.();
      }}
      onMouseUp={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) onMouseUp?.();
      }}
      onMouseLeave={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) onMouseLeave?.();
      }}
      style={{
        position: top !== undefined || left !== undefined || right !== undefined ? 'absolute' : 'relative',
        top,
        left,
        right,
        width,
        height,
        cursor: disabled ? 'not-allowed' : (onClick ? 'pointer' : 'default'),
        opacity: disabled ? 0.45 : 1,
        filter: disabled ? 'grayscale(0.6) brightness(0.95)' : undefined,
        zIndex,
        transition: 'top 0.3s ease-in-out',
      } as React.CSSProperties}>
      {children}
    </div>
  );
}

// Фон кнопки
function ButtonBackground({ width, height, isPressed, palette, borderRadius = 10, disabled = false }: { width: number; height: number; isPressed: boolean; palette: 'red' | 'green' | 'blue' | 'darkblue'; borderRadius?: number; disabled?: boolean }): ReactElement {
  const config = palette === 'green'
    ? {
        bg: `linear-gradient(180deg, ${colors.green_grad} 0%, ${colors.green_grad_dark} 100%)`,
        shadowPressed: `inset 0 1px 0 ${colors.green_shadow}, inset 0 0px 0 ${colors.green_glare}`,
        shadowNormal: `inset 0 -3px 0 ${colors.green_shadow}, inset 0 -4px 0 ${colors.green_glare}`,
        radial: colors.green_grad_bright,
      }
    : palette === 'blue'
      ? {
          bg: `linear-gradient(180deg, ${colors.blue_bright_container} 0%, ${colors.blue_light_bright_container} 100%)`,
          shadowPressed: `inset 0 1px 0 ${colors.blue_shadow}, inset 0 0px 0 ${colors.blue_elem_shadow_bright}`,
          shadowNormal: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
          radial: colors.blue_elem_shadow_bright,
        }
      : palette === 'darkblue'
        ? {
            bg: '#0549C2', // основной цвет
            shadowPressed: `inset 0 1px 0 rgba(255, 255, 255, 0.2), inset 0 0px 0 #043690`, // светлая внутренняя тень (20%) + темная внутренняя тень
            shadowNormal: `inset 0 -3px 0 #043690, inset 0 -4px 0 rgba(255, 255, 255, 0.2)`, // темная внутренняя тень + светлая внутренняя тень (20%)
            radial: 'rgba(255, 255, 255, 0.1)', // цвет верхней радиальной тени (белый, 10%)
          }
        : {
            bg: `linear-gradient(180deg, ${colors.red_glare} 0%, ${colors.red} 100%)`,
            shadowPressed: `inset 0 1px 0 ${colors.red_shadow}, inset 0 0px 0 ${colors.red_bright_glare}`,
            shadowNormal: `inset 0 -3px 0 ${colors.red_shadow}, inset 0 -4px 0 ${colors.red_bright_glare}`,
            radial: colors.red_glare,
          } as const;
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
      background: config.bg,
      borderRadius,
      border: `1px solid ${colors.black}`,
      boxShadow: disabled ? 'inset 0 -2px 0 rgba(0,0,0,0.35)' : (isPressed ? config.shadowPressed : config.shadowNormal),
      transition: 'box-shadow 0.15s ease-in-out',
      overflow: 'hidden', // Для обрезки внутренней тени
    }}>
      {/* Внутренняя тень полукругом - касается верхнего края, эллипс с радиусом 85% */}
      <div style={{
        position: 'absolute',
        top: isPressed ? '0%' : '-10%', // опустили на 10%
        left: '0px',
        width: '100%',
        height: 'calc(70% - 2px)', // Ниже на 2px
        borderRadius: '0 0 0 0', // Убираем скругление, так как не касается краев
        background: `radial-gradient(ellipse at center top, ${config.radial.startsWith('rgba') ? config.radial : config.radial + '80'} 0%, ${config.radial.startsWith('rgba') ? config.radial : config.radial + '80'} 85%, transparent 86%)`,
        pointerEvents: 'none',
        transition: 'top 0.15s ease-in-out'
      }} />
    </div>
  );
}

// Текст кнопки
function ButtonTextComponent({ text, isPressed, fontSize }: { text: string; isPressed: boolean; fontSize?: number }): ReactElement {
  const strokeTransform = isPressed ? 'translate(-50%, calc(-50% + 4px))' : 'translate(-50%, -50%)';
  const fillTransform = isPressed ? 'translate(-50%, calc(-50% + 4px))' : 'translate(-50%, -50%)';
  return (
    <>
      {/* Контур (stroke) — двигается медленнее */}
      <div style={{
        ...ButtonText(),
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: strokeTransform,
        transition: 'transform 0.35s ease-in-out',
        zIndex: 10,
        textAlign: 'center',
        width: '100%',
        color: 'transparent',
        fontSize: fontSize,
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заполнение (fill) — двигается быстрее и без тени/контура */}
      <div style={{
        ...ButtonText(),
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: fillTransform,
        transition: 'transform 0.15s ease-in-out',
        zIndex: 11,
        textAlign: 'center',
        width: '100%',
        // Убираем контур и тени, оставляем только заливку
        WebkitTextStroke: '0 transparent',
        textStroke: '0 transparent',
        textShadow: 'none',
        color: '#ffffff',
        fontSize: fontSize,
      } as React.CSSProperties}>
        {text}
      </div>
    </>
  );
}

export default function Button({ 
  text,
  children,
  top,
  left,
  right,
  width = 326,
  height = 48,
  onClick,
  palette = 'red',
  iconSrc,
  iconAlt = 'Button Icon',
  iconWidth = 24,
  iconHeight = 24,
  iconOffsetTop = 0,
  iconAnimationDirection = 'down',
  childrenPressDirection = 'down',
  ensureAnimationMs = 350,
  zIndex,
  fontSize,
  borderRadius = 10,
  disabled = false
}: ButtonProps): ReactElement {
  const [isPressed, setIsPressed] = React.useState(false);
  const pressStartRef = React.useRef<number | null>(null);

  const handleMouseDown = () => {
    if (disabled) return;
    pressStartRef.current = Date.now();
    setIsPressed(true);
  };

  const finishRelease = () => setIsPressed(false);

  const scheduleRelease = () => {
    const start = pressStartRef.current ?? Date.now();
    const elapsed = Date.now() - start;
    const delay = Math.max(0, ensureAnimationMs - elapsed);
    window.setTimeout(finishRelease, delay);
  };

  const handleMouseUp = () => scheduleRelease();
  const handleMouseLeave = () => scheduleRelease();

  const handleClick = () => {
    if (disabled || !onClick) return;
    onClick();
  };
  
  const displayText = children || text || "";
  
  return (
    <ButtonContainer 
      top={top} 
      left={left}
      right={right}
      width={width} 
      height={height} 
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      zIndex={zIndex}
      disabled={disabled}
    >
      <ButtonBackground width={width} height={height} isPressed={isPressed} palette={palette} borderRadius={borderRadius} disabled={disabled} />
      {iconSrc && (() => {
        const getTransform = () => {
          const baseTransform = iconSrc.includes('coin.png') ? 'scaleX(-1)' : '';
          
          if (iconAnimationDirection === 'left') {
            const translateX = isPressed ? 'calc(-50% - 4px)' : '-50%';
            return baseTransform ? `translateX(${translateX}) ${baseTransform}` : `translateX(${translateX})`;
          } else {
            return baseTransform ? `translateX(-50%) ${baseTransform}` : 'translateX(-50%)';
          }
        };
        
        return (
          <img 
            src={iconSrc}
            alt={iconAlt}
            style={{
              display: 'block',
              position: 'absolute',
              top: iconAnimationDirection === 'down' ? `${(isPressed ? 10 : 6) + iconOffsetTop}px` : `${6 + iconOffsetTop}px`,
              left: '50%',
              transform: getTransform(),
              width: iconWidth,
              height: iconHeight,
              zIndex: 2,
              transition: iconAnimationDirection === 'down' ? 'top 0.15s ease-in-out' : 'transform 0.15s ease-in-out',
            }}
          />
        );
      })()}
      {!iconSrc && <ButtonTextComponent text={typeof displayText === 'string' ? displayText : ''} isPressed={isPressed} fontSize={fontSize} />}
      {!iconSrc && typeof displayText !== 'string' && (
        <div style={{
          position: 'absolute',
          top: childrenPressDirection === 'down' ? (isPressed ? 10 : 6) : 6,
          left: childrenPressDirection === 'left' ? (isPressed ? -8 : 0) : 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: childrenPressDirection === 'left' ? 'left 0.15s ease-in-out' : 'top 0.15s ease-in-out',
          zIndex: 11,
          color: '#ffffff',
        }}>
          {displayText}
        </div>
      )}
      
    </ButtonContainer>
  );
}
