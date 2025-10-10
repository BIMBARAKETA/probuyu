import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import RedButton from './RedButton';

interface NotifyBannerProps {
  text: string;
  palette?: 'green' | 'red';
  isVisible: boolean;
  durations?: { dropMs?: number; settleMs?: number; hideMs?: number };
  offsetPx?: number; // Насколько ниже базовой позиции опускается на фазе drop
  zIndex?: number;
  onClose?: () => void;
}

function getPalette(palette: 'green' | 'red') {
  if (palette === 'green') {
    return {
      background: `linear-gradient(180deg, ${colors.green_grad_bright} 0%, ${colors.green_grad_dark} 100%)`,
      shadow: `inset 0 -6px 0 ${colors.green_shadow}, inset 0 -7px 0 ${colors.green_glare}`,
      textColor: colors.white,
    } as const;
  }
  return {
    background: colors.red,
    shadow: `inset 0 -6px 0 ${colors.red_shadow}, inset 0 -7px 0 ${colors.red_bright_glare}`,
    textColor: colors.white,
  } as const;
}

export default function NotifyBanner({
  text,
  palette = 'green',
  isVisible,
  durations = { dropMs: 500, settleMs: 300, hideMs: 200 },
  offsetPx = 35,
  zIndex = 50,
  onClose,
}: NotifyBannerProps): ReactElement {
  const [phase, setPhase] = React.useState<'hidden' | 'drop' | 'normal'>('hidden');

  React.useEffect(() => {
    if (isVisible) {
      setPhase('drop');
      setTimeout(() => setPhase('normal'), durations.dropMs ?? 500);
    } else {
      setPhase('hidden');
    }
  }, [isVisible, durations.dropMs]);

  // Гарантируем зазор 42px от верха родителя до НИЗА баннера: top = -(высота баннера + 42)
  const BANNER_HEIGHT = 58;
  const CLEARANCE = 42;
  const baseTopPx = -(BANNER_HEIGHT + CLEARANCE); // сейчас -100px

  const styleByPhase = () => {
    switch (phase) {
      case 'hidden':
        return { top: `${baseTopPx - 150}px`, transition: `top ${durations.hideMs ?? 200}ms ease-in, opacity 200ms ease-in`, opacity: 0 };
      case 'drop':
        return { top: `${baseTopPx + offsetPx}px`, transition: `top ${durations.dropMs ?? 500}ms ease-in`, opacity: 1 };
      case 'normal':
      default:
        return { top: `${baseTopPx}px`, transition: `top ${durations.settleMs ?? 300}ms ease-out`, opacity: 1 };
    }
  };

  const paletteVals = getPalette(palette);

  return (
    <div style={{
      position: 'absolute',
      left: '50%',
      transform: 'translateX(-50%)',
      width: 358,
      height: 58,
      zIndex,
      ...styleByPhase(),
    }}>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 358,
        height: 58,
        background: paletteVals.background,
        borderRadius: 20,
        border: `1px solid ${colors.black}`,
        boxShadow: paletteVals.shadow,
      }} />
      {/* Кнопка закрытия */}
      {onClose && (
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}>
          <RedButton 
            text="X" 
            width={32} 
            height={32} 
            palette="red"
            onClick={onClose}
          />
        </div>
      )}
      {/* Опаздывающий контур текста */}
      {(() => {
        // Определяем смещения для fill/stroke по фазам
        const offsets = ((): { fill: number; stroke: number } => {
          switch (phase) {
            case 'hidden':
              return { fill: -8, stroke: -8 };
            case 'drop':
              return { fill: 2, stroke: 6 };
            case 'normal':
            default:
              return { fill: 0, stroke: 0 };
          }
        })();

        const baseMs = phase === 'drop' ? (durations.dropMs ?? 500) : (durations.settleMs ?? 300);
        const fillMs = baseMs;
        const strokeMs = baseMs + 400; // контур двигается на 0.4с медленнее

        return (
          <>
            {/* Stroke слой */}
            <div style={{
              ...ButtonText(),
              position: 'absolute',
              top: '50%',
              left: 12,
              transform: `translateY(calc(-50% + ${offsets.stroke}px))`,
              transition: `transform ${strokeMs}ms ease-in-out`,
              zIndex: 10,
              color: 'transparent',
            } as React.CSSProperties}>
              {text}
            </div>
            {/* Fill слой */}
            <div style={{
              ...ButtonText(),
              position: 'absolute',
              top: '50%',
              left: 12,
              transform: `translateY(calc(-50% + ${offsets.fill}px))`,
              transition: `transform ${fillMs}ms ease-in-out`,
              zIndex: 11,
              WebkitTextStroke: '0 transparent',
              textStroke: '0 transparent',
              textShadow: 'none',
              color: paletteVals.textColor,
            } as React.CSSProperties}>
              {text}
            </div>
          </>
        );
      })()}
    </div>
  );
}


