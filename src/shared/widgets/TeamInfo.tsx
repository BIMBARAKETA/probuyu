import type { ReactElement } from 'react';
import React from 'react';
import { BoldTitle, SmallCursiveSubTitle } from '../../core/text_styles';
import { colors } from '../../core/app_colors';
import gerbIcon from '../../assets/tile-info/gerb.svg';

interface TeamInfoProps {
  teamName: string;
  ownerName: string;
  top?: number;
}

export default function TeamInfo({ teamName, ownerName, top = 68 }: TeamInfoProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left: 14,
      right: 0,
      bottom: 0,
      display: 'flex',
      justifyContent: 'center',
      width: 324,
      height: 152,
      background: colors.blue7,
      borderRadius: 12,
      border: `1px solid ${colors.black}`
    }}>
      {/* Герб внутри фона окна */}
      <img 
        src={gerbIcon} 
        alt="Gerb" 
        style={{
          position: 'absolute',
          top: 3,
          left: 19,
          width: 70,
          height: 84,
          transform: 'scale(1.1)'
        }}
      />
      
      {/* Прозрачный контейнер для текстов */}
      <div style={{
        position: 'absolute',
        top: 22,
        left: 105,
        width: 204,
        height: 50,
        background: 'transparent'
      }}>
        <div style={{
          ...BoldTitle(),
          marginBottom: 0
        } as React.CSSProperties}>
          {teamName}
        </div>
        <div style={{
          ...SmallCursiveSubTitle(),
          WebkitTextStroke: `1px ${colors.blue8}`,
          transform: 'translateY(-2px)'
        } as React.CSSProperties}>
          {ownerName}
        </div>
      </div>
    </div>
  );
}

