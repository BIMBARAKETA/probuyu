import type { ReactElement } from 'react';
import { useState, useEffect, useRef } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';
import { ModalContainer } from '../../shared/widgets/containers';
import { Button } from '../../shared/widgets/active_elements';
import AnimatedCard from '../../shared/widgets/AnimatedCard';
import LightEffect from '../../shared/widgets/LightEffect';
import basicChestImage from '../../assets/chests/basic_chest.png';

interface TileModalTestProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test') => void;
}

type Color = 'red' | 'blue' | 'green';
type ConfigType = 'coins' | 'attack' | 'defence' | 'skills' | 'energy';

interface CardState {
	configType: ConfigType;
	finalColor: Color;
	amount: string;
	key: number;
}

export default function TileModal_Test({ onClose }: TileModalTestProps): ReactElement {
	const [cardState, setCardState] = useState<CardState | null>(null);
	const [chestOffset, setChestOffset] = useState(-250); // Начинаем выше на 250px
	const [chestRotation, setChestRotation] = useState(0);
	const [chestScale, setChestScale] = useState(1);
	const [chestTransition, setChestTransition] = useState('none');
	const [showLightEffect, setShowLightEffect] = useState(false);
	const [triggerFade, setTriggerFade] = useState(false);
	const isShakingRef = useRef(true);
	const clickAnimationRef = useRef(false);

	const handleStartAnimation = () => {
		// Выбираем случайный финальный цвет
		const colors: Color[] = ['red', 'blue', 'green'];
		const finalColor = colors[Math.floor(Math.random() * colors.length)];
		
		// Для теста случайно выбираем конфигурацию
		const rand = Math.random();
		const configType: ConfigType = 
			rand < 0.20 ? 'coins' :
			rand < 0.40 ? 'defence' :
			rand < 0.60 ? 'attack' :
			rand < 0.80 ? 'skills' :
			'energy';
		
		const amount = 
			configType === 'coins' ? '+500' :
			configType === 'defence' ? '+10' :
			configType === 'attack' ? '+15' :
			configType === 'skills' ? '+10' :
			'x4';
		
		// Создаем новое состояние карточки с уникальным ключом для ремонтирования
		setCardState({
			configType,
			finalColor,
			amount,
			key: Date.now()
		});
	};

	// Функция для шагов 7-9 (повторяемая часть)
	const playFinalAnimation = () => {
		// 7. Уменьшается до 80%
		setChestTransition('transform 200ms ease-in-out');
		setChestScale(0.8);
		
		setTimeout(() => {
			// 8. Задержка 0.2 сек
		}, 200);
		
		// 9. Увеличивается до 130% + запуск анимации карточки
		setTimeout(() => {
			setChestScale(1.3);
			handleStartAnimation();
		}, 400); // 200 + 200 = 400
		
		// Возврат к 100% после увеличения
		setTimeout(() => {
			setChestScale(1.0);
			// Разрешаем повторный клик
			clickAnimationRef.current = false;
		}, 600); // 400 + 200 = 600
	};

	// Обработчик клика на сундук
	const handleChestClick = () => {
		if (clickAnimationRef.current) return; // Предотвращаем повторные клики
		
		clickAnimationRef.current = true;
		
		// Если это первый клик (сундук еще качается)
		if (isShakingRef.current) {
			isShakingRef.current = false;
			setTriggerFade(true);
			
			// Возвращаем rotation в 0 если нужно
			setChestRotation(0);
			setChestTransition('transform 100ms ease-in-out');
			
			// Последовательность анимаций
			setTimeout(() => {
				// 1. Увеличиваться до 110%
				setChestTransition('transform 200ms ease-in-out');
				setChestScale(1.1);
			}, 100);
			
			setTimeout(() => {
				// 2. Уменьшается до 90%
				setChestScale(0.9);
			}, 300);
			
			setTimeout(() => {
				// 3. Увеличивается до 120%
				setChestScale(1.2);
			}, 500);
			
			setTimeout(() => {
				// 4. Уменьшается до 100%
				setChestScale(1.0);
			}, 700);
			
			// 5. Покачивается из стороны в сторону (6 раз по 50мс = 300мс)
			setTimeout(() => {
				setChestTransition('transform 50ms ease-in-out');
				setChestRotation(-15);
			}, 900);
			
			setTimeout(() => {
				setChestRotation(0);
			}, 950);
			
			setTimeout(() => {
				setChestRotation(15);
			}, 1000);
			
			setTimeout(() => {
				setChestRotation(0);
			}, 1050);
			
			setTimeout(() => {
				setChestRotation(-15);
			}, 1100);
			
			setTimeout(() => {
				setChestRotation(0);
			}, 1150);
			
			// 6-9. Финальная часть анимации
			setTimeout(() => {
				playFinalAnimation();
			}, 1200);
		} else {
			// Если это повторный клик - играем только финальную часть
			playFinalAnimation();
		}
	};

	// Анимация появления сундука и покачивания
	useEffect(() => {
		// Явно устанавливаем флаг в true
		isShakingRef.current = true;
		let shakeTimers: number[] = [];
		
		// Функция для одного цикла покачивания
		const shakeChest = () => {
			if (!isShakingRef.current) return;
			
			// Очищаем предыдущие таймеры
			shakeTimers.forEach(t => clearTimeout(t));
			shakeTimers = [];
			
			// Устанавливаем transition для покачивания
			setChestTransition('transform 100ms ease-in-out');
			
			// 0 -> -15
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(-15);
			}, 50));
			
			// -15 -> 0
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 150));
			
			// 0 -> 15
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(15);
			}, 250));
			
			// 15 -> 0
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 350));
			
			// 0 -> -15
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(-15);
			}, 450));
			
			// -15 -> 0
			shakeTimers.push(window.setTimeout(() => {
				if (!isShakingRef.current) return;
				setChestRotation(0);
			}, 550));
			
			// Планируем следующий цикл после паузы 0.5 сек
			shakeTimers.push(window.setTimeout(() => {
				if (isShakingRef.current) {
					shakeChest();
				}
			}, 1150)); // 600ms анимации + 500ms паузы
		};

		// Фаза 1: Падение с ускорением на место (0px)
		const timer1 = setTimeout(() => {
			setChestTransition('transform 400ms ease-in');
			setChestOffset(0);
		}, 100);

		// Запуск LightEffect когда сундук начинает качаться
		const timerLight = setTimeout(() => {
			setShowLightEffect(true);
		}, 850); // Когда начинается покачивание

		// Фаза 2: Подъем на 40px
		const timer2 = setTimeout(() => {
			setChestTransition('transform 150ms ease-in-out');
			setChestOffset(-40);
		}, 500); // 100 + 400 = 500

		// Фаза 3: Опускание на 40px (в изначальную позицию)
		const timer3 = setTimeout(() => {
			setChestOffset(0);
		}, 650); // 500 + 150 = 650

		// Начало покачивания после окончательного опускания
		const timer4 = setTimeout(() => {
			shakeChest();
		}, 850); // 650 + 150 + 50 = 850 (даем время на завершение transition)

		return () => {
			isShakingRef.current = false;
			shakeTimers.forEach(t => clearTimeout(t));
			clearTimeout(timer1);
			clearTimeout(timerLight);
			clearTimeout(timer2);
			clearTimeout(timer3);
			clearTimeout(timer4);
		};
	}, []);

	return (
		<ModalContainer onClose={onClose} width={400} height={700} animateAppear appearDurationMs={400} title="Test Modal">
		<div style={{ position: 'relative', height: '100%' }}>
		<Button
			text="Запустить анимацию"
			onClick={handleStartAnimation}
			palette="red"
		/>
			
		<div style={{ 
			position: 'absolute',
			left: '50%', 
			transform: 'translateX(calc(-50% - 24px))',
			top: '230px',
			display: 'flex', 
			justifyContent: 'center' 
		}}>
			{cardState && (
				<AnimatedCard
					key={cardState.key}
					configType={cardState.configType}
					finalColor={cardState.finalColor}
					amount={cardState.amount}
				/>
			)}
		</div>
			
		<div 
			style={{ 
				position: 'absolute', 
				left: '50%', 
				top: '250px',
				width: '180px', 
				height: '180px',
				transform: `translateX(-50%) translateY(${chestOffset}px)`,
				transition: chestTransition,
				cursor: 'pointer',
			}}
			onClick={handleChestClick}
		>
			{showLightEffect && (
				<LightEffect
					size={250}
					top={-35}
					left={-35}
					animate={true}
					triggerFade={triggerFade}
				/>
			)}
			<div style={{
				width: '100%',
				height: '100%',
				transform: `rotate(${chestRotation}deg) scale(${chestScale})`,
				transition: chestTransition,
			}}>
				<img 
					src={basicChestImage} 
					alt="Basic Chest" 
					style={{ width: '100%', height: '100%', position: 'relative', zIndex: 1 }}
				/>
			</div>
		</div>
	</div>
	</ModalContainer>
	);
}
