import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { ModalContainer, ModalHeader, TimeWithBg, HpInfoBlock, ProgressBar } from '../../../shared/widgets';
import AttackRate from '../Capture_Modal/widgets/AttackRate';
import RedButton from '../Capture_Modal/widgets/RedButton';
import ButtonBlur from './widgets/ButtonBlur';

interface TileModalCapturedProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onSwitchToUnableToDefend?: () => void;
	onSwitchToDefended?: () => void;
	onSwitchToCapturing?: () => void;
	onSwitchToCapture?: () => void;
	currentHp?: number;
	maxHp?: number;
}

// Внутренний контейнер
function InnerContainer(): ReactElement {
	return (
		<div style={{
			position: 'absolute',
			top: 164,
			left: 15,
			width: 326,
			height: 131,
		background: colors.blue_light_bright_container,
		borderRadius: 11,
		border: `1px solid ${colors.black}`,
			zIndex: 40,
		}} />
	);
}

// Надпись Grip Pressure
function GripPressureLabel(): ReactElement {
	return (
		<div style={{
			...BoldTitle(),
			fontSize: 20,
			letterSpacing: '-1px',
			position: 'absolute',
			top: 164 + 12, // 12px от верха внутреннего контейнера
			left: 15 + 12, // 12px от левой стороны внутреннего контейнера
			transform: 'translateY(-6px)',
			zIndex: 100,
			whiteSpace: 'nowrap',
		} as React.CSSProperties}>
			grip pressure
		</div>
	);
}

// Прогресс-бар
function ProgressBarElement({ currentHp = 80, maxHp = 100 }: { currentHp?: number; maxHp?: number }): ReactElement {
	// Рассчитываем процент как (maxHp - currentHp) / maxHp * 100
	const progressPercent = Math.round(((maxHp - currentHp) / maxHp) * 100);
	
	// Позиция текста - привязан к правому краю внутреннего контейнера
	const containerLeft = 15; // Левый край внутреннего контейнера
	const containerRight = 15 + 326; // Правая граница внутреннего контейнера
	const textRight = 26; // 26px от правого края внутреннего контейнера
	
	// Примерная ширина текста (зависит от количества цифр)
	const textWidth = progressPercent.toString().length * 12 + 8; // Примерная ширина + символ %
	const textLeft = containerRight - textRight - textWidth; // Левый край текста
	const gap = 8; // Промежуток между прогресс-баром и текстом
	const progressBarLength = textLeft - (15 + 12) - gap; // Длина прогресс-бара
	
	return (
		<>
			<ProgressBar 
				progress={progressPercent} 
				top={164 + 44} 
				left={15 + 12} 
				length={Math.max(progressBarLength, 50)} // Минимум 50px
				height={12}
				zIndex={50}
			/>
			{/* Процент заполнения справа от прогресс-бара */}
			<div style={{
				...BoldTitle(),
				fontSize: 20,
				letterSpacing: '-1px',
				position: 'absolute',
				top: 164 + 44 - 2, // На 2px выше прогресс-бара
				right: 26, // 26px от правого края внутреннего контейнера
				transform: 'translateY(-6px)', // Как у grip pressure
				zIndex: 100,
				whiteSpace: 'nowrap',
				textAlign: 'right', // Выравнивание по правому краю
			} as React.CSSProperties}>
				{progressPercent}%
			</div>
		</>
	);
}

// HP Info Block
function HpInfoBlockElement({ currentHp = 80, maxHp = 100 }: { currentHp?: number; maxHp?: number }): ReactElement {
	return (
		<HpInfoBlock 
			top={238} 
			left={16} 
			width={162.5} 
			height={58} 
			zIndex={45}
			leftLabel="HP"
			rightLabel="damage"
			rightValue="20"
			current={currentHp}
			max={maxHp}
		/>
	);
}

// Стрелки навигации
function NavigationArrows({ onSwitchToUnableToDefend, onSwitchToDefended, onSwitchToCapturing, onSwitchToCapture }: {
	onSwitchToUnableToDefend?: () => void;
	onSwitchToDefended?: () => void;
	onSwitchToCapturing?: () => void;
	onSwitchToCapture?: () => void;
}): ReactElement {
	return (
		<>
			{/* Стрелочка для перехода к UnableToDefend */}
			{onSwitchToUnableToDefend && (
				<div 
					onClick={onSwitchToUnableToDefend}
					style={{
						position: 'absolute',
						top: 14,
						left: -86, // Еще на 100px влево (выходит за край)
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.white,
						background: colors.blue_container,
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					←
				</div>
			)}
			
			{/* Стрелочка для перехода к Defended */}
			{onSwitchToDefended && (
				<div 
					onClick={onSwitchToDefended}
					style={{
						position: 'absolute',
						top: 14,
						right: -40, // Справа, выходит за край
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.white,
						background: colors.blue_container,
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					→
				</div>
			)}
			
			{/* Нижняя правая стрелка для перехода к Capturing */}
			{onSwitchToCapturing && (
				<div 
					onClick={onSwitchToCapturing}
					style={{
						position: 'absolute',
						top: 64, // 50 пикселей ниже верхней правой (14 + 50)
						right: -40,
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.black,
						background: '#FFD700',
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					→
				</div>
			)}
			
			{/* Нижняя левая стрелка для возврата к Capture */}
			{onSwitchToCapture && (
				<div 
					onClick={onSwitchToCapture}
					style={{
						position: 'absolute',
						top: 64, // 50 пикселей ниже верхней левой (14 + 50)
						left: -40, // Слева, выходит за край
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.black,
						background: '#FFD700',
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					←
				</div>
			)}
		</>
	);
}

export default function TileModal_Captured({ onClose, onSwitchToUnableToDefend, onSwitchToDefended, onSwitchToCapturing, onSwitchToCapture, currentHp = 80, maxHp = 100 }: TileModalCapturedProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={375}>
			<ModalHeader title="Capture tile" />

			<NavigationArrows 
				onSwitchToUnableToDefend={onSwitchToUnableToDefend}
				onSwitchToDefended={onSwitchToDefended}
				onSwitchToCapturing={onSwitchToCapturing}
				onSwitchToCapture={onSwitchToCapture}
			/>

			<AttackRate attacksPerHour={1} top={62} left={16} />
			<TimeWithBg hours={0} minutes={30} seconds={31} top={102} left={16} />

			<InnerContainer />
			<GripPressureLabel />
			<ProgressBarElement currentHp={currentHp} maxHp={maxHp} />
			<HpInfoBlockElement currentHp={currentHp} maxHp={maxHp} />

			<RedButton text="capture" top={311} left={14} width={326} height={48} />
			<ButtonBlur top={311} left={14} width={326} height={48} />
		</ModalContainer>
	);
}
