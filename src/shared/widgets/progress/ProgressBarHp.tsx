import type { ReactElement } from 'react';
import React from 'react';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../core/text_styles';
import { colors } from '../../../core/app_colors';
import { useTranslation } from '../../../localization';

interface ProgressBarHpProps {
  currentHp?: number;  // Текущее HP (75) - также используется для расчета прогресса
  maxHp?: number;      // Максимальное HP (100)
  totalDamage?: number; // Общий урон, полученный от атак
  top?: number;
  left?: number;
  valueFontSize?: number | string; // Кастомный размер шрифта для текста HP
}

// Фоновый контейнер для HP
function HpBackground(): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: 326,
      height: 74,
      background: colors.blue_container,
      borderRadius: 11,
      border: `1px solid ${colors.black}`,
      boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}`,
    }} />
  );
}

//  HP - двухслойный
function HpText({ currentHp, maxHp, totalDamage, fontSize }: { currentHp: number; maxHp: number; totalDamage?: number; fontSize?: number | string }): ReactElement {
  const { language } = useTranslation();
  const isRussian = language === 'ru';
  const effectiveFontSize = isRussian ? 'calc(var(--font-size-medium) + 2px)' : fontSize;

  const text = totalDamage !== undefined && totalDamage > 0 
    ? `HP ${maxHp}-${totalDamage}/${maxHp}` 
    : `HP: ${currentHp}/${maxHp}`;
  return (
    <>
      {/* Контур (stroke) */}
      <div style={{
        ...MediumValueTextStroke(),
        ...(effectiveFontSize !== undefined ? { fontSize: effectiveFontSize } : {}),
        ...(fontSize !== undefined ? { fontSize } : {}),
        transform: 'translateY(-6px)',
        position: 'absolute',
        top: 16,
        left: 12,
        zIndex: 1
      } as React.CSSProperties}>
        {text}
      </div>
      {/* Заливка (fill) */}
      <div style={{
        ...MediumValueTextFill(),
        ...(effectiveFontSize !== undefined ? { fontSize: effectiveFontSize } : {}),
        ...(fontSize !== undefined ? { fontSize } : {}),
        transform: 'translateY(-6px)',
        position: 'absolute',
        top: 16,
        left: 12,
        zIndex: 2
      } as React.CSSProperties}>
        {text}
      </div>
    </>
  );
}

// Прогресс-бар
function HpProgressBar({ currentHp, maxHp }: { currentHp: number; maxHp: number }): ReactElement {
  // Автоматический расчет прогресса из currentHp и maxHp
  const progress = maxHp > 0 ? Math.round((currentHp / maxHp) * 100) : 0;

  return (
    <div style={{
      position: 'absolute',
      bottom: 20,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 302,
      height: 12,
        background: colors.blue_panel,
      borderRadius: 6,
      overflow: 'hidden'
    }}>
      {/* Заполнение прогресс-бара */}
      {progress > 0 && (
        <div style={{
          width: `${progress}%`,
          height: '100%',
          background: colors.green,
          borderRadius: 6,
          transition: 'width 0.3s ease',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Внутренняя тень - резкие границы, закрывает нижнюю половину, чуть уже прогресс-бара */}
          <div style={{
            position: 'absolute',
            top: '50%', // Начинается с середины
            left: 2, // Отступ слева
            width: 'calc(100% - 4px)', // Уже на 4px (по 2px с каждой стороны)
            height: '50%', // Нижняя половина
            background: colors.green_bright_shadow,
            borderRadius: '4px 4px 0 0', // Скругление только сверху, острые края снизу
          }} />
        </div>
      )}
    </div>
  );
}

export default function ProgressBarHp({ 
  currentHp = 75,
  maxHp = 100,
  totalDamage,
  top = 200, 
  left = 14,
  valueFontSize,
}: ProgressBarHpProps): ReactElement {
  return (
    <div style={{
      position: 'absolute',
      top,
      left,
      width: 326,
      height: 74,
    }}>
      <HpBackground />
      <HpText currentHp={currentHp} maxHp={maxHp} totalDamage={totalDamage} fontSize={valueFontSize} />
      <HpProgressBar currentHp={currentHp} maxHp={maxHp} />
    </div>
  );
}
