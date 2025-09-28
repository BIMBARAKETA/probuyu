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

// Фоновый контейнер для TeamInfo
function TeamBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 324,
      height: 152,
      background: colors.blue_bright_container,
      borderRadius: 12,
      border: `1px solid ${colors.black}`
    }} />
  );
}

// Герб команды
function TeamGerb(): ReactElement {
  return (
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
  );
}

// Тексты команды
function TeamTexts({ teamName, ownerName }: { teamName: string; ownerName: string }): ReactElement {
  return (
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
        WebkitTextStroke: `1px ${colors.blue_font}`,
        transform: 'translateY(-2px)'
      } as React.CSSProperties}>
        {ownerName}
      </div>
    </div>
  );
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
    }}>
      <TeamBackground />
      <TeamGerb />
      <TeamTexts teamName={teamName} ownerName={ownerName} />
    </div>
  );
}

