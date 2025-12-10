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
  heightTransitionDuration?: number;
  animateAppear?: boolean;
  appearDurationMs?: number;
  title?: string;
  showCloseButton?: boolean;
  titleFontSize?: number | string;
  titleLineHeight?: number | string;
}

export default function ModalContainer({ 
  children, 
  onClose,
  width = 358,
  height = 302,
  heightTransitionDuration = 0,
  animateAppear = false,
  appearDurationMs = 350,
  title,
  showCloseButton = true,
  titleFontSize,
  titleLineHeight
}: ModalContainerProps): ReactElement {
  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        background: colors.blackTransparent, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: 12, 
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
          height, 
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
              color: 'transparent',
              WebkitTextStroke: `2.5px ${colors.black}`,
              textStroke: `2.5px ${colors.black}`,
              zIndex: 1,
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
              WebkitTextStroke: '0 transparent',
              textStroke: '0 transparent',
              textShadow: 'none',
              color: colors.white,
              zIndex: 2,
              ...(titleFontSize !== undefined && { fontSize: titleFontSize }),
              ...(titleLineHeight !== undefined && { lineHeight: titleLineHeight })
            } as React.CSSProperties}>{title}</h3>
          </>
        )}

        {/* Кнопка закрытия */}
        {showCloseButton && (
          <Button
            text="X"
            top={14}
            right={14}
            width={36}
            height={36}
            onClick={onClose}
            zIndex={10}
            palette="red"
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
