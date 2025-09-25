import type { ReactElement } from 'react';

// Подключаем шрифт напрямую
const fontStyle = `
  @font-face {
    font-family: 'Bowlby One SC';
    src: url('/fonts/BowlbyOneSC-Regular.ttf') format('truetype');
    font-weight: 400;
    font-style: normal;
  }
`;

// Добавляем стиль в head
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = fontStyle;
  document.head.appendChild(style);
}

export default function TopBar(): ReactElement {
	return (
		<div style={{ position: 'relative' }}>
			{/* Фоновый прямоугольник */}
			<div style={{ 
				position: 'absolute', 
				top: 0, 
				left: '50%', 
				transform: 'translateX(-50%)', 
				width: 390, 
				height: 68, 
				background: '#0e254d', 
				borderRadius: '0 0 10px 10px',
				zIndex: 1
			}} />
			
			<div style={{ position: 'absolute', left: 'calc(50% + 195px - 79px - 16px)', top: '16px', zIndex: 2 }}>
				<div style={{ position: 'relative', overflow: 'hidden', borderRadius: 8, width: 79, height: 28, border: '0.5px solid #000000' }}>
					<div style={{ position: 'absolute', top: 7.5, left: 1, width: 79, height: 28, background: '#08162e', borderRadius: 8 }} />
					<div style={{ width: 79, height: 28, background: '#202d42', borderRadius: 8 }} />
					<div style={{ 
						position: 'absolute', 
						top: 7, 
						right: 12, 
						bottom: 8, 
						left: 28, 
						display: 'flex', 
						alignItems: 'center', 
						justifyContent: 'flex-start',
						color: '#ffffff',
						fontSize: 16,
						fontWeight: 400,
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						lineHeight: '20px',
						letterSpacing: '0px',
						WebkitTextStroke: '0.5px #000000',
						textStroke: '0.5px #000000',
						pointerEvents: 'none'
					}}>
						2100
					</div>
				</div>
			</div>
			<img src="/src/assets/top-bottom-bar-icons/coin.svg" alt="Coin" style={{ position: 'absolute', top: 15, left: 'calc(50% + 195px - 79px - 16px - 12px)', width: 32, height: 32, zIndex: 3 }} />
			<img src="/src/assets/top-bottom-bar-icons/square_but.svg" alt="Square Button" style={{ position: 'absolute', top: 7, left: 'calc(50% - 195px + 16px)', width: 44, height: 44, zIndex: 3 }} />
		</div>
	);
}
