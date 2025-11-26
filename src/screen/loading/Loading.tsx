import { useEffect, useState, type ReactElement } from 'react';
import { colors } from '../../core/app_colors';
import logoIcon from '../../assets/main_menu/logo.svg';
import backgroundImage from '../../assets/main_menu/menu_background.png';

export default function Loading({
	loaded,
	onFinish,
}: {
	loaded: number;
	total?: number;
	onFinish?: () => void;
}): ReactElement {
	const [progress, setProgress] = useState(0);
	
	useEffect(() => {
		// Используем реальный прогресс из loaded
		// loaded обновляется в MapScreen: 0-50% при загрузке данных, 50-100% при отрисовке
		setProgress(Math.floor(loaded)); // Округляем до целых чисел
		
		// Вызываем onFinish когда достигнут 100%
		if (loaded >= 100 && onFinish) {
			const timer = setTimeout(() => onFinish(), 100);
			return () => clearTimeout(timer);
		}
	}, [loaded, onFinish]);

	return (
		<div style={{ 
			position: 'fixed',
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			justifyContent: 'center',
			background: `url(${backgroundImage}) repeat`,
			backgroundSize: 'contain',
			backgroundColor: colors.blue_dark_container,
			zIndex: 9999,
		}}>
			{/* Логотип */}
			<img 
				src={logoIcon} 
				alt="Logo" 
				style={{
					width: 'auto',
					height: 'auto',
					maxWidth: '300px',
					maxHeight: '200px',
					marginBottom: 40,
				}}
			/>

			{/* Прогресс-бар */}
			<div style={{
				width: 302,
				height: 6,
				background: 'rgba(0, 0, 0, 0.4)',
				border: `0.5px solid ${colors.black}`,
				borderRadius: '4px',
				boxShadow: 'inset 0px 4px 0px 0px rgba(255, 255, 255, 0.1)',
				position: 'relative',
				marginBottom: 12,
			}}>
				<div style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: `${progress}%`,
					height: '100%',
					background: colors.green,
					border: `0.5px solid ${colors.black}`,
					borderRadius: '4px',
					boxShadow: 'inset 0px 2px 0px 0px rgba(255, 255, 255, 0.5)',
					transition: 'width 60ms linear',
				}} />
			</div>

			{/* Текст процентов */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				fontSize: '16px',
				lineHeight: '20px',
				color: colors.white,
				textShadow: `0px 0.5px 0px ${colors.black}`,
				WebkitTextStroke: `0.5px ${colors.black}`,
			}}>
				{progress}%
			</div>
		</div>
	);
}
