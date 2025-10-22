import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';

interface NotificationProps {
  top?: number;
  left?: number;
  width?: number;
  height?: number;
  text: string;
  palette?: 'red' | 'green' | 'blue';
}

// Фоновый контейнер для Notification
function NotificationContainer({ top, left, width, height, children }: { top: number; left: number; width: number; height: number; children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width,
      height,
    }}>
      {children}
    </div>
  );
}

// Акцентный прямоугольник
function NotificationAccent({ width, height, palette, children }: { width: number; height: number; palette: 'red' | 'green' | 'blue'; children?: React.ReactNode }): ReactElement {
  const getColors = () => {
    switch (palette) {
      case 'red':
        return {
          background: colors.red,
          shadow1: colors.red2,
          shadow2: colors.red_glare
        };
      case 'green':
        return {
          background: colors.green,
          shadow1: colors.green_grad_dark,
          shadow2: colors.green_glare
        };
      case 'blue':
        return {
          background: colors.blue_grad_medium,
          shadow1: colors.blue_shadow,
          shadow2: colors.blue_elem_shadow_bright
        };
    }
  };

  const paletteColors = getColors();

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
      background: paletteColors.background,
      borderRadius: '12px 12px 8px 8px',
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${paletteColors.shadow1}, inset 0 6px 0 ${paletteColors.shadow2}`,
      zIndex: 1,
    }}>
      {children}
    </div>
  );
}

// Текст уведомления - двухслойный
function NotificationText({ text }: { text: string }): ReactElement {
  return (
    <>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        position: 'absolute',
        top: '50%',
        left: 16,
        right: 16,
        textAlign: 'center',
        transform: 'translateY(-50%)',
        fontSize: 14,
        lineHeight: '20px',
        zIndex: -1,
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        position: 'absolute',
        top: '50%',
        left: 16,
        right: 16,
        textAlign: 'center',
        transform: 'translateY(-50%)',
        fontSize: 14,
        lineHeight: '20px',
        zIndex: 0,
      } as React.CSSProperties}>
        {text}
      </div>
    </>
  );
}

export default function Notification({ 
  top = 100, 
  left = 16,
  width = 358,
  height = 84,
  text,
  palette = 'red'
}: NotificationProps): ReactElement {
  return (
    <NotificationContainer top={top} left={left} width={width} height={height}>
      <NotificationAccent width={width} height={height} palette={palette}>
        <NotificationText text={text} />
      </NotificationAccent>
    </NotificationContainer>
  );
}


