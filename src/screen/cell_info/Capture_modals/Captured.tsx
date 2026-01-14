import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { BoldTitle } from '../../../core/text_styles';
import { ButtonMaskOverlay, TopStatText, Button, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { InfoBlock } from '../../../shared/widgets/info';
import { ProgressBar } from '../../../shared/widgets/progress';
import { TimeWithBg } from '../../../shared/widgets/status';
import { useTranslation } from '../../../localization';

interface TileModalCapturedProps {
        tile: ApiTile;
        onClose: () => void;
        role: Role;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
	totalDamage?: number;
	currentHp?: number; // Текущее HP из tileDamage или боевого статуса
	onCapture?: (tile: ApiTile) => void;
	battleTimeRemaining?: number; // Оставшееся время в секундах (end_time - server_time)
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

// Надпись "прогресс захвата" — делаем в том же стиле, что и прогресс-текст в TasksScreen
function GripPressureLabel(): ReactElement {
	const { t } = useTranslation();
	const text = t('map/capture/grip_pressure'); // "Прогресс захвата"
	return (
		<div
			style={{
				position: 'absolute',
				top: 164 + 12, // 12px от верха внутреннего контейнера
				left: 15 + 12, // 12px от левой стороны внутреннего контейнера
				zIndex: 100,
			}}
		>
			<div
				style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '18px',
					lineHeight: '22px',
					color: colors.white,
					textShadow: `0px 0.5px 0px ${colors.black}`,
					WebkitTextStroke: `1px ${colors.black}`,
					whiteSpace: 'nowrap',
				} as React.CSSProperties}
			>
				{text}
			</div>
		</div>
	);
}

// Прогресс-бар
function ProgressBarElement({ currentHp = 80, maxHp = 100 }: { currentHp?: number; maxHp?: number }): ReactElement {
    // Рассчитываем процент как (maxHp - currentHp) / maxHp * 100
    // Защита от деления на ноль и некорректных значений
    let progressPercent = 0;
    if (maxHp > 0 && currentHp !== undefined) {
        progressPercent = Math.round(((maxHp - currentHp) / maxHp) * 100);
        progressPercent = Math.max(0, Math.min(100, progressPercent)); // Ограничиваем от 0 до 100
    } else if (maxHp > 0) {
        // Если currentHp не определен, но maxHp есть, значит бой еще не начался - прогресс 0%
        progressPercent = 0;
    }
    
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
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const labelFontSize = isRussian ? 'calc(var(--font-size-small) + 4px)' : undefined;

	return (
    <InfoBlock
			top={236}
			left={15}
			width={162.5}
			height={58}
			zIndex={45}
			leftLabel={t('map/common/hp')}
			rightLabel={t('map/common/damage')}
			rightValue={totalDamage.toString()}
			leftValue={`${currentHp}/${maxHp}`}
			labelFontSize={labelFontSize}
		/>
	);
}

export default function TileModal_Captured({ onClose, notification, onCloseNotification, tile, totalDamage = 0, currentHp, onCapture, battleTimeRemaining }: TileModalCapturedProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// tile.hp - это максимальное HP из данных карты (приходит сразу с картой из /api/game/map)
	const maxHp = tile.hp; // Максимальное HP из данных карты
	// currentHp должен приходить из пропсов (combatStatus.current_hp из эндпоинта /api/combat/tile/...)
	// ВАЖНО: maxHp всегда из данных карты, currentHp всегда из эндпоинта боевки
	// Если currentHp === undefined, значит данные еще не загружены - используем maxHp как fallback
	// Если currentHp === 0, это валидное значение (клетка полностью разрушена)
	const actualCurrentHp = currentHp !== undefined ? currentHp : maxHp;
	
	console.log('🔍 [Captured] Modal HP:', { maxHp, currentHp, actualCurrentHp, tileId: tile.id });
	const [isMaskActive, setIsMaskActive] = useState(false);
	
	// State для таймера
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });

	// Рассчитываем оставшееся время
	useEffect(() => {
		if (battleTimeRemaining === undefined) return;

		// Инициализируем таймер значением с сервера
		let remaining = battleTimeRemaining;

		const updateTimer = () => {
			const hours = Math.floor(remaining / 3600);
			const minutes = Math.floor((remaining % 3600) / 60);
			const seconds = remaining % 60;
			
			setTimeRemaining({ hours, minutes, seconds });
			remaining = Math.max(0, remaining - 1);
		};

		// Обновляем сразу
		updateTimer();

		// Обновляем каждую секунду
		const interval = setInterval(updateTimer, 1000);

		return () => clearInterval(interval);
	}, [battleTimeRemaining]);

	const handleCaptureClick = () => {
		if (isMaskActive) return;
		setIsMaskActive(true);
		setTimeout(() => setIsMaskActive(false), 300);
		
		// Call onCapture if provided
		if (onCapture) {
			onCapture(tile);
		}
	};
	
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={375}
			animateAppear
			appearDurationMs={400}
			title={t('map/capture/capture_tile_title')}
			titleFontSize={titleFontSize}
		>

			<TopStatText text={t('map/capture/attack_tiles_per_hour', { count: 1 })} top={62} left={16} />
			<TimeWithBg hours={timeRemaining.hours} minutes={timeRemaining.minutes} seconds={timeRemaining.seconds} top={102} left={16} />

		<InnerContainer />
		<GripPressureLabel />
        <ProgressBarElement currentHp={actualCurrentHp} maxHp={maxHp} />
		<HpInfoBlockElement currentHp={actualCurrentHp} maxHp={maxHp} totalDamage={totalDamage} />

			<Button 
				text={t('map/capture/button_capture')} 
				top={311} 
				left={14} 
				width={326} 
				height={48} 
				onClick={handleCaptureClick} 
				disabled={!tile.is_attackable}
			/>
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
	);
}
