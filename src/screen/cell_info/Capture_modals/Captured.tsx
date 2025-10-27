import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import type { ApiTile } from '../../../api/map';
import { getTileMaxHp } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { ButtonMaskOverlay, TopStatText, RedButton, NotifyBanner } from '../../../shared/widgets';
import { ButtonMaskOverlay, TopStatText, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { InfoBlock } from '../../../shared/widgets/info';
import { ProgressBar } from '../../../shared/widgets/progress';
import { TimeWithBg } from '../../../shared/widgets/status';

interface TileModalCapturedProps {
        tile: ApiTile;
        onClose: () => void;
        role: Role;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	totalDamage?: number;
	onCapture?: (tile: ApiTile) => void;
	battleEndTime?: number; // Unix timestamp в миллисекундах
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
      borderRadius: 12,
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
function HpInfoBlockElement({ currentHp = 80, maxHp = 100, totalDamage = 0 }: { currentHp?: number; maxHp?: number; totalDamage?: number }): ReactElement {
	return (
    <InfoBlock top={236} left={15} width={162.5} height={58} zIndex={45} leftLabel="HP" rightLabel="damage" rightValue={totalDamage.toString()} leftValue={`${currentHp}/${maxHp}`} />
	);
}

export default function TileModal_Captured({ onClose, notification, onCloseNotification, tile, totalDamage = 0, onCapture, battleEndTime }: TileModalCapturedProps): ReactElement {
	const currentHp = tile.hp;
	const maxHp = getTileMaxHp(tile.level); // Вычисляем максимальное HP на основе уровня
	const [isMaskActive, setIsMaskActive] = useState(false);
	
	// State для таймера
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });

	// Рассчитываем оставшееся время
	useEffect(() => {
		if (!battleEndTime) return;

		const updateTimer = () => {
			const now = Date.now();
			const remaining = Math.max(0, Math.floor((battleEndTime - now) / 1000));
			
			const hours = Math.floor(remaining / 3600);
			const minutes = Math.floor((remaining % 3600) / 60);
			const seconds = remaining % 60;
			
			setTimeRemaining({ hours, minutes, seconds });
		};

		// Обновляем сразу
		updateTimer();

		// Обновляем каждую секунду
		const interval = setInterval(updateTimer, 1000);

		return () => clearInterval(interval);
	}, [battleEndTime]);

	const handleCaptureClick = () => {
		if (isMaskActive) return;
		setIsMaskActive(true);
		setTimeout(() => setIsMaskActive(false), 300);
		
		// Call onCapture if provided
		if (onCapture) {
			onCapture(tile);
		}
	};
	
	return (
		<ModalContainer onClose={onClose} width={358} height={375} animateAppear appearDurationMs={400} title="Capture tile">

			<TopStatText text={`attack 1 tiles per hour`} top={62} left={16} />
			<TimeWithBg hours={timeRemaining.hours} minutes={timeRemaining.minutes} seconds={timeRemaining.seconds} top={102} left={16} />

		<InnerContainer />
		<GripPressureLabel />
            <ProgressBarElement currentHp={currentHp} maxHp={maxHp} />
			<HpInfoBlockElement currentHp={currentHp} maxHp={maxHp} totalDamage={totalDamage} />

			<RedButton text="capture" top={311} left={14} width={326} height={48} onClick={handleCaptureClick} />
		<ButtonMaskOverlay top={311} left={14} width={326} height={48} isVisible={isMaskActive} zIndex={35} />

		{notification && (
			<NotifyBanner 
				text={notification.text}
				palette={notification.palette}
				isVisible={true}
				onClose={onCloseNotification}
			/>
		)}
	</ModalContainer>
			<Button text="capture" top={311} left={14} width={326} height={48} onClick={handleCaptureClick} />
			<ButtonMaskOverlay top={311} left={14} width={326} height={48} isVisible={isMaskActive} zIndex={35} />
		</ModalContainer>
	);
}
