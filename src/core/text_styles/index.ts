// Текстовые стили для переиспользования в компонентах
import { addFontStyles } from '../fonts';
import { colors } from '../app_colors';

// Добавляем стили шрифтов при импорте
addFontStyles();

// Интерфейс только для параметров расположения
export interface TextStyleProps {
  position?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  transform?: string;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  zIndex?: number;
  display?: string;
  alignItems?: string;
  justifyContent?: string;
  textAlign?: string;
  width?: number | string;
  height?: number | string;
  [key: string]: any; // Для дополнительных CSS свойств расположения
}

// Базовые стили шрифта Bowlby One SC (только внешний вид)
const baseFontStyle = {
  fontFamily: 'Bowlby One SC, cursive, sans-serif',
  fontWeight: 400,
  WebkitTextStroke: `1px ${colors.black}`,
  textStroke: `1px ${colors.black}`,
  willChange: 'transform',
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
} as const;

// Стили для заголовков (только внешний вид)
export const BoldTitle = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-title)',
    lineHeight: '28px',
    letterSpacing: '-0.1px',
    color: colors.white,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для подзаголовков (только внешний вид)
export const SmallCursiveSubTitle = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-medium)',
    lineHeight: '30px',
    letterSpacing: '-1px',
    color: colors.blue_font_outline,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для контура (stroke layer) мелкого текста
export const SmallTextStroke = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-small)',
    lineHeight: '30px',
    letterSpacing: '0px',
    color: 'transparent',
    WebkitTextStroke: `1.5px ${colors.blue_font}`,
    textStroke: `1.5px ${colors.blue_font}`,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для заливки (fill layer) мелкого текста
export const SmallTextFill = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    fontFamily: 'Bowlby One SC, cursive, sans-serif',
    fontWeight: 400,
    fontSize: 'var(--font-size-small)',
    lineHeight: '30px',
    letterSpacing: '0px',
    color: colors.blue_font_outline,
    WebkitTextStroke: '0 transparent',
    textStroke: '0 transparent',
    textShadow: 'none',
    willChange: 'transform',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для мелкого текста (двухслойная структура для обратной совместимости)
// Используется в InfoBlock и других местах
export const SmallText = (props: TextStyleProps = {}) => {
  return SmallTextStroke(props); // Возвращаем stroke версию для обратной совместимости
};

// Стили для кнопок (только внешний вид)
export const ButtonText = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-button)',
    fontWeight: 200,
    lineHeight: '20px',
    letterSpacing: '-0.2px',
    color: colors.white,
    WebkitTextStroke: `2.5px ${colors.black}`,
    textStroke: `2.5px ${colors.black}`,
    textTransform: 'uppercase' as const,
    textShadow: `
      -1px -1px 0 ${colors.black},
      1px -1px 0 ${colors.black},
      -1px 1px 0 ${colors.black},
      1px 1px 0 ${colors.black},
      0 -1px 0 ${colors.black},
      0 1px 0 ${colors.black},
      -1px 0 0 ${colors.black},
      1px 0 0 ${colors.black}
    `,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для контура (stroke layer) тонкого текста донейшн
export const DonationThinTextStroke = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-button)',
    fontWeight: 200,
    lineHeight: '20px',
    letterSpacing: '-0.2px',
    color: 'transparent',
    textTransform: 'uppercase' as const,
    WebkitTextStroke: `0.5px ${colors.black}`,
    textStroke: `0.5px ${colors.black}`,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для заливки (fill layer) тонкого текста донейшн
export const DonationThinTextFill = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-button)',
    fontWeight: 200,
    lineHeight: '20px',
    letterSpacing: '-0.2px',
    color: colors.white,
    textTransform: 'uppercase' as const,
    WebkitTextStroke: '0 transparent',
    textStroke: '0 transparent',
    textShadow: `0px 1px 0px ${colors.black}`,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для тонкого текста донейшн (двухслойная структура для обратной совместимости)
// Используется для: уровни прогресса, upgrade time, income boost, auto-regen, имена доноров, тексты кнопки, list of top donors
export const DonationThinText = (props: TextStyleProps = {}) => {
  return DonationThinTextStroke(props); // Возвращаем stroke версию для обратной совместимости
};

// Стили для режимов (только внешний вид)
export const ModeText = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-mode)',
    color: colors.white,
    WebkitTextStroke: `0.5px ${colors.black}`,  // Уменьшенная толщина контура
    textStroke: `0.5px ${colors.black}`,        // Уменьшенная толщина контура
    letterSpacing: '-0.5px',         // Межбуквенное расстояние
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для HP баров (только внешний вид)
export const HPBarText = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-hp-bar)',
    fontWeight: 200,
    lineHeight: '16px',
    letterSpacing: '-0.1px',
    color: colors.white,
    WebkitTextStroke: `0.5px ${colors.black}`,  // Уменьшенная толщина контура
    textStroke: `0.5px ${colors.black}`,        // Уменьшенная толщина контура
    textTransform: 'uppercase' as const,
    textShadow: `
      -1px -1px 0 ${colors.black},
      1px -1px 0 ${colors.black},
      -1px 1px 0 ${colors.black},
      1px 1px 0 ${colors.black},
      0 -1px 0 ${colors.black},
      0 1px 0 ${colors.black},
      -1px 0 0 ${colors.black},
      1px 0 0 ${colors.black}
    `,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для среднего текста значений - двухслойная версия (только внешний вид)
// Используется в: InfoBlock, SecondaryInfoText, ProgressBarHp, GoalProgress, 
// TopStatText, TimeWithBg, AttackTime, AttackAlert
export const MediumValueText = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-medium)',
    lineHeight: '28px',
    letterSpacing: '-1px',
    color: colors.white,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для контура (stroke layer) среднего текста значений
export const MediumValueTextStroke = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    ...baseFontStyle,
    fontSize: 'var(--font-size-medium)',
    lineHeight: '28px',
    letterSpacing: '0px',
    color: 'transparent',
    WebkitTextStroke: `3px ${colors.black}`,
    textStroke: `3px ${colors.black}`,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для заливки (fill layer) среднего текста значений
export const MediumValueTextFill = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    fontFamily: 'Bowlby One SC, cursive, sans-serif',
    fontWeight: 400,
    fontSize: 'var(--font-size-medium)',
    lineHeight: '28px',
    letterSpacing: '0px',
    color: colors.white,
    WebkitTextStroke: '0 transparent',
    textStroke: '0 transparent',
    textShadow: 'none',
    willChange: 'transform',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для очень маленького текста значений - контур (stroke layer)
export const ExtremelyLowValueTextStroke = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    fontFamily: 'Bowlby One SC, cursive, sans-serif',
    fontWeight: 400,
    fontSize: 'var(--font-size-extremely-low)',
    lineHeight: '12px',
    letterSpacing: '0px',
    color: 'transparent',
    WebkitTextStroke: `2px ${colors.black}`,
    textStroke: `2px ${colors.black}`,
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};

// Стили для очень маленького текста значений - заливка (fill layer)
export const ExtremelyLowValueTextFill = (props: TextStyleProps = {}) => {
  const { position, ...restProps } = props;
  return {
    fontFamily: 'Bowlby One SC, cursive, sans-serif',
    fontWeight: 400,
    fontSize: 'var(--font-size-extremely-low)',
    lineHeight: '12px',
    letterSpacing: '0px',
    color: colors.white,
    WebkitTextStroke: '0 transparent',
    textStroke: '0 transparent',
    textShadow: 'none',
    willChange: 'transform',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    ...(position && {
      position: 'absolute' as const,
      ...position,
    }),
    ...restProps,
  };
};
