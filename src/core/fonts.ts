// Глобальные стили шрифтов
export const fontStyles = `
  /* KZ Supercell-Magic для кириллицы (русский текст) */
  @font-face {
    font-family: 'Bowlby One SC';
    src: url('/fonts/KZ-Supercell-Magic.ttf') format('truetype');
    font-weight: 400;
    font-style: normal;
    unicode-range: U+0400-04FF, U+0500-052F, U+2DE0-2DFF, U+A640-A69F;
  }
  
  /* Bowlby One SC для латиницы и остальных символов */
  @font-face {
    font-family: 'Bowlby One SC';
    src: url('/fonts/BowlbyOneSC-Regular.ttf') format('truetype');
    font-weight: 400;
    font-style: normal;
    unicode-range: U+0000-00FF, U+0100-024F, U+0250-02AF, U+1E00-1EFF, U+2000-206F, U+20A0-20CF, U+2100-214F, U+2190-21FF, U+25A0-25FF;
  }

  /* CSS переменные для размеров шрифтов */
  
  /* Английский язык - базовые размеры (по умолчанию) */
  :root,
  :root.lang-en {
    --font-size-title: 25px;
    --font-size-medium: 20px;
    --font-size-small: 13px;
    --font-size-button: 15px;
    --font-size-hp-bar: 10px;
    --font-size-mode: 14px;
    --font-size-extremely-low: 14px;
  }

  /* Русский язык - размеры на 4px меньше */
  html.lang-ru,
  :root.lang-ru {
    --font-size-title: 17px !important;
    --font-size-medium: 16px !important;
    --font-size-small: 9px !important;
    --font-size-button: 11px !important;
    --font-size-hp-bar: 6px !important;
    --font-size-mode: 10px !important;
    --font-size-extremely-low: 10px !important;
  }
`;

// Функция для добавления стилей шрифтов в head
export const addFontStyles = () => {
  if (typeof document !== 'undefined') {
    // Проверяем, не добавлены ли стили уже
    const existingStyle = document.getElementById('font-styles');
    if (!existingStyle) {
      const style = document.createElement('style');
      style.id = 'font-styles';
      style.textContent = fontStyles;
      document.head.appendChild(style);
      console.log('Font styles added to head:', fontStyles);
    } else {
      console.log('Font styles already exist in head');
    }
  }
};

