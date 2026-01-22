import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { AttackAlert, Button, ButtonMaskOverlay, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { AttackTime } from '../../../shared/widgets/status';
import { useTranslation } from '../../../localization';

interface TileModalAbleToDefendProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	currentHp?: number; // Текущее HP из tileDamage или боевого статуса
	battleTimeRemaining?: number; // Оставшееся время в секундах (end_time - server_time)
	yourDefense?: number;
	totalDefense?: number;
	onDefend?: (tile: ApiTile) => Promise<void>;
	notification?: { text: string; palette: 'green' | 'red' } | null;
	onCloseNotification?: () => void;
}

export default function TileModal_AbleToDefend({ tile, factions: _factions, onClose, navigate: _navigate, battleTimeRemaining, yourDefense, totalDefense, onDefend, notification, onCloseNotification }: TileModalAbleToDefendProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// Таймер до конца битвы
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
	const [isButtonDisabled, setIsButtonDisabled] = useState(false);
	
	useEffect(() => {
		if (battleTimeRemaining === undefined) return;
		
		// Инициализируем таймер значением с сервера
		let remaining = battleTimeRemaining;
		
		const updateTimer = () => {
			setTimeRemaining({
				hours: Math.floor(remaining / 3600),
				minutes: Math.floor((remaining % 3600) / 60),
				seconds: remaining % 60
			});
			remaining = Math.max(0, remaining - 1);
		};
		
		updateTimer(); // Сразу показываем начальное значение
		const interval = setInterval(updateTimer, 1000);
		return () => clearInterval(interval);
	}, [battleTimeRemaining]);

	// Для русского увеличиваем заголовок модалки через проп titleFontSize на 4px
	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;

	const handleDefendClick = async () => {
		if (!onDefend || isButtonDisabled) return;
		setIsButtonDisabled(true);
		try {
			await onDefend(tile);
		} finally {
			setTimeout(() => setIsButtonDisabled(false), 400);
		}
	};

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={458}
			animateAppear
			appearDurationMs={400}
			title={t('map/defence/under_attack_title')}
			titleFontSize={titleFontSize}
		>
			
			{/* Стрелочки перехода убраны по требованию */}

			<AttackAlert top={98} left={14} />
		<AttackTime
			hours={timeRemaining.hours}
			minutes={timeRemaining.minutes}
			seconds={timeRemaining.seconds}
			top={62}
			left={14}
		/>
		<DetailedInfoWidget
			top={134}
			tileData={{ zone: tile.zone, level: tile.level, texture: tile.texture }}
			infoBlocks={{
				count: 2,
				blocks: [
					{ topText: 'Your defense', bottomText: String(yourDefense ?? 0) },
					{ topText: 'Defense', bottomText: String(totalDefense ?? 0) },
				],
			}}
		/>
      <Button
				text={t('map/defence/button_defend')}
				top={394}
				left={14}
				onClick={handleDefendClick}
				palette="green"
			/>
			<ButtonMaskOverlay top={394} left={14} width={326} height={48} isVisible={isButtonDisabled} zIndex={35} />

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
