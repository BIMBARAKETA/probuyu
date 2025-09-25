// Глобальные стили шрифтов
export const fontStyles = `
  @font-face {
    font-family: 'Bowlby One SC';
    src: url('/fonts/BowlbyOneSC-Regular.ttf') format('truetype');
    font-weight: 400;
    font-style: normal;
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
    }
  }
};

