import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText } from '../../core/text_styles';
import { colors } from '../../core/app_colors';
import closeIcon from '../../assets/tile-info/X.svg';

interface NotifyBannerProps {
  text: string;
  palette?: 'green' | 'red';
  isVisible: boolean;
  durations?: { dropMs?: number; settleMs?: number; hideMs?: number };
  offsetPx?: number;
  zIndex?: number;
}

function getPalette(palette: 'green' | 'red') {
  if (palette === 'green') {
    return {
      background: `linear-gradient(180deg, ${colors.green_grad_bright} 0%, ${colors.green_grad_dark} 100%)`,
      shadow: `inset 0 -6px 0 ${colors.green_shadow}, inset 0 -7px 0 ${colors.green_glare}`,
    };
  }
  return {
    background: colors.red,
    shadow: `inset 0 -6px 0 ${colors.red_shadow}, inset 0 -7px 0 ${colors.red_bright_glare}`,
  };
}

export default function NotifyBanner({
  text,
  palette = 'green',
  isVisible,
  durations = { dropMs: 500, settleMs: 300, hideMs: 200 },
  offsetPx = 35,
  zIndex = 50,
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

  const baseTop = 'calc(50vh - 229px - 58px - 42px)';

  const styleByPhase = () => {
    switch (phase) {
      case 'hidden':
        return { top: `calc(${baseTop} - 150px)`, transition: `top ${durations.hideMs ?? 200}ms ease-in, opacity 200ms ease-in`, opacity: 0 };
      case 'drop':
        return { top: `calc(${baseTop} + ${offsetPx}px)`, transition: `top ${durations.dropMs ?? 500}ms ease-in`, opacity: 1 };
      case 'normal':
      default:
        return { top: baseTop, transition: `top ${durations.settleMs ?? 300}ms ease-out`, opacity: 1 };
    }
  };

  const paletteVals = getPalette(palette);

  return (
    <div style={{
      position: 'fixed',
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
      <img src={closeIcon} alt="Close" style={{ position: 'absolute', top: 12, right: 12, width: 32, height: 32, zIndex: 10 }} />
      <div style={{
        ...ButtonText(),
        position: 'absolute',
        top: '50%',
        left: 12,
        transform: 'translateY(-50%)',
        zIndex: 10,
      } as React.CSSProperties}>
        {text}
      </div>
    </div>
  );
}


