import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { BoldTitle } from '../../../core/text_styles';
import { modalPopStyle } from './ModalTransitionWrapper';
import { colors } from '../../../core/app_colors';
import Button from '../active_elements/Button';

interface ModalContainerProps {
  children: ReactNode;
  onClose: () => void;
  width?: number;
  height?: number;
  maxHeight?: number;
  adaptiveHeight?: boolean; // Если true, высота будет адаптивной с учетом отступов
  topOffset?: number; // Отступ сверху (по умолчанию 122px для топбара + 4px)
  bottomOffset?: number; // Отступ снизу (по умолчанию 114px для футера + 4px)
  heightTransitionDuration?: number;
  animateAppear?: boolean;
  appearDurationMs?: number;
  title?: string;
  showCloseButton?: boolean;
  closeButtonLeft?: number; // Кастомная позиция кнопки X слева
  closeButtonRight?: number; // Кастомная позиция кнопки X справа
  closeButtonPalette?: 'red' | 'green' | 'blue' | 'darkblue'; // Палитра кнопки закрытия
  closeButtonText?: string; // Текст кнопки закрытия
  closeButtonIcon?: string; // Иконка кнопки закрытия
  closeButtonIconWidth?: number; // Ширина иконки
  closeButtonIconHeight?: number; // Высота иконки
  closeButtonIconOffsetTop?: number; // Смещение иконки по вертикали
  closeButtonIconAnimationDirection?: 'down' | 'left'; // Направление анимации иконки
  titleFontSize?: number | string;
  titleLineHeight?: number | string;
}

export default function ModalContainer({ 
  children, 
  onClose,
  width = 358,
  height = 302,
  maxHeight,
  adaptiveHeight = false,
  topOffset = 126, // 122px топбар + 4px отступ
  bottomOffset = 118, // 114px футер + 4px отступ
  heightTransitionDuration = 0,
  animateAppear = false,
  appearDurationMs = 350,
  title,
  showCloseButton = true,
  closeButtonLeft,
  closeButtonRight,
  closeButtonPalette = 'red',
  closeButtonText = 'X',
  closeButtonIcon,
  closeButtonIconWidth = 23,
  closeButtonIconHeight = 27,
  closeButtonIconOffsetTop = 0,
  closeButtonIconAnimationDirection = 'down',
  titleFontSize,
  titleLineHeight
}: ModalContainerProps): ReactElement {
  // Вычисляем адаптивную высоту если включено
  const [adaptedHeight, setAdaptedHeight] = React.useState(height);

  React.useEffect(() => {
    if (!adaptiveHeight) return;

    const updateHeight = () => {
      const availableHeight = window.innerHeight - topOffset - bottomOffset;
      const finalMaxHeight = maxHeight || height;
      const newHeight = Math.min(availableHeight, finalMaxHeight);
      setAdaptedHeight(Math.max(newHeight, 200)); // Минимум 200px
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [adaptiveHeight, height, maxHeight, topOffset, bottomOffset]);

  const finalHeight = adaptiveHeight ? adaptedHeight : height;
  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        background: colors.blackTransparent, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: 'calc(12px + var(--safe-area-top)) calc(12px + var(--safe-area-right)) calc(12px + var(--safe-area-bottom)) calc(12px + var(--safe-area-left))', 
        zIndex: 100 
      }} 
      onClick={onClose}
    >
      <div 
        style={{ 
          background: colors.blue_dark_container, 
          color: colors.white, 
          borderRadius: 20, 
          width, 
          height: finalHeight, 
          padding: 16, 
          border: `2px solid ${colors.black}`, 
          position: 'relative',
          boxSizing: 'border-box',
          transition: heightTransitionDuration > 0 ? `height ${heightTransitionDuration}s ease-in-out` : 'none',
          ...(animateAppear ? modalPopStyle(appearDurationMs) : {})
        }} 
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <>
            {/* Контур (stroke) */}
            <h3 style={{
              ...BoldTitle(),
              margin: 0,
              transform: 'translate(-1px, 2px)',
              position: 'absolute',
              top: 16,
              left: 16,
              maxWidth: width - 72, // width - left(16) - right(14) - buttonWidth(36) - minGap(6)
              color: 'transparent',
              WebkitTextStroke: `2.5px ${colors.black}`,
              textStroke: `2.5px ${colors.black}`,
              zIndex: 1,
              willChange: 'transform',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
              whiteSpace: 'normal',
              ...(titleFontSize !== undefined && { fontSize: titleFontSize }),
              ...(titleLineHeight !== undefined && { lineHeight: titleLineHeight })
            } as React.CSSProperties}>{title}</h3>
            {/* Заливка (fill) */}
            <h3 style={{
              ...BoldTitle(),
              margin: 0,
              transform: 'translate(-1px, 2px)',
              position: 'absolute',
              top: 16,
              left: 16,
              maxWidth: width - 72, // width - left(16) - right(14) - buttonWidth(36) - minGap(6)
              WebkitTextStroke: '0 transparent',
              textStroke: '0 transparent',
              textShadow: 'none',
              color: colors.white,
              zIndex: 2,
              willChange: 'transform',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
              whiteSpace: 'normal',
              ...(titleFontSize !== undefined && { fontSize: titleFontSize }),
              ...(titleLineHeight !== undefined && { lineHeight: titleLineHeight })
            } as React.CSSProperties}>{title}</h3>
          </>
        )}

        {/* Кнопка закрытия */}
        {showCloseButton && (
          <Button
            text={closeButtonIcon ? undefined : closeButtonText}
            iconSrc={closeButtonIcon}
            iconAlt="close"
            iconWidth={closeButtonIconWidth}
            iconHeight={closeButtonIconHeight}
            iconOffsetTop={closeButtonIconOffsetTop}
            iconAnimationDirection={closeButtonIconAnimationDirection}
            top={14}
            {...(closeButtonLeft !== undefined ? { left: closeButtonLeft } : { right: closeButtonRight !== undefined ? closeButtonRight : 14 })}
            width={36}
            height={36}
            onClick={onClose}
            zIndex={10}
            palette={closeButtonPalette}
          />
        )}
        
        {children}
      </div>
    </div>
  );
}

// Встроенный заголовок модалки
export function ModalHeader({ title }: { title: string }): ReactElement {
  return (
    <h3 style={{
      margin: 0,
      transform: 'translate(-1px, 2px)'
    } as React.CSSProperties}>
      {title}
    </h3>
  );
}
