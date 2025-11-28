import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { BoldTitle, SmallCursiveSubTitle } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';

interface TeamInfoProps {
  teamName: string;
  ownerName: string;
  top?: number;
  width?: number;
  height?: number;
  children?: ReactNode;
}

// Внутренний контейнер (фон + relative для позиционирования детей)
function TeamInnerContainer({ width, height, children }: { width: number; height: number; children?: ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width,
      height,
      background: colors.blue_bright_container,
      borderRadius: 12,
      border: `1px solid ${colors.black}`,
      overflow: 'hidden',
      zIndex: 2
    }}>
      {children}
    </div>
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
        transform: 'scale(1.1)',
        zIndex: 3
      }}
    />
  );
}

// Тексты команды (как на остальных экранах: фиксированный базовый размер шрифта)
function TeamTexts({ teamName, ownerName }: { teamName: string; ownerName: string }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 22,
      left: 105,
      width: 213, // чтобы справа оставалось 8px до края контейнера (326 - 105 - 213 = 8)
      height: 50,
      background: 'transparent',
      zIndex: 4
    }}>
      {/* Название команды - двухслойное, всегда в одну строку */}
      <>
        {/* Контур (stroke) */}
        <div style={{
          ...BoldTitle(),
          marginBottom: 0,
          position: 'absolute',
          top: 0,
          left: 0,
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          overflow: 'hidden',
          color: 'transparent',
          WebkitTextStroke: `2.5px ${colors.black}`,
          textStroke: `2.5px ${colors.black}`,
          letterSpacing: '0.5px',
          zIndex: 1
        } as React.CSSProperties}>
          {teamName}
        </div>
        {/* Заливка (fill) */}
        <div style={{
          ...BoldTitle(),
          marginBottom: 0,
          position: 'absolute',
          top: 0,
          left: 0,
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          overflow: 'hidden',
          WebkitTextStroke: '0 transparent',
          textStroke: '0 transparent',
          textShadow: 'none',
          color: colors.white,
          letterSpacing: '0.5px',
          zIndex: 2
        } as React.CSSProperties}>
          {teamName}
        </div>
      </>
      
      {/* Имя владельца - двухслойное, всегда в одну строку */}
      <>
        {/* Контур (stroke) */}
        <div style={{
          ...SmallCursiveSubTitle(),
          WebkitTextStroke: `2.5px ${colors.blue_font}`,
          textStroke: `2.5px ${colors.blue_font}`,
          transform: 'translateY(-2px)',
          position: 'absolute',
          top: 28,
          left: 0,
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          overflow: 'hidden',
          color: 'transparent',
          letterSpacing: '0.5px',
          zIndex: 1
        } as React.CSSProperties}>
          {ownerName}
        </div>
        {/* Заливка (fill) */}
        <div style={{
          ...SmallCursiveSubTitle(),
          WebkitTextStroke: '0 transparent',
          textStroke: '0 transparent',
          textShadow: 'none',
          transform: 'translateY(-2px)',
          position: 'absolute',
          top: 28,
          left: 0,
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          overflow: 'hidden',
          color: colors.white,
          letterSpacing: '0.5px',
          zIndex: 2
        } as React.CSSProperties}>
          {ownerName}
        </div>
      </>
    </div>
  );
}

export default function TeamInfo({ teamName, ownerName, top = 68, width = 326, height = 152, children }: TeamInfoProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 2,
    }}>
      <TeamInnerContainer width={width} height={height}>
        <TeamGerb />
        <TeamTexts teamName={teamName} ownerName={ownerName} />
        {children}
      </TeamInnerContainer>
    </div>
  );
}

