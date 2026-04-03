import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { getStableLayoutHeightPx } from '../../../utils/stableLayoutViewport';
import { BoldTitle } from '../../../core/text_styles';
import { modalPopStyle } from './ModalTransitionWrapper';
import { colors } from '../../../core/app_colors';
import Button from '../active_elements/Button';
import menuBackground from '../../../assets/main_menu/menu_background.png';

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
  closeButtonIcon?: string; // Иконка кнопки закрытия (PNG path)
  closeButtonIconComponent?: ReactNode; // Кастомная JSX-иконка (приоритет над closeButtonIcon)
  closeButtonChildrenPressDirection?: 'down' | 'left'; // Направление анимации нажатия для JSX-иконки
  closeButtonIconWidth?: number; // Ширина иконки
  closeButtonIconHeight?: number; // Высота иконки
  closeButtonIconOffsetTop?: number; // Смещение иконки по вертикали
  closeButtonIconAnimationDirection?: 'down' | 'left'; // Направление анимации иконки
  titleFontSize?: number | string;
  titleLineHeight?: number | string;
  zIndex?: number; // Кастомный z-index для overlay (по умолчанию 100)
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
  closeButtonIconComponent,
  closeButtonChildrenPressDirection = 'down',
  closeButtonIconWidth = 23,
  closeButtonIconHeight = 27,
  closeButtonIconOffsetTop = 0,
  closeButtonIconAnimationDirection = 'down',
  titleFontSize,
  titleLineHeight,
  zIndex = 100
}: ModalContainerProps): ReactElement {
  // Расчет динамических отступов с учетом реальных размеров топбара и футера
  const TOPBAR_BASE_HEIGHT = 122; // Базовая высота топбара без safe-area
  const FOOTER_BASE_HEIGHT = 60; // Высота панели футера
  const FOOTER_PADDING_TOP = 0; // Не учитываем прозрачный paddingTop футера
  const FOOTER_BOTTOM_OFFSET = 34; // Отступ футера от низа экрана
  const MIN_MARGIN_TOP = 12; // Минимальный отступ от топбара до модалки
  const MIN_MARGIN_BOTTOM = 12; // Минимальный отступ от модалки до футера
  
  const [calculatedMaxHeight, setCalculatedMaxHeight] = React.useState<number | undefined>(undefined);
  const [safeAreaTop, setSafeAreaTop] = React.useState(0);
  const [safeAreaBottom, setSafeAreaBottom] = React.useState(0);
  const [actualTopBarHeight, setActualTopBarHeight] = React.useState(TOPBAR_BASE_HEIGHT);
  const [actualFooterHeight, setActualFooterHeight] = React.useState(FOOTER_BASE_HEIGHT + FOOTER_PADDING_TOP + FOOTER_BOTTOM_OFFSET);

  React.useEffect(() => {
    const updateHeight = () => {
      // Получаем значения safe-area из CSS переменных
      const safeAreaTopValue = typeof window !== 'undefined' 
        ? parseInt(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-top') || '0') 
        : 0;
      
      const safeAreaBottomValue = typeof window !== 'undefined' 
        ? parseInt(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-bottom') || '0') 
        : 0;
      
      setSafeAreaTop(safeAreaTopValue);
      setSafeAreaBottom(safeAreaBottomValue);
      
      // Рассчитываем реальную высоту топбара и футера с учетом safe-area
      const topBarHeight = TOPBAR_BASE_HEIGHT + safeAreaTopValue;
      const footerHeight = FOOTER_BASE_HEIGHT + FOOTER_PADDING_TOP + FOOTER_BOTTOM_OFFSET + safeAreaBottomValue;
      
      setActualTopBarHeight(topBarHeight);
      setActualFooterHeight(footerHeight);
      
      // Стабильная высота приложения — не visualViewport (клавиатура не сжимает layout)
      const viewportHeight = getStableLayoutHeightPx();
      const availableHeight = viewportHeight - (topBarHeight + MIN_MARGIN_TOP + footerHeight + MIN_MARGIN_BOTTOM);
      
      // maxHeight — жесткий верхний предел для модалки, даже если экран позволяет больше
      const targetHeight = maxHeight !== undefined ? Math.min(height, maxHeight) : height;
      if (availableHeight < targetHeight) {
        setCalculatedMaxHeight(availableHeight);
      } else {
        setCalculatedMaxHeight(undefined); // Используем дефолтную высоту
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeight);
    }
    return () => {
      window.removeEventListener('resize', updateHeight);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeight);
      }
    };
  }, [height, maxHeight]);

  const preferredHeight = maxHeight !== undefined ? Math.min(height, maxHeight) : height;
  const finalHeight = calculatedMaxHeight !== undefined ? Math.min(calculatedMaxHeight, preferredHeight) : preferredHeight;
  
  return (
    <div 
      style={{ 
        position: 'fixed', 
        top: 0,
        left: 0,
        right: 0,
        height: 'calc(100 * var(--vh, 1vh))',
        background: colors.blackTransparent, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        zIndex: zIndex,
        overflow: 'hidden',
      }} 
      onClick={onClose}
    >
      <div 
        style={{ 
          backgroundColor: colors.blue_dark_container,
          backgroundImage: `url(${menuBackground})`,
          backgroundRepeat: 'repeat',
          backgroundSize: 'contain',
          color: colors.white, 
          borderRadius: 20, 
          width, 
          height: finalHeight, 
          maxHeight: calculatedMaxHeight,
          padding: 16, 
          border: `2px solid ${colors.black}`, 
          position: 'relative',
          boxSizing: 'border-box',
          margin: `${actualTopBarHeight + MIN_MARGIN_TOP}px 0 ${actualFooterHeight + MIN_MARGIN_BOTTOM}px 0`,
          overflow: 'hidden',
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
            text={closeButtonIcon || closeButtonIconComponent ? undefined : closeButtonText}
            iconSrc={closeButtonIconComponent ? undefined : closeButtonIcon}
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
            childrenPressDirection={closeButtonChildrenPressDirection}
          >
            {closeButtonIconComponent ?? undefined}
          </Button>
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
