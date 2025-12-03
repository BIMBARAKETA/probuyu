import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../core/text_styles';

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
	valueFontSize?: number | string; // Кастомный размер значения (для локализации)
	labelFontSize?: number | string; // Кастомный размер шрифта для лейблов (HP / damage и т.п.)
}

// Лейбл (подпись) - двухслойный
function HpLabel({ label, fontSize }: { label: string; fontSize?: number | string }): ReactElement {
  return (
    <div style={{ position: 'relative', display: 'inline-block', marginBottom: -6 }}>
      {/* Контур (stroke) */}
      <div style={{
        ...SmallTextStroke(fontSize !== undefined ? { fontSize } : {}),
        transform: 'translateY(-2px)',
        position: 'absolute',
        top: 0,
        left: 0,
      } as React.CSSProperties}>
        {label}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...SmallTextFill(fontSize !== undefined ? { fontSize } : {}),
        transform: 'translateY(-2px)',
        position: 'absolute',
        top: 0,
        left: 0,
      } as React.CSSProperties}>
        {label}
      </div>
      {/* Невидимый текст для сохранения размера */}
      <div style={{
        ...SmallTextFill(fontSize !== undefined ? { fontSize } : {}),
        transform: 'translateY(-2px)',
      } as React.CSSProperties}>
        {label}
      </div>
    </div>
  );
}

// Значение - двухслойное
function HpValue({ value, fontSize }: { value: string; fontSize?: number | string }): ReactElement {
  return (
    <div style={{ position: 'relative' }}>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        ...(fontSize !== undefined ? { fontSize } : {}),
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
        ...(fontSize !== undefined ? { fontSize } : {}),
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
        ...(fontSize !== undefined ? { fontSize } : {}),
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
	left = 22,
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
	valueFontSize,
	labelFontSize,
}: InfoBlockProps): ReactElement {
  const totalWidth = width * 2 + 1;
  
  return (
    <div style={{
      position: 'absolute',
      ...(bottom !== undefined ? { bottom } : { top }),
      left,
      right,
      width: totalWidth,
      height,
    }}>
      {/* Единый прямоугольник */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: totalWidth,
        height,
        background: colors.blue_container,
        borderRadius: `0 0 ${borderRadius}px ${borderRadius}px`,
        boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
        border: `1px solid ${colors.blue_outline}`,
        borderBottom: 'none',
        zIndex: zIndex - 2,
      }} />
      
      {/* Вертикальная линия по центру */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 1,
        height,
        background: colors.blue_outline,
        zIndex: zIndex,
      }} />
      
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
        <HpLabel label={leftLabel} fontSize={labelFontSize} />
        <HpValue value={leftValue ?? `${current}/${max}`} fontSize={valueFontSize} />
      </div>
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
        <HpLabel label={rightLabel} fontSize={labelFontSize} />
        <HpValue value={rightValue} fontSize={valueFontSize} />
      </div>
    </div>
  );
}

