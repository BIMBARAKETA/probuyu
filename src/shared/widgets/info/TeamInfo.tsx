import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { BoldTitle, SmallCursiveSubTitle } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import gerbIcon from '../../../assets/tile-info/gerb_with_flag.png';
import penIcon from '../../../assets/tile-info/pen.svg';

interface TeamInfoProps {
  teamName: string;
  ownerName: string;
  top?: number;
  width?: number;
  height?: number;
  gerbImageUrl?: string | null;
  showGerbPenIcon?: boolean;
  onGerbPenClick?: () => void;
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
function TeamGerb({ gerbImageUrl, showPenIcon = false, onPenClick }: { gerbImageUrl?: string | null; showPenIcon?: boolean; onPenClick?: () => void }): ReactElement {
  return (
    <div
      style={{
        position: 'absolute',
        top: 3,
        left: 19,
        width: 70,
        height: 84,
        transform: 'scale(1.1)',
        zIndex: 3,
      }}
    >
      {gerbImageUrl && (
        <img
          src={gerbImageUrl}
          alt="Faction avatar"
          style={{
            position: 'absolute',
            top: 13,
            left: 15,
            width: 40,
            height: 40,
            objectFit: 'cover',
            zIndex: 1,
          }}
        />
      )}
      {!gerbImageUrl && (
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 14,
            width: 42,
            height: 42,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Bowlby One SC, cursive, sans-serif',
            fontSize: 24,
            lineHeight: '24px',
            color: colors.white,
            WebkitTextStroke: `1.5px ${colors.black}`,
            textStroke: `1.5px ${colors.black}`,
            zIndex: 1,
            pointerEvents: 'none',
          } as React.CSSProperties}
        >
          ?
        </div>
      )}
      <img
        src={gerbIcon}
        alt="Gerb"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 2,
        }}
      />
      {showPenIcon && (
        <img
          src={penIcon}
          alt="Edit"
          onClick={onPenClick}
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            width: 16,
            height: 16,
            zIndex: 5,
            cursor: onPenClick ? 'pointer' : 'default',
          }}
        />
      )}
    </div>
  );
}

// Тексты команды (с поддержкой переноса текста как в модалке коалиций)
function TeamTexts({ teamName, ownerName }: { teamName: string; ownerName: string }): ReactElement {
  const nameFontSize = 20;
  const ownerFontSize = 16;
  const gap = 6;
  
  return (
    <div style={{
      position: 'absolute',
      top: 54,
      left: 105,
      width: 213,
      background: 'transparent',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: gap,
      transform: 'translateY(-50%)',
      zIndex: 4
    }}>
      {/* Название команды - двухслойное */}
      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{
          ...BoldTitle(),
          fontSize: nameFontSize,
          marginBottom: 0,
          width: '100%',
          paddingLeft: 1,
          wordWrap: 'break-word',
          overflowWrap: 'break-word',
          lineHeight: `${nameFontSize}px`,
          color: 'transparent',
          WebkitTextStroke: `2.5px ${colors.black}`,
          textStroke: `2.5px ${colors.black}`,
          letterSpacing: '0.5px',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        } as React.CSSProperties}>
          {teamName}
        </div>
        <div style={{
          ...BoldTitle(),
          fontSize: nameFontSize,
          marginBottom: 0,
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          paddingLeft: 1,
          wordWrap: 'break-word',
          overflowWrap: 'break-word',
          lineHeight: `${nameFontSize}px`,
          WebkitTextStroke: '0 transparent',
          textStroke: '0 transparent',
          textShadow: 'none',
          color: colors.white,
          letterSpacing: '0.5px',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        } as React.CSSProperties}>
          {teamName}
        </div>
      </div>
      
      {/* Имя владельца - двухслойное */}
      <div style={{ position: 'relative', width: '100%' }}>
        <div style={{
          ...SmallCursiveSubTitle(),
          fontSize: ownerFontSize,
          WebkitTextStroke: `2.5px ${colors.blue_font}`,
          textStroke: `2.5px ${colors.blue_font}`,
          transform: 'translateY(-2px)',
          width: '100%',
          paddingLeft: 1,
          wordWrap: 'break-word',
          overflowWrap: 'break-word',
          lineHeight: `${ownerFontSize}px`,
          color: 'transparent',
          letterSpacing: '0.5px',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        } as React.CSSProperties}>
          {ownerName}
        </div>
        <div style={{
          ...SmallCursiveSubTitle(),
          fontSize: ownerFontSize,
          WebkitTextStroke: '0 transparent',
          textStroke: '0 transparent',
          textShadow: 'none',
          transform: 'translateY(-2px)',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          paddingLeft: 1,
          wordWrap: 'break-word',
          overflowWrap: 'break-word',
          lineHeight: `${ownerFontSize}px`,
          color: colors.white,
          letterSpacing: '0.5px',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        } as React.CSSProperties}>
          {ownerName}
        </div>
      </div>
    </div>
  );
}

export default function TeamInfo({ teamName, ownerName, top = 68, width = 326, height = 152, gerbImageUrl = null, showGerbPenIcon = false, onGerbPenClick, children }: TeamInfoProps): ReactElement {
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
        <TeamGerb gerbImageUrl={gerbImageUrl} showPenIcon={showGerbPenIcon} onPenClick={onGerbPenClick} />
        <TeamTexts teamName={teamName} ownerName={ownerName} />
        {children}
      </TeamInnerContainer>
    </div>
  );
}

