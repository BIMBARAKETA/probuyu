import type { ReactElement } from 'react';
import React from 'react';
import { ButtonText, BoldTitle, SmallCursiveSubTitle } from '../../core/text_styles';
import { colors } from '../../core/app_colors';
import coinIcon from '../../assets/top-bottom-bar-icons/coin.svg';

type Rank = 'gold' | 'silver' | 'bronze';

function getRankColors(rank: Rank) {
  switch (rank) {
    case 'silver':
      return { bright: colors.silver_bright_grad, dark: colors.silver_dark_grad, solid: colors.silver };
    case 'bronze':
      return { bright: colors.bronze_bright_grad, dark: colors.bronze_dark_grad, solid: colors.bronze };
    case 'gold':
    default:
      return { bright: colors.gold_bright_grad, dark: colors.gold_dark_grad, solid: colors.gold };
  }
}

interface TopDonatersProps {
  rank: Rank;
  amount: number;
  imageSrc: string;
  name: string;
  owner: string;
  top: number;
  left: number;
}

export default function TopDonaters({ rank, amount, imageSrc, name, owner, top, left }: TopDonatersProps): ReactElement {
  const c = getRankColors(rank);
  return (
    <div style={{ position: 'absolute', top, left, width: 310, height: 62, background: `linear-gradient(180deg, ${colors.blue_light_bright_container} 0%, ${colors.blue_container} 100%)`, borderRadius: 8, boxShadow: `inset 0 -3px 0 ${colors.blue_shadow}, inset 0 -4px 0 ${colors.blue_elem_shadow_bright}`, border: `1px solid ${colors.black}`, overflow: 'hidden' }}>
      {/* Рад. тень сверху 40% */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '40%', background: `radial-gradient(ellipse at center top, ${colors.blue_light_bright_container} 0%, ${colors.blue_light_bright_container} 85%, transparent 86%)`, pointerEvents: 'none' }} />
      {/* Тексты */}
      <div style={{ ...ButtonText(), position: 'absolute', top: 12, left: 100, textTransform: 'none', fontSize: 20 } as React.CSSProperties}>{name}</div>
      <div style={{ ...SmallCursiveSubTitle({}), position: 'absolute', top: 26, left: 100, fontSize: 18 } as React.CSSProperties}>{owner}</div>
      {/* Чип справа с монетой и суммой */}
      <div style={{ position: 'absolute', top: 8, right: 12, height: 40, background: colors.blue_shadow, boxShadow: `inset 0 4px 0 ${colors.blue_panel_shadow}`, borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, paddingLeft: 16, whiteSpace: 'nowrap' }}>
        <div style={{ position: 'absolute', top: '50%', left: -13, width: 26, height: 26, backgroundImage: `url(${coinIcon})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', transform: 'translateY(-50%)' }} />
        <div style={{ ...ButtonText(), fontSize: 13, WebkitTextStroke: `0.5px ${colors.black}`, textStroke: `0.5px ${colors.black}`, textTransform: 'none' } as React.CSSProperties}>{amount}</div>
      </div>
      {/* Ранговый квадрат */}
      <div style={{ position: 'absolute', top: 10, left: 10, width: 36, height: 36, background: `linear-gradient(180deg, ${c.bright} 0%, ${c.dark} 100%)`, border: `2px solid ${colors.blue_elem_shadow_bright}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 32, height: 32, background: c.solid, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ ...BoldTitle(), fontSize: 20, letterSpacing: '-1px', textAlign: 'center' } as React.CSSProperties}>
            {rank === 'gold' ? 1 : rank === 'silver' ? 2 : 3}
          </div>
        </div>
      </div>
      {/* Фотоквадрат */}
      <div style={{ position: 'absolute', top: 10, left: 54, width: 36, height: 36, border: `2px solid ${colors.blue_elem_shadow_bright}`, borderRadius: 10, backgroundImage: `url(${imageSrc})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }} />
    </div>
  );
}


