import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiMine, ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { AttackAlert, Button, ButtonMaskOverlay } from '../../../shared/widgets';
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
	mineData?: ApiMine; // Если защищаем шахту — отрисовываем именно шахту
}

export default function TileModal_AbleToDefend({ tile, factions, onClose, navigate: _navigate, battleTimeRemaining, yourDefense, totalDefense, onDefend, mineData }: TileModalAbleToDefendProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const [defenseCooldownSeconds, setDefenseCooldownSeconds] = useState<number>(0);
	const isCapital = !mineData && factions.some(f => f.capital_tile_id === tile.id);

	useEffect(() => {
		setDefenseCooldownSeconds(Math.max(0, Number((tile as any).defense_cooldown_seconds ?? 0)));
	}, [tile.id, (tile as any).defense_cooldown_seconds]);

	useEffect(() => {
		if (defenseCooldownSeconds <= 0) return;
		const id = window.setInterval(() => {
			setDefenseCooldownSeconds(prev => Math.max(0, prev - 1));
		}, 1000);
		return () => window.clearInterval(id);
	}, [defenseCooldownSeconds]);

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
		if (!onDefend || isButtonDisabled || defenseCooldownSeconds > 0) return;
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
			isCapital={isCapital}
			tileData={mineData ? undefined : { zone: tile.zone, level: tile.level, texture: tile.texture }}
			mineData={mineData}
			infoBlocks={{
				count: 2,
				blocks: [
					{ topText: 'Your defense', bottomText: String(yourDefense ?? 0) },
					{ topText: 'Defense', bottomText: String(totalDefense ?? 0) },
				],
			}}
		/>
      <Button
				text={
					defenseCooldownSeconds > 0
						? `${t('map/defence/button_defend')} (${defenseCooldownSeconds}s)`
						: t('map/defence/button_defend')
				}
				top={394}
				left={14}
				onClick={handleDefendClick}
				palette="green"
				disabled={isButtonDisabled || defenseCooldownSeconds > 0}
			/>
			<ButtonMaskOverlay top={394} left={14} width={326} height={48} isVisible={isButtonDisabled} zIndex={35} />

		</ModalContainer>
	);
}
