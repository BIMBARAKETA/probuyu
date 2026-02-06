import { useEffect, useState, type ReactElement } from 'react';
import { colors } from '../../core/app_colors';
import logoIcon from '../../assets/main_menu/logo.svg';
import backgroundImage from '../../assets/main_menu/menu_background.png';
import ProgressBar from '../../shared/widgets/progress/ProgressBar';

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
				marginBottom: 32,
			}}
		/>

		{/* Контейнер для прогресс-бара */}
		<div style={{ position: 'relative', width: 314, height: 20, marginBottom: 12 }}>
			<ProgressBar 
				progress={progress}
				top={0}
				left={0}
				length={314}
				height={20}
				zIndex={1}
			/>
		</div>

		{/* Текст процентов */}
		<div style={{
			fontFamily: 'Bowlby One SC, cursive, sans-serif',
			fontWeight: 400,
			fontSize: '18px',
			lineHeight: '22px',
			color: colors.white,
			textShadow: `0px 0.5px 0px ${colors.black}`,
			WebkitTextStroke: `0.5px ${colors.black}`,
		}}>
			{progress}%
		</div>
		</div>
	);
}
