import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { ButtonText } from '../../../core/text_styles';
import Button from '../../../shared/widgets/active_elements/Button';

interface QnaButtonProps {
  text: string;
  descriptionText: string;
  width?: number;
  height?: number;
  onClick?: () => void;
  isRussian?: boolean;
  variant?: 'without_video' | 'with_video';
  onVideoClick?: () => void;
  videoButtonText?: string;
}

export default function QnaButton({ 
  text, 
  descriptionText,
  width = 358, 
  height = 52, 
  onClick, 
  isRussian = false,
  variant = 'without_video',
  onVideoClick,
  videoButtonText = 'Show video'
}: QnaButtonProps): ReactElement {
  const [isPressed, setIsPressed] = React.useState(false);
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [isTextVisible, setIsTextVisible] = React.useState(false);
  const [containerHeight, setContainerHeight] = React.useState(46);
  const pressStartRef = React.useRef<number | null>(null);
  const textContainerRef = React.useRef<HTMLDivElement>(null);

  const handleMouseDown = () => {
    pressStartRef.current = Date.now();
    setIsPressed(true);
  };

  const finishRelease = () => setIsPressed(false);

  const scheduleRelease = () => {
    const start = pressStartRef.current ?? Date.now();
    const elapsed = Date.now() - start;
    const delay = Math.max(0, 350 - elapsed);
    window.setTimeout(finishRelease, delay);
  };

  const handleMouseUp = () => scheduleRelease();
  const handleMouseLeave = () => scheduleRelease();

  const handleClick = () => {
    setIsExpanded(!isExpanded);
    if (onClick) {
      onClick();
    }
  };

  // Управление видимостью текста с задержкой при сворачивании
  React.useEffect(() => {
    if (isExpanded) {
      setIsTextVisible(true);
    } else {
      const timer = setTimeout(() => {
        setIsTextVisible(false);
      }, 300); // Задержка = длительность анимации высоты
      return () => clearTimeout(timer);
    }
  }, [isExpanded]);

  // Измеряем высоту контейнера с текстом после его рендеринга
  React.useEffect(() => {
    if (isTextVisible && textContainerRef.current) {
      const height = textContainerRef.current.scrollHeight;
      setContainerHeight(height);
    }
  }, [isTextVisible]);

  // Дополнительный отступ для варианта with_video (2px до кнопки + 48px кнопка + 8px после = 58px)
  const bottomPadding = variant === 'with_video' ? 58 : 4;

  // Высота кнопки = 44 (отступ сверху до контейнера) + высота контейнера + отступ снизу
  const currentHeight = isExpanded ? 44 + containerHeight + bottomPadding : height;

  return (
    <div 
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'relative',
        width,
        height: currentHeight,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'height 0.3s ease-in-out',
        overflow: 'hidden',
      } as React.CSSProperties}>
      {/* Фон кнопки */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width,
        height: currentHeight,
        background: `linear-gradient(180deg, ${colors.blue_bright_container} 0%, ${colors.blue_light_bright_container} 100%)`,
        borderRadius: 10,
        border: `1px solid ${colors.black}`,
        boxShadow: isPressed 
          ? `inset 0 1px 0 ${colors.blue_shadow}, inset 0 0px 0 ${colors.blue_elem_shadow_bright}` 
          : `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`,
        transition: 'box-shadow 0.15s ease-in-out, height 0.3s ease-in-out',
        overflow: 'hidden',
      }}>
        {/* Внутренняя тень полукругом */}
        <div style={{
          position: 'absolute',
          top: isPressed ? '0%' : '-10%',
          left: '0px',
          width: '100%',
          height: 'calc(70% - 2px)',
          borderRadius: '0 0 0 0',
          background: `radial-gradient(ellipse at center top, ${colors.blue_elem_shadow_bright}80 0%, ${colors.blue_elem_shadow_bright}80 85%, transparent 86%)`,
          pointerEvents: 'none',
          transition: 'top 0.15s ease-in-out'
        }} />
      </div>

      {/* Контур текста */}
      <div style={{
        ...ButtonText(),
        fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : 'calc(var(--font-size-button) + 4px)',
        position: 'absolute',
        top: 18,
        left: 16,
        transform: isPressed ? 'translateY(4px)' : 'translateY(0)',
        transition: 'transform 0.35s ease-in-out',
        zIndex: 10,
        textAlign: 'left',
        color: 'transparent',
        display: 'flex',
        alignItems: 'center',
      } as React.CSSProperties}>
        <span>{text}</span>
        <span style={{ fontSize: isRussian ? 'calc(var(--font-size-button) + 8px)' : 'calc(var(--font-size-button) + 2px)', marginLeft: '2px', transform: 'translateY(-1px)' }}>?</span>
      </div>

      {/* Заполнение текста */}
      <div style={{
        ...ButtonText(),
        fontSize: isRussian ? 'calc(var(--font-size-button) + 2px)' : 'calc(var(--font-size-button) + 4px)',
        position: 'absolute',
        top: 18,
        left: 16,
        transform: isPressed ? 'translateY(4px)' : 'translateY(0)',
        transition: 'transform 0.15s ease-in-out',
        zIndex: 11,
        textAlign: 'left',
        WebkitTextStroke: '0 transparent',
        textShadow: 'none',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
      } as React.CSSProperties}>
        <span>{text}</span>
        <span style={{ fontSize: isRussian ? 'calc(var(--font-size-button) + 8px)' : 'calc(var(--font-size-button) + 2px)', marginLeft: '2px', transform: 'translateY(-1px)' }}>?</span>
      </div>

      {/* Контейнер для текста (появляется при раскрытии) */}
      {isTextVisible && (
        <div 
          ref={textContainerRef}
          style={{
            position: 'absolute',
            top: 44,
            left: 0,
            width: 358,
            borderRadius: 8,
            opacity: isExpanded ? 1 : 0,
            transition: isExpanded 
              ? 'opacity 0.3s ease-in-out' 
              : 'opacity 0.1s ease-in-out 0.3s',
            zIndex: 9,
            padding: '8px 12px',
            boxSizing: 'border-box',
          }}
        >
          {/* Контур текста (stroke) */}
          <div style={{
            position: 'absolute',
            top: 8,
            left: 12,
            width: 'calc(100% - 24px)',
            fontFamily: '"Bowlby One SC", cursive, sans-serif',
            fontWeight: 400,
            WebkitTextStroke: `1.5px ${colors.black}`,
            fontSize: '15px',
            lineHeight: '1.4',
            letterSpacing: '1px',
            wordWrap: 'break-word',
            whiteSpace: 'normal',
            color: 'transparent',
            zIndex: 1,
          }}>
            {descriptionText}
          </div>
          
          {/* Заливка текста (fill) */}
          <div style={{
            position: 'absolute',
            top: 8,
            left: 12,
            width: 'calc(100% - 24px)',
            fontFamily: '"Bowlby One SC", cursive, sans-serif',
            fontWeight: 400,
            WebkitTextStroke: '0 transparent',
            textShadow: 'none',
            fontSize: '15px',
            lineHeight: '1.4',
            letterSpacing: '1px',
            wordWrap: 'break-word',
            whiteSpace: 'normal',
            color: colors.white,
            zIndex: 2,
          }}>
            {descriptionText}
          </div>
        </div>
      )}

      {/* Кнопка "Показать видео" для варианта with_video */}
      {isExpanded && variant === 'with_video' && (
        <div 
          onClick={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onMouseUp={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: 44 + containerHeight + 2,
            left: 6,
            opacity: isExpanded ? 1 : 0,
            transition: isExpanded 
              ? 'opacity 0.3s ease-in-out' 
              : 'opacity 0.1s ease-in-out 0.3s',
            zIndex: 9,
          }}>
          <Button
            text={videoButtonText}
            width={346}
            height={48}
            palette="green"
            onClick={onVideoClick || (() => console.log('Video button clicked'))}
          />
        </div>
      )}

      {/* Треугольник - черный контур (больший) */}
      <svg
        width="15"
        height="21"
        viewBox="0 0 15 21"
        style={{
          position: 'absolute',
          top: isExpanded ? 26 : 'calc(50%)',
          right: 15,
          transform: isExpanded ? 'translateY(-50%) rotate(270deg)' : 'translateY(-50%) rotate(90deg)',
          transition: 'transform 0.4s ease-in-out, top 0.3s ease-in-out',
          zIndex: 11
        }}
      >
        <polygon
          points="2,2 13,10.5 2,19"
          fill={colors.black}
          stroke={colors.black}
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>

      {/* Треугольник - белая заливка (меньший) */}
      <svg
        width="11"
        height="17"
        viewBox="0 0 11 17"
        style={{
          position: 'absolute',
          top: isExpanded ? 26 : 'calc(50%)',
          right: 17,
          transform: isExpanded ? 'translateY(-50%) rotate(270deg)' : 'translateY(-50%) rotate(90deg)',
          transition: 'transform 0.3s ease-in-out, top 0.3s ease-in-out',
          zIndex: 12
        }}
      >
        <polygon
          points="2,2 10,8.5 2,15"
          fill="#ffffff"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}


