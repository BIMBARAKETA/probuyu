import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { BoldTitle, SmallCursiveSubTitle } from '../../../core/text_styles';

interface TopDonatersProps {
  rank: number;
  amount: number | string;
  imageSrc?: string;
  name: string;
  owner?: string;
  top?: number;
  left?: number;
}

export default function TopDonaters({
  rank,
  amount,
  imageSrc,
  name,
  owner,
  top = 0,
  left = 0,
}: TopDonatersProps): ReactElement {
  return (
    <div style={{ position: 'absolute', top, left, width: 326, height: 56, display: 'flex', alignItems: 'center', gap: 10, background: colors.blue_bright_container, border: `1px solid ${colors.black}`, borderRadius: 10, padding: '8px 10px' }}>
      <div style={{ ...BoldTitle(), width: 24, textAlign: 'center' } as React.CSSProperties}>{rank}</div>
      {imageSrc && (
        <img src={imageSrc} alt={name} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', border: `1px solid ${colors.black}` }} />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ ...BoldTitle() } as React.CSSProperties}>{name}</div>
        {owner && (
          <div style={{ ...SmallCursiveSubTitle(), WebkitTextStroke: `1px ${colors.blue_font}`, transform: 'translateY(-2px)' } as React.CSSProperties}>{owner}</div>
        )}
      </div>
      <div style={{ ...BoldTitle(), whiteSpace: 'nowrap' } as React.CSSProperties}>{amount}</div>
    </div>
  );
}


