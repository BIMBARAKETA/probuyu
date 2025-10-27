import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../core/app_colors';

// Добавляем CSS анимации для вращения
const styleSheet = document.styleSheets[0];
const keyframes1 = `
@keyframes lightEffectRotate {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
`;
const keyframes2 = `
@keyframes lightEffectRotateSlowDown {
	0% {
		transform: rotate(360deg);
	}
	100% {
		transform: rotate(720deg);
	}
}
`;
const keyframes3 = `
@keyframes lightEffectRotateFadeOut {
	0% {
		transform: rotate(720deg);
	}
	100% {
		transform: rotate(180deg);
	}
}
`;
try {
	styleSheet.insertRule(keyframes1, styleSheet.cssRules.length);
	styleSheet.insertRule(keyframes2, styleSheet.cssRules.length);
	styleSheet.insertRule(keyframes3, styleSheet.cssRules.length);
} catch (e) {
	// Анимации уже добавлены
}

interface LightEffectProps {
	/** Размер эффекта в пикселях (при 100% = фаза 2) */
	size: number;
	/** Позиция по вертикали */
	top: number;
	/** Позиция по горизонтали */
	left: number;
	/** Запустить анимацию при монтировании */
	animate?: boolean;
	/** Длительность фазы 1 в миллисекундах (увеличение до 125%, по умолчанию 1000) */
	phase1Duration?: number;
	/** Длительность фазы 2 в миллисекундах (возврат к 100%, по умолчанию 2000) */
	phase2Duration?: number;
	/** Длительность фазы 3 в миллисекундах (исчезновение, по умолчанию 3000) */
	phase3Duration?: number;
	/** Триггер для завершения фазы 2 и начала фазы 3 (исчезновения) */
	triggerFade?: boolean;
}

export default function LightEffect({ 
	size, 
	top, 
	left, 
	animate = false,
	phase1Duration = 1000,
	phase2Duration = 2000,
	phase3Duration = 3000,
	triggerFade = false,
}: LightEffectProps): ReactElement {
	const radius = size / 2;
	const triangleCount = 8;
	const angleStep = 360 / 16; // 22.5 градусов - угол при вершине и между треугольниками
	
	// Фиксированные значения для масштаба
	const initialScale = 0.01; // 1%
	const maxScale = 1.25; // 125%
	
	const [scale, setScale] = useState(animate ? initialScale : 1);
	const [opacity, setOpacity] = useState(animate ? 0 : 1);
	const [phase, setPhase] = useState<'grow' | 'loop' | 'fade' | 'done'>(animate ? 'grow' : 'done');
	
	// Начальная анимация (фаза 1 и переход в фазу 2)
	useEffect(() => {
		if (!animate) return;
		
		// Фаза 1: Увеличение до 125% и увеличение прозрачности до 100%
		const timer1 = setTimeout(() => {
			setScale(maxScale);
			setOpacity(1);
		}, 10);
		
		// Фаза 2: Возврат к 100% и переход в зацикленное состояние
		const timer2 = setTimeout(() => {
			setScale(1);
			setPhase('loop');
		}, phase1Duration + 10);
		
		return () => {
			clearTimeout(timer1);
			clearTimeout(timer2);
		};
	}, [animate, phase1Duration, maxScale]);
	
	// Отслеживание триггера для начала фазы 3 (исчезновения)
	useEffect(() => {
		if (!triggerFade || phase !== 'loop') return;
		
		// Фаза 3: Полное исчезновение
		setScale(0.01);
		setOpacity(0);
		setPhase('fade');
		
		// Завершение анимации
		const timer = setTimeout(() => {
			setPhase('done');
		}, phase3Duration + 10);
		
		return () => {
			clearTimeout(timer);
		};
	}, [triggerFade, phase, phase3Duration]);
	
	// Определяем стиль анимации в зависимости от фазы
	const getRotationAnimation = () => {
		if (phase === 'grow' || phase === 'loop') {
			return 'lightEffectRotate 2s linear infinite';
		} else if (phase === 'fade') {
			// Вращение в обратную сторону с ускорением (начинается с 0 скорости)
			return 'lightEffectRotateFadeOut 3s ease-in forwards';
		}
		return 'none';
	};
	
	// Определяем transition для scale и opacity в зависимости от фазы
	const getScaleTransition = () => {
		if (phase === 'grow') {
			return `transform ${phase1Duration / 1000}s ease-in-out, opacity ${phase1Duration / 1000}s ease-in-out`;
		} else if (phase === 'loop') {
			return `transform ${phase2Duration / 1000}s ease-in-out, opacity ${phase2Duration / 1000}s ease-in-out`;
		} else if (phase === 'fade') {
			return `transform ${phase3Duration / 1000}s ease-in-out, opacity ${phase3Duration / 1000}s ease-in-out`;
		}
		return `transform ${phase1Duration / 1000}s ease-in-out, opacity ${phase1Duration / 1000}s ease-in-out`;
	};
	
	return (
		<div style={{
			position: 'absolute',
			top,
			left,
			width: size,
			height: size,
			transform: `scale(${scale})`,
			transformOrigin: 'center center',
			opacity: opacity,
			transition: getScaleTransition(),
		}}>
			<svg 
				width={size} 
				height={size} 
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					animation: getRotationAnimation(),
				}}
			>
				{Array.from({ length: triangleCount }).map((_, index) => {
					// Каждый треугольник занимает 22.5° + между ними пропуск в 22.5°
					// Поэтому между треугольниками шаг = 45° (22.5° + 22.5°)
					const angle = index * (angleStep * 2);
					const angleRad = (angle * Math.PI) / 180;
					
					// Центр круга
					const cx = radius;
					const cy = radius;
					
					// Вычисляем угол при вершине треугольника (22.5 градусов)
					const halfAngle = (angleStep / 2) * Math.PI / 180;
					
					// Координаты двух точек на окружности
					const angle1 = angleRad - halfAngle;
					const angle2 = angleRad + halfAngle;
					
					const x1 = cx + radius * Math.cos(angle1);
					const y1 = cy + radius * Math.sin(angle1);
					const x2 = cx + radius * Math.cos(angle2);
					const y2 = cy + radius * Math.sin(angle2);
					
					// Создаем радиальный градиент для теней
					const gradId = `shadowGrad_${index}`;
					
					return (
						<g key={index}>
							<defs>
								{/* Радиальный градиент от центра */}
								<radialGradient id={gradId} cx={cx} cy={cy} r={radius} gradientUnits="userSpaceOnUse">
									<stop offset="0%" style={{ stopColor: colors.white, stopOpacity: 1 }} />
									<stop offset="20%" style={{ stopColor: colors.white, stopOpacity: 0.6 }} />
									<stop offset="100%" style={{ stopColor: colors.white, stopOpacity: 0 }} />
								</radialGradient>
							</defs>
							
							{/* Заливка треугольника с градиентом */}
							<polygon
								points={`${cx},${cy} ${x1},${y1} ${x2},${y2}`}
								fill={`url(#${gradId})`}
							/>
						</g>
					);
				})}
			</svg>
		</div>
	);
}

