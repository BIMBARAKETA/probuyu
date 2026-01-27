import type { ReactElement } from 'react';
import React, { useState, useEffect } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { ButtonMaskOverlay, TopStatText, Button, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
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
	userAttack: number;
	mineData?: { zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST'; type: 'DEFAULT' | 'IMPROVED' | 'EPIC'; output: number };
	onCapture?: (tile: ApiTile) => void;
	battleTimeRemaining?: number; // Оставшееся время в секундах (end_time - server_time)
}

export default function TileModal_Captured({ onClose, notification, onCloseNotification, tile, totalDamage = 0, currentHp, userAttack, mineData, onCapture, battleTimeRemaining }: TileModalCapturedProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// tile.hp - это максимальное HP из данных карты (приходит сразу с картой из /api/game/map)
	const maxHp = tile.hp; // Максимальное HP из данных карты
	// currentHp должен приходить из пропсов (combatStatus.current_hp из эндпоинта /api/combat/tile/...)
	// ВАЖНО: maxHp всегда из данных карты, currentHp всегда из эндпоинта боевки
	// Если currentHp === undefined, значит данные еще не загружены - используем maxHp как fallback
	// Если currentHp === 0, это валидное значение (клетка полностью разрушена)
	const actualCurrentHp = currentHp !== undefined ? currentHp : maxHp;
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
			height={500}
			animateAppear
			appearDurationMs={400}
			title={t('map/capture/capture_tile_title')}
			titleFontSize={titleFontSize}
		>

			<TopStatText text={t('map/capture/attack_tiles_per_hour', { count: 1 })} top={62} left={16} />
			<TimeWithBg hours={timeRemaining.hours} minutes={timeRemaining.minutes} seconds={timeRemaining.seconds} top={102} left={16} />
			
			<DetailedInfoWidget
				top={156}
				tileData={{
					zone: tile.zone,
					level: tile.level,
					texture: tile.texture,
				}}
				mineData={mineData}
				infoBlocks={{
					count: 2,
					blocks: [
						{ topText: t('map/tile_info/your_attack'), bottomText: String(userAttack) },
						{ topText: t('map/tile_info/damage'), bottomText: String(totalDamage) },
					],
				}}
			/>

			<Button 
				text={t('map/capture/button_capture')} 
				top={406} 
				left={14} 
				width={326} 
				height={48} 
				onClick={handleCaptureClick} 
				disabled={!tile.is_attackable}
			/>
		<ButtonMaskOverlay top={406} left={14} width={326} height={48} isVisible={isMaskActive} zIndex={35} />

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
