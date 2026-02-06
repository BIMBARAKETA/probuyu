import type { ReactElement } from 'react';
import React from 'react';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import coinIcon from '../../../assets/common/coin.png';
import { useTranslation } from '../../../localization';

interface GoalProgressProps {
  current?: number;  // Текущее значение цели
  max?: number;      // Максимальное значение цели
  top?: number;
  left?: number;
  fontSize?: number | string; // Кастомный размер шрифта подписи Goal
}

export default function GoalProgress({ 
  current = 100,
  max = 1000,
  top = 200, 
  left = 14,
  fontSize,
}: GoalProgressProps): ReactElement {
  const { t } = useTranslation();
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 58,
      background: colors.blue_container,
      borderRadius: 11,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
    }}>
      <div style={{
        position: 'absolute',
        top: 14,
        left: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 0
      }}>
        <div style={{ position: 'relative' }}>
          {/* Контур (stroke) */}
          <div style={{
            ...MediumValueTextStroke(),
            ...(fontSize !== undefined ? { fontSize } : {}),
            whiteSpace: 'nowrap',
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 1
          } as React.CSSProperties}>
            {t('map/gold_contribution/goal_label')} {current}/{max}
          </div>
          {/* Заливка (fill) */}
          <div style={{
            ...MediumValueTextFill(),
            ...(fontSize !== undefined ? { fontSize } : {}),
            whiteSpace: 'nowrap',
            position: 'absolute',
            top: 0,
            left: 0,
            zIndex: 2
          } as React.CSSProperties}>
            {t('map/gold_contribution/goal_label')} {current}/{max}
          </div>
          {/* Невидимый текст для сохранения размера */}
          <div style={{
            ...MediumValueTextFill(),
            ...(fontSize !== undefined ? { fontSize } : {}),
            whiteSpace: 'nowrap',
            visibility: 'hidden'
          } as React.CSSProperties}>
            {t('map/gold_contribution/goal_label')} {current}/{max}
          </div>
        </div>
        <div style={{
          width: 20,
          height: 20,
          backgroundImage: `url(${coinIcon})`,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          transform: 'translateY(0px) translateX(6px) scaleX(-1)',
        }} />
      </div>
    </div>
  );
}


