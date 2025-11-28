import type { ReactElement, ReactNode } from 'react';
import React from 'react';
import { BoldTitle, SmallCursiveSubTitle } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import gerbIcon from '../../../assets/tile-info/gerb.svg';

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

// Тексты команды
function TeamTexts({ teamName, ownerName }: { teamName: string; ownerName: string }): ReactElement {
  // Авто-подбор размера шрифта так, чтобы текст влезал в одну строку контейнера,
  // начиная с дизайного размера из BoldTitle / SmallCursiveSubTitle
  const MAX_TEAM_FONT = 25;  // как в BoldTitle
  const MIN_TEAM_FONT = 12;
  const MAX_OWNER_FONT = 20; // как в SmallCursiveSubTitle
  const MIN_OWNER_FONT = 10;

  const [teamFontSize, setTeamFontSize] = React.useState<number>(MAX_TEAM_FONT);
  const [ownerFontSize, setOwnerFontSize] = React.useState<number>(MAX_OWNER_FONT);

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const teamFillRef = React.useRef<HTMLDivElement | null>(null);
  const ownerFillRef = React.useRef<HTMLDivElement | null>(null);

  // При смене текста сбрасываем шрифты к максимальному размеру
  React.useEffect(() => {
    setTeamFontSize(MAX_TEAM_FONT);
  }, [teamName]);

  React.useEffect(() => {
    setOwnerFontSize(MAX_OWNER_FONT);
  }, [ownerName]);

  // Плавно уменьшаем размер шрифта названия команды, пока текст не влезет в контейнер
  React.useEffect(() => {
    if (!containerRef.current || !teamFillRef.current) return;
    const containerWidth = containerRef.current.clientWidth;
    const textWidth = teamFillRef.current.scrollWidth;
    if (textWidth > containerWidth && teamFontSize > MIN_TEAM_FONT) {
      setTeamFontSize(prev => Math.max(MIN_TEAM_FONT, prev - 1));
    }
  }, [teamName, teamFontSize]);

  // То же самое для имени владельца
  React.useEffect(() => {
    if (!containerRef.current || !ownerFillRef.current) return;
    const containerWidth = containerRef.current.clientWidth;
    const textWidth = ownerFillRef.current.scrollWidth;
    if (textWidth > containerWidth && ownerFontSize > MIN_OWNER_FONT) {
      setOwnerFontSize(prev => Math.max(MIN_OWNER_FONT, prev - 1));
    }
  }, [ownerName, ownerFontSize]);

  return (
    <div
      ref={containerRef}
      style={{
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
          fontSize: teamFontSize,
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
        <div
          ref={teamFillRef}
          style={{
          ...BoldTitle(),
          marginBottom: 0,
          position: 'absolute',
          top: 0,
          left: 0,
          fontSize: teamFontSize,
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
          fontSize: ownerFontSize,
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
        <div
          ref={ownerFillRef}
          style={{
          ...SmallCursiveSubTitle(),
          WebkitTextStroke: '0 transparent',
          textStroke: '0 transparent',
          textShadow: 'none',
          transform: 'translateY(-2px)',
          position: 'absolute',
          top: 28,
          left: 0,
          fontSize: ownerFontSize,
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

