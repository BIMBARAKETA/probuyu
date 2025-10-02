import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { BoldTitle, SmallText } from '../../core/text_styles';

interface HpInfoBlockProps {
	top?: number;
	left?: number;
	right?: number;
	width?: number;
	height?: number;
	zIndex?: number;
	leftLabel?: string;
	rightLabel?: string;
	rightValue?: string;
	current?: number;
	max?: number;
}

// Левый прямоугольник - фон и тени
function LeftRectangle({ width, height, zIndex }: { width: number; height: number; zIndex: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
      background: colors.blue_container,
      borderRadius: '0 0 0 10px',
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
      zIndex: zIndex - 2, // Самая нижняя часть
    }} />
  );
}

// Правый прямоугольник - фон и тени
function RightRectangle({ width, height, zIndex }: { width: number; height: number; zIndex: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      right: 0, // На исходной позиции
      width,
      height,
      background: colors.blue_container,
      borderRadius: '0 0 10px 0',
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
      zIndex: zIndex - 2, // Самая нижняя часть
    }} />
  );
}

// Левый прямоугольник - контур
function LeftRectangleOutline({ width, height, zIndex }: { width: number; height: number; zIndex: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
      background: 'transparent',
      borderRadius: '0 0 0 10px',
      border: 'none',
      borderTop: `1px solid ${colors.blue_outline}`,
      borderRight: `1px solid ${colors.blue_outline}`,
      zIndex: zIndex, // Выше фона
    }} />
  );
}

// Правый прямоугольник - контур
function RightRectangleOutline({ width, height, zIndex }: { width: number; height: number; zIndex: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      right: 0, // На исходной позиции
      width,
      height,
      background: 'transparent',
      borderRadius: '0 0 10px 0',
      border: 'none',
      borderTop: `1px solid ${colors.blue_outline}`,
      borderLeft: `1px solid ${colors.blue_outline}`,
      zIndex: zIndex, // Выше фона
    }} />
  );
}

// Лейбл (подпись)
function HpLabel({ label }: { label: string }): ReactElement {
  return (
    <div style={{
      ...SmallText(),
      WebkitTextStroke: `1px ${colors.blue_font}`,
      transform: 'translateY(-2px)',
      marginBottom: -6
    } as React.CSSProperties}>
      {label}
    </div>
  );
}

// Значение
function HpValue({ value }: { value: string }): ReactElement {
  return (
    <div style={{
      ...BoldTitle(),
      fontSize: 20,
      letterSpacing: '-1px',
      transform: 'translateY(-6px)'
    } as React.CSSProperties}>
      {value}
    </div>
  );
}

export default function HpInfoBlock({
	top = 172,
	left = 23,
	right = 23,
	width = 162.5,
	height = 58,
	zIndex = 45,
	leftLabel = "HP",
	rightLabel = "damage",
	rightValue = "20",
	current = 100,
	max = 100
}: HpInfoBlockProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      right,
      width: width * 2 + 1, // Два прямоугольника + промежуток
      height,
    }}>
      <LeftRectangle width={width} height={height} zIndex={zIndex} />
      <RightRectangle width={width} height={height} zIndex={zIndex} />
      <LeftRectangleOutline width={width} height={height} zIndex={zIndex} />
      <RightRectangleOutline width={width} height={height} zIndex={zIndex} />
      
			{/* Левый текст */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width,
				height,
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				zIndex: zIndex + 1,
			}}>
				<HpLabel label={leftLabel} />
				<HpValue value={`${current}/${max}`} />
			</div>
      
      {/* Правый текст */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: zIndex + 1,
      }}>
        <HpLabel label={rightLabel} />
        <HpValue value={rightValue} />
      </div>
    </div>
  );
}
