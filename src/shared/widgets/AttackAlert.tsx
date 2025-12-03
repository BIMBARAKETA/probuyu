import type { ReactElement } from 'react';
import React from 'react';
import { colors } from '../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill } from '../../core/text_styles';
import { useTranslation } from '../../localization';

interface AttackAlertProps {
  top?: number;
  left?: number;
}

// Фоновый контейнер для AttackAlert
function AlertContainer({ top, left, children }: { top: number; left: number; children: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 50, // Подгоняем под новую высоту акцентного прямоугольника
    }}>
      {children}
    </div>
  );
}

// Убрали фон с red_glare — остался один акцентный прямоугольник

// Второй прямоугольник (ярко-красный)
function AlertAccent({ children }: { children?: React.ReactNode }): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 326,
      height: 50,
      background: colors.red,
      borderRadius: '12px 12px 8px 8px', // Верхние углы стали на 2px острее
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.red2}, inset 0 6px 0 ${colors.red_glare}`,
      zIndex: 1,
    }}>
      {children}
    </div>
  );
}

// Текст "under attack" - двухслойный
function AlertText(): ReactElement {
  const { t } = useTranslation();
  const text = t('map/defence/under_attack_label');

  return (
    <>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        position: 'absolute',
        top: 'calc(50% - 5px)',
        left: 0,
        right: 0,
        textAlign: 'center',
        transform: 'translateY(-50%)',
        zIndex: -1,
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        position: 'absolute',
        top: 'calc(50% - 5px)',
        left: 0,
        right: 0,
        textAlign: 'center',
        transform: 'translateY(-50%)',
        zIndex: 0,
      } as React.CSSProperties}>
        {text}
      </div>
    </>
  );
}

export default function AttackAlert({ 
  top = 100, 
  left = 14 
}: AttackAlertProps): ReactElement {
  return (
    <AlertContainer top={top} left={left}>
      <AlertAccent>
        <AlertText />
      </AlertAccent>
    </AlertContainer>
  );
}
