import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { ModalContainer } from '../../../shared/widgets/containers';
import { InfoBlock } from '../../../shared/widgets/info';
import { ProgressBar } from '../../../shared/widgets/progress';
import { RedButton, LightEffect } from '../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill, ExtremelyLowValueTextStroke, ExtremelyLowValueTextFill, ButtonText } from '../../../core/text_styles';
import defaultMine from '../../../assets/mines/default_mine.svg';
import epicMine from '../../../assets/mines/epic_mine.svg';
import arrow from '../../../assets/tile-info/arrow.svg';

type MineLevel = 'default' | 'improved' | 'epic';

interface TileModalMineInfoProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info') => void;
}

export default function TileModal_MineInfo({ onClose }: TileModalMineInfoProps): ReactElement {
	const [mineLevel, setMineLevel] = useState<MineLevel>('default');
	const [current, setCurrent] = useState(0);
	const [textScale, setTextScale] = useState(1);
	const [imageScale, setImageScale] = useState(1);
	const [isAnimating, setIsAnimating] = useState(false);
	const [triggerLightEffect, setTriggerLightEffect] = useState(false);
	const max = 3;
	const progress = (current / max) * 100;

	// Конфигурация для каждого уровня шахты
	const mineConfig = {
		default: {
			name: 'Default mine',
			image: defaultMine,
		},
		improved: {
			name: 'Improved mine',
			image: defaultMine, // Оставляем default mine
		},
		epic: {
			name: 'Epic mine',
			image: epicMine,
		},
	};

	// Анимация смены текста и картинки
	const animateTextChange = async (nextLevel: MineLevel) => {
		setIsAnimating(true);
		
		// Проверяем, нужно ли менять картинку (только при переходе на epic)
		const shouldAnimateImage = nextLevel === 'epic';
		
		// Старый текст (и картинка) увеличиваются до 125%
		setTextScale(1.25);
		if (shouldAnimateImage) setImageScale(1.25);
		await new Promise(resolve => setTimeout(resolve, 150));
		
		// Старый текст (и картинка) уменьшаются до 50% и исчезают
		setTextScale(0.5);
		if (shouldAnimateImage) setImageScale(0.5);
		
		// Одновременно меняем уровень (новый текст и картинка появятся с 50%)
		await new Promise(resolve => setTimeout(resolve, 75));
		setMineLevel(nextLevel);
		
		// Запускаем анимацию LightEffect только для epic когда начинает появляться новая шахта
		if (nextLevel === 'epic') {
			setTriggerLightEffect(true);
		}
		
		await new Promise(resolve => setTimeout(resolve, 75));
		
		// Новый текст (и картинка) увеличиваются до 125%
		setTextScale(1.25);
		if (shouldAnimateImage) setImageScale(1.25);
		await new Promise(resolve => setTimeout(resolve, 150));
		
		// Новый текст (и картинка) возвращаются к 100%
		setTextScale(1);
		if (shouldAnimateImage) setImageScale(1);
		await new Promise(resolve => setTimeout(resolve, 150));
		
		setIsAnimating(false);
		
		// Сбрасываем триггер LightEffect после завершения анимации (только для epic)
		if (nextLevel === 'epic') {
			setTimeout(() => {
				setTriggerLightEffect(false);
			}, 5300); // Полная длительность анимации LightEffect (300ms + 2000ms + 3000ms)
		}
	};

	// Проверка на переход к следующему уровню
	useEffect(() => {
		if (current === max && !isAnimating) {
			if (mineLevel === 'default') {
				animateTextChange('improved');
				setCurrent(0);
			} else if (mineLevel === 'improved') {
				animateTextChange('epic');
				setCurrent(0);
			}
		}
	}, [current, max, mineLevel, isAnimating]);

	const handleUpgrade = () => {
		if (current < max) {
			setCurrent(current + 1);
		}
	};
	
	return (
		<ModalContainer onClose={onClose} width={358} height={537} animateAppear appearDurationMs={400} title="Mine info">
			
			{/* Основной контейнер */}
			<div style={{
				position: 'absolute',
				top: 70,
				left: 15,
				width: 326,
				height: 301,
				background: colors.blue_container,
				borderRadius: 11,
				border: `1px solid ${colors.black}`,
				zIndex: 40,
			}}>
				{/* Фон шахты */}
				<div style={{
					position: 'absolute',
					top: 6,
					left: '50%',
					transform: 'translateX(-50%)',
					width: 314,
					height: 160,
					background: `linear-gradient(180deg, ${colors.blue_cyan_grad_bright} 0%, ${colors.blue_cyan_grad_dark} 100%)`,
					borderRadius: 10,
				}}>
					{/* LightEffect */}
					{triggerLightEffect && (
						<LightEffect 
							size={225}
							top={-32.5}
							left={44.5}
							animate={true}
							phase1Duration={300}
						/>
					)}
					
					{/* Картинка шахты */}
					<img 
						src={mineConfig[mineLevel].image}
						alt="Mine"
						style={{
							position: 'absolute',
							bottom: 6,
							left: '50%',
							transform: `translateX(-50%) scale(${imageScale})`,
							transformOrigin: 'center bottom',
							transition: 'transform 0.15s ease-in-out, opacity 0.15s ease-in-out',
							opacity: imageScale < 0.7 ? 0 : 1,
							width: 174,
							height: 179,
							zIndex: 50,
						}}
					/>
				</div>

				{/* Текст названия шахты */}
				<div style={{ 
					position: 'relative', 
					top: 176, 
					left: 14,
					transform: `scale(${textScale})`,
					transformOrigin: 'left center',
					transition: 'transform 0.15s ease-in-out, opacity 0.15s ease-in-out',
					opacity: textScale < 0.7 ? 0 : 1,
				}}>
<<<<<<< HEAD
					{/* Контур (stroke) */}
					<div style={{
						...MediumValueTextStroke(),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{mineConfig[mineLevel].name}
					</div>
					{/* Заливка (fill) */}
					<div style={{
						...MediumValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{mineConfig[mineLevel].name}
					</div>
					{/* Невидимая копия для размера */}
					<div style={{
						...MediumValueTextFill(),
						visibility: 'hidden',
					} as React.CSSProperties}>
						{mineConfig[mineLevel].name}
					</div>
=======
				{/* Контур (stroke) */}
				<div style={{
					...MediumValueTextStroke(),
					position: 'absolute',
					top: 0,
					left: 0,
				} as React.CSSProperties}>
					{mineConfig[mineLevel].name}
				</div>
				{/* Заливка (fill) */}
				<div style={{
					...MediumValueTextFill(),
					position: 'absolute',
					top: 0,
					left: 0,
				} as React.CSSProperties}>
					{mineConfig[mineLevel].name}
				</div>
				{/* Невидимая копия для размера */}
				<div style={{
					...MediumValueTextFill(),
					visibility: 'hidden',
				} as React.CSSProperties}>
					{mineConfig[mineLevel].name}
				</div>
>>>>>>> 85f6793 (Сделал основное фракционное окно и селектор для дальнейшего использования)
				</div>

				{/* Стрелка */}
				<img 
					src={arrow}
					alt="Arrow"
					style={{
						position: 'absolute',
						top: 206,
						left: 10,
						width: 21,
						height: 24,
						zIndex: 60,
					}}
				/>

				{/* Прогресс-бар */}
				<div style={{ position: 'absolute', top: 210, left: 18, width: 298, height: 16 }}>
					<ProgressBar 
						progress={progress} 
						top={0} 
						left={0} 
						length={298} 
						height={16} 
					/>
					
<<<<<<< HEAD
					{/* Текст прогресса */}
					<div style={{ position: 'absolute', top: 'calc(50% + 1px)', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 70 }}>
						{/* Контур (stroke) */}
						<div style={{
							...ExtremelyLowValueTextStroke(),
							position: 'absolute',
							top: 0,
							left: 0,
						} as React.CSSProperties}>
							{current}\{max}
						</div>
						{/* Заливка (fill) */}
						<div style={{
							...ExtremelyLowValueTextFill(),
							position: 'absolute',
							top: 0,
							left: 0,
						} as React.CSSProperties}>
							{current}\{max}
						</div>
						{/* Невидимая копия для размера */}
						<div style={{
							...ExtremelyLowValueTextFill(),
							visibility: 'hidden',
						} as React.CSSProperties}>
							{current}\{max}
						</div>
=======
				{/* Текст прогресса */}
				<div style={{ position: 'absolute', top: 'calc(50% + 1px)', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 70 }}>
					{/* Контур (stroke) */}
					<div style={{
						...ExtremelyLowValueTextStroke(),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{current}\{max}
>>>>>>> 85f6793 (Сделал основное фракционное окно и селектор для дальнейшего использования)
					</div>
					{/* Заливка (fill) */}
					<div style={{
						...ExtremelyLowValueTextFill(),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{current}\{max}
					</div>
					{/* Невидимая копия для размера */}
					<div style={{
						...ExtremelyLowValueTextFill(),
						visibility: 'hidden',
					} as React.CSSProperties}>
						{current}\{max}
					</div>
				</div>
				</div>
			</div>

			<InfoBlock 
				top={312} 
				left={16} 
				width={162.5} 
				height={58} 
				leftLabel="hp" 
				leftValue="5000" 
				rightLabel="gold" 
				rightValue="+25/hr" 
			/>

			{/* Дополнительный контейнер */}
			<div style={{
				position: 'absolute',
				top: 383,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 326,
				height: 74,
				background: colors.blue_container,
				borderRadius: 11,
				border: `1px solid ${colors.black}`,
				boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
				zIndex: 40,
			}}>
<<<<<<< HEAD
				{/* Текст "capture mines: 1/3" - контур */}
				<div style={{
					...ButtonText({ position: { top: 12, left: 12 } }),
					color: 'transparent',
				} as React.CSSProperties}>
					capture mines: 1/3
				</div>
				{/* Текст "capture mines: 1/3" - заливка */}
				<div style={{
					...ButtonText({ position: { top: 12, left: 12 } }),
					WebkitTextStroke: '0 transparent',
					textShadow: 'none',
					zIndex: 1,
				} as React.CSSProperties}>
					capture mines: 1/3
				</div>

				{/* Текст "faction income: +8/hr" - контур */}
				<div style={{
					...ButtonText({ position: { top: 38, left: 12 } }),
					color: 'transparent',
				} as React.CSSProperties}>
					faction income: +8/hr
				</div>
				{/* Текст "faction income: +8/hr" - заливка */}
				<div style={{
					...ButtonText({ position: { top: 38, left: 12 } }),
					WebkitTextStroke: '0 transparent',
					textShadow: 'none',
					zIndex: 1,
				} as React.CSSProperties}>
					faction income: +8/hr
				</div>
=======
			{/* Текст "capture mines: 1/3" - контур */}
			<div style={{
				...ButtonText({ position: { top: 12, left: 12 } }),
				color: 'transparent',
			} as React.CSSProperties}>
				capture mines: 1/3
			</div>
			{/* Текст "capture mines: 1/3" - заливка */}
			<div style={{
				...ButtonText({ position: { top: 12, left: 12 } }),
				WebkitTextStroke: '0 transparent',
				textShadow: 'none',
				zIndex: 1,
			} as React.CSSProperties}>
				capture mines: 1/3
			</div>

			{/* Текст "faction income: +8/hr" - контур */}
			<div style={{
				...ButtonText({ position: { top: 38, left: 12 } }),
				color: 'transparent',
			} as React.CSSProperties}>
				faction income: +8/hr
			</div>
			{/* Текст "faction income: +8/hr" - заливка */}
			<div style={{
				...ButtonText({ position: { top: 38, left: 12 } }),
				WebkitTextStroke: '0 transparent',
				textShadow: 'none',
				zIndex: 1,
			} as React.CSSProperties}>
				faction income: +8/hr
			</div>
>>>>>>> 85f6793 (Сделал основное фракционное окно и селектор для дальнейшего использования)
			</div>

			<RedButton 
				text="upgrade" 
				top={473} 
				left={16} 
				onClick={handleUpgrade} 
				palette="green" 
			/>
			
		</ModalContainer>
	);
}

