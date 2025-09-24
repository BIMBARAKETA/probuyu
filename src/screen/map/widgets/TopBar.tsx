import type { ReactElement } from 'react';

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
				borderRadius: '0 0 20px 20px',
				zIndex: -1
			}} />
			
			<div style={{ position: 'relative', overflow: 'hidden', borderRadius: 8, left: '100px' }}>
				<div style={{ width: 79, height: 28, background: '#202d42', borderRadius: 8, border: '0.5px solid #000000' }} />
				<div style={{ position: 'absolute', top: 7.5, left: 0, width: 79, height: 28, background: '#08162e', borderRadius: 12 }} />
				<div style={{ 
					position: 'absolute', 
					top: 7, 
					right: 8, 
					bottom: 8, 
					left: 8, 
					display: 'flex', 
					alignItems: 'center', 
					justifyContent: 'flex-end',
					color: '#ffffff',
					fontSize: 12,
					fontWeight: 'bold',
					pointerEvents: 'none'
				}}>
					2100
				</div>
			</div>
			<img src="/src/assets/coin.svg" alt="Coin" style={{ position: 'absolute', top: -1, left: 88, width: 32, height: 32 }} />
		</div>
	);
}
