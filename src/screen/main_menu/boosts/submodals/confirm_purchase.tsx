import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../../core/app_colors';
import { DonationThinText, MediumValueTextFill, MediumValueTextStroke, ButtonText } from '../../../../core/text_styles';
import Button from '../../../../shared/widgets/active_elements/Button';
import starIcon from '../../../../assets/main_menu/star.svg?url';

interface ConfirmPurchaseProps {
  title: string;
  description?: string;
  cost: number;
  iconSrc?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmPurchase({ title, description, cost, iconSrc, onCancel, onConfirm }: ConfirmPurchaseProps): ReactElement {
  const textMeasureRef = React.useRef<HTMLSpanElement | null>(null);
  const [buyTextWidth, setBuyTextWidth] = React.useState<number>(0);

  React.useEffect(() => {
    if (textMeasureRef.current) {
      setBuyTextWidth(textMeasureRef.current.offsetWidth || 0);
    }
  }, [cost]);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 70 }}>
      {/* Dim background */}
      <div 
        onClick={onCancel}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }}
      />

      {/* Centered card */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 358,
        height: 160,
      }}>
        {/* Card */}
        <div style={{
          position: 'absolute', inset: 0,
          background: '#0A2D6D',
          border: `1px solid ${colors.black}`,
          borderRadius: 12,
          boxShadow: `inset 0 -5px 0 0 ${colors.blue_grad_medium}, inset 0 -6px 0 0 ${colors.blue_elem_shadow_bright}`,
        }} />

        {/* Icon */}
        {iconSrc && (
          <img src={iconSrc} alt="boost" style={{ position: 'absolute', left: 16, top: 16, width: 28, height: 28, transform: iconSrc.includes('attack.png') ? 'scaleX(-1)' : iconSrc.includes('coin.png') ? 'scaleX(-1)' : 'none' }} />
        )}

        {/* Title */}
        <div style={{ position: 'absolute', top: 16, left: iconSrc ? 52 : 16, right: 16 }}>
          <div style={{ position: 'relative', height: 24 }}>
            <div style={{ ...MediumValueTextStroke(), fontSize: 20, position: 'absolute', top: 0, left: 0 } as React.CSSProperties}>{title}</div>
            <div style={{ ...MediumValueTextFill(), fontSize: 20, position: 'absolute', top: 0, left: 0 } as React.CSSProperties}>{title}</div>
          </div>
          {description && (
            <div style={{
              ...DonationThinText(),
              marginTop: 4,
              fontSize: 14,
              color: colors.blue_cyan_grad_bright,
              WebkitTextStroke: `0.5px ${colors.black}`,
            } as React.CSSProperties}>{description}</div>
          )}
        </div>

        {/* Buttons */}
        <div style={{ position: 'absolute', left: 16, right: 16, bottom: 14, display: 'flex', gap: 16 }}>
          <Button text="CANCEL" width={149} height={44} palette="blue" onClick={onCancel} />
          <div style={{ position: 'relative' }}>
            <Button text={`BUY ${cost}`} width={159} height={44} palette="green" onClick={onConfirm} />
            <span ref={textMeasureRef} style={{ ...ButtonText(), position: 'absolute', visibility: 'hidden', pointerEvents: 'none', top: -9999, left: -9999 } as React.CSSProperties}>
              {`BUY ${cost}`}
            </span>
            <img src={starIcon} alt="star" style={{ position: 'absolute', top: 10, left: `calc(50% + ${buyTextWidth / 2 + 6}px)`, width: 18, height: 18, pointerEvents: 'none', zIndex: 100 }} />
          </div>
        </div>
      </div>
    </div>
  );
}


