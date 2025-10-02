import type { ReactElement } from 'react';
import React, { useState } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { ModalContainer, ModalHeader, TimeWithBg, HpInfoBlock, ProgressBar, ButtonMaskOverlay } from '../../../shared/widgets';
import AttackRate from '../Capture_Modal/widgets/AttackRate';
import RedButton from '../Capture_Modal/widgets/RedButton';

interface TileModalCapturedProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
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

export default function TileModal_Captured({ onClose }: TileModalCapturedProps): ReactElement {
	const [currentHp, setCurrentHp] = useState(100);
	const maxHp = 100;
	const [isMaskActive, setIsMaskActive] = useState(false);

	const handleCaptureClick = () => {
		if (isMaskActive) return;
		setIsMaskActive(true);
		setCurrentHp(prev => Math.max(0, prev - 20));
		setTimeout(() => setIsMaskActive(false), 300);
	};
	
	return (
		<ModalContainer onClose={onClose} width={358} height={375}>
			<ModalHeader title="Capture tile" />

			<AttackRate attacksPerHour={1} top={62} left={16} />
			<TimeWithBg hours={0} minutes={30} seconds={31} top={102} left={16} />

			<InnerContainer />
			<GripPressureLabel />
			<ProgressBarElement currentHp={currentHp} maxHp={maxHp} />
			<HpInfoBlockElement currentHp={currentHp} maxHp={maxHp} />

			<RedButton text="capture" top={311} left={14} width={326} height={48} onClick={handleCaptureClick} />
			<ButtonMaskOverlay top={311} left={14} width={326} height={48} isVisible={!isMaskActive} zIndex={35} />
		</ModalContainer>
	);
}
