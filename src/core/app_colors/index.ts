// Цвета приложения
// Основные цвета
export const colors = {
  // Черный и белый
  black: '#000000',
  white: '#ffffff',
  
  blue_dark_container: '#032a70',  
  blue_bright_container: '#70b1f9',      
  blue_container: '#0549c2',       
  blue_shadow: '#043690',
  blue_panel: '#0e254d',      
  blue_elem_shadow: '#08162e', 
  blue_elem_dark: '#202d42',  
  blue_font: '#032d77',       
  blue_font_outline: '#9fccfe', 
  blue_grad_bright: '#0078fd', 
  blue_grad_dark: '#014acb',   
  
  green_shadow: '#5c8301',   
  green_grad_bright: '#cbfe58',   
  green_grad_dark: '#9ee202',
  green_glare: '#cef080',
  
  yellow: '#FFD700',
  green4: '#2f8f2f',   // Зеленый (кнопка создания)
  green5: '#2b6f2b',   // Темно-зеленый (граница кнопки)
  
  red_glare: '#ea4d46',    
  red_bright_glare:'#e28d8a',
  red2: '#c82333',     // Темно-красный (тень)
  red: '#e52018',
  red_shadow: '#8f140f', // Темно-красная тень     
  
  // Серые цвета
  gray1: '#dddfe7',    // Светло-серый (фон карты)
  gray2: '#555555',    // Серый (текст)
  gray3: '#cccccc',    // Светло-серый (границы)
  gray4: '#dddddd',    // Светло-серый (границы)
  gray5: '#b00020',    // Красновато-серый (ошибки)
  gray6: '#222222',    // Темно-серый (текст)
  
  // Прозрачные цвета
  blackTransparent: '#00000055',  // Полупрозрачный черный
  blackShadow: 'rgba(0,0,0,0.25)', // Тень
} as const;

// Экспорт типов для TypeScript
export type ColorKey = keyof typeof colors;
export type ColorValue = typeof colors[ColorKey];

