// Цвета приложения
// Основные цвета
export const colors = {
  // Черный и белый
  black: '#000000',
  white: '#ffffff',
  
  blue_dark_container: '#032a70',  
  blue_bright_container: '#70b1f9',      
  blue_container: '#0549c2',       
  blue_light_bright_container: '#215ec9',
  blue_shadow: '#043690',
  blue_panel: '#0e254d',
  blue_divider: '#364663',
  blue_active_highlight: 'rgba(47, 137, 245, 0.2)', // #2F89F5 at 20% opacity
  blue_panel_shadow_bright: '#3e5171', 
  blue_panel_shadow: '#011437',       
  blue_elem_shadow: '#08162e', 
  blue_elem_shadow_bright: '#80a7e8',
  blue_elem_dark: '#202d42',  
  blue_font: '#032d77',       
  blue_font_outline: '#9fccfe', 
  blue_outline: '#376dce',
  light_blue_outline: '#3D81FA',
  blue_grad_bright: '#0078fd', 
  blue_grad_medium: '#053da4',
  blue_grad_dark: '#014acb',
  blue_cyan_grad_bright: '#96C6FB',
  blue_cyan_grad_dark: '#6CAFF9',

  // Золотые цвета
  gold_bright_grad: '#ffb902',
  gold_dark_grad: '#ffe091',
  gold: '#ffb800',

  silver_bright_grad: '#E5E9F0',
  silver_dark_grad: '#BFCADC',
  silver: '#BFCADC',

  bronze_bright_grad: '#DEB28C',
  bronze_dark_grad: '#CB864A',
  bronze: '#CB864A',
  // Зеленые цвета
  green_shadow: '#5c8301',   
  green_grad_bright: '#c1f054',  
  green_grad: '#aef607',
  green_grad_dark: '#9fe403',
  green_glare: '#cef080',
  green_blur: '#8bc34a',
  green_bright_shadow: '#ddfe90', // Внутренняя тень для HP бара
  green: '#b3fd09', // Монотонный зеленый для прогресс-бара
  
  green4: '#2f8f2f',   // Зеленый (кнопка создания)
  green5: '#2b6f2b',   // Темно-зеленый (граница кнопки)
  
  red_glare: '#ea4d46',    
  red_bright_glare:'#e28d8a',
  red2: '#c82333',     // Темно-красный (тень)
  red: '#e52018',
  red_shadow: '#8f140f', // Темно-красная тень     
  red_rad_glare: '#e84a44',
  // Серые цвета
  gray1: '#dddfe7',    // Светло-серый (фон карты)
  gray2: '#555555',    // Серый (текст)
  gray3: '#cccccc',    // Светло-серый (границы)
  gray4: '#dddddd',    // Светло-серый (границы)
  gray5: '#b00020',    // Красновато-серый (ошибки)
  gray6: '#222222',    // Темно-серый (текст)
  grayblue: '#14396f', // Серо-синий
  
  // Фиолетовые цвета
  purple_grad_bright: '#9A82A2',
  purple_grad_dark: '#7F4D8E',
  
  // Серо-бежевые цвета
  grey_grad_bright: '#4D648E',
  beige_grad_dark: '#A2A282',
  
  // Прозрачные цвета
  blackTransparent: '#00000055',  // Полупрозрачный черный
  blackShadow: 'rgba(0,0,0,0.25)', // Тень
} as const;

// Экспорт типов для TypeScript
export type ColorKey = keyof typeof colors;
export type ColorValue = typeof colors[ColorKey];

