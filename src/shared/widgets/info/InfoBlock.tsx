import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallText } from '../../../core/text_styles';

interface InfoBlockProps {
	top?: number;
	left?: number;
	right?: number;
	bottom?: number;
	width?: number;
	height?: number;
	zIndex?: number;
	leftLabel?: string;
	leftValue?: string; // если передан, отображается вместо current/max
	rightLabel?: string;
	rightValue?: string;
	current?: number;
	max?: number;
	borderRadius?: number; // Радиус скругления углов (по умолчанию 11)
	shadowColor?: string; // Цвет внутренней тени (по умолчанию blue_shadow)
	outlineColor?: string; // Цвет контура внутренней тени (по умолчанию blue_outline)
}

// Левый прямоугольник - фон и тени
function LeftRectangle({ width, height, zIndex, borderRadius, shadowColor, outlineColor }: { width: number; height: number; zIndex: number; borderRadius: number; shadowColor: string; outlineColor: string }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width,
      height,
      background: colors.blue_container,
      borderRadius: `0 0 0 ${borderRadius}px`,
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${shadowColor}, inset 0 -7px 0 ${outlineColor}`,
      zIndex: zIndex - 2,
    }} />
  );
}

// Правый прямоугольник - фон и тени
function RightRectangle({ width, height, zIndex, borderRadius, shadowColor, outlineColor }: { width: number; height: number; zIndex: number; borderRadius: number; shadowColor: string; outlineColor: string }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      right: 2, // Сдвиг на 2px влево
      width,
      height,
      background: colors.blue_container,
      borderRadius: `0 0 ${borderRadius}px 0`,
      border: 'none',
      boxShadow: `inset 0 -6px 0 ${shadowColor}, inset 0 -7px 0 ${outlineColor}`,
      zIndex: zIndex - 2,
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
      borderRadius: '0 0 0 11px',
      border: 'none',
      borderTop: `1px solid ${colors.blue_outline}`,
      borderRight: `1px solid ${colors.blue_outline}`,
      zIndex: zIndex,
    }} />
  );
}

// Правый прямоугольник - контур
function RightRectangleOutline({ width, height, zIndex }: { width: number; height: number; zIndex: number }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      right: 2, // Сдвиг на 2px влево
      width,
      height,
      background: 'transparent',
      borderRadius: '0 0 11px 0',
      border: 'none',
      borderTop: `1px solid ${colors.blue_outline}`,
      borderLeft: `1px solid ${colors.blue_outline}`,
      zIndex: zIndex,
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

// Значение - двухслойное
function HpValue({ value }: { value: string }): ReactElement {
  return (
    <div style={{ position: 'relative' }}>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        transform: 'translateY(-6px)',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 1
      } as React.CSSProperties}>
        {value}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        transform: 'translateY(-6px)',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 2
      } as React.CSSProperties}>
        {value}
      </div>
      {/* Невидимый текст для сохранения размера */}
      <div style={{
        ...MediumValueTextFill(),
        transform: 'translateY(-6px)',
        visibility: 'hidden'
      } as React.CSSProperties}>
        {value}
      </div>
    </div>
  );
}

export default function InfoBlock({
	top = 172,
	left = 23,
	right = 23,
	bottom,
	width = 162.5,
	height = 58,
	zIndex = 45,
	leftLabel = "HP",
	leftValue,
	rightLabel = "damage",
	rightValue = "20",
	current = 100,
	max = 100,
	borderRadius = 11,
	shadowColor = colors.blue_shadow,
	outlineColor = colors.blue_outline
}: InfoBlockProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      ...(bottom !== undefined ? { bottom } : { top }),
      left,
      right,
      width: width * 2 + 1,
      height,
    }}>
      <LeftRectangle width={width} height={height} zIndex={zIndex} borderRadius={borderRadius} shadowColor={shadowColor} outlineColor={outlineColor} />
      <RightRectangle width={width} height={height} zIndex={zIndex} borderRadius={borderRadius} shadowColor={shadowColor} outlineColor={outlineColor} />
      <LeftRectangleOutline width={width} height={height} zIndex={zIndex} />
      <RightRectangleOutline width={width} height={height} zIndex={zIndex} />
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
        <HpValue value={leftValue ?? `${current}/${max}`} />
      </div>
      <div style={{
        position: 'absolute',
        top: 0,
        right: 2,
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

