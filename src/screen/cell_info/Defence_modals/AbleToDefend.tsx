import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import type { ApiTile, FactionListItem } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { AttackAlert, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';
import { AttackTime } from '../../../shared/widgets/status';
import { useTranslation } from '../../../localization';
import { getLocalizedZone } from '../../../utils/zoneLocalization';

interface TileModalAbleToDefendProps {
	tile: ApiTile;
	factions: FactionListItem[];
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	currentHp?: number; // Текущее HP из tileDamage или боевого статуса
	battleTimeRemaining?: number; // Оставшееся время в секундах (end_time - server_time)
}

export default function TileModal_AbleToDefend({ tile, factions, onClose, navigate, currentHp, battleTimeRemaining }: TileModalAbleToDefendProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	// Найти фракцию по tile.faction_id
	const faction = factions.find(f => f.id === tile.faction_id);
	// Обрезаем длинные названия фракций (максимум 12 символов)
	const fullTeamName = faction?.name ?? t('map/tile_info/unknown');
	const teamName = fullTeamName.length > 12 ? fullTeamName.substring(0, 12) : fullTeamName;
	const ownerName = faction?.owner_name ?? t('map/tile_info/unknown');
	const territory = getLocalizedZone(tile.zone, t);
	const level = tile.level?.toString() ?? '1';
	// Таймер до конца битвы
	const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
	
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
			<TeamInfo teamName={teamName} ownerName={ownerName} top={134}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock
						bottom={0}
						left={-1}
						width={162.5}
						height={58}
						leftLabel={t('map/tile_info/territory')}
						leftValue={territory}
						rightLabel={t('map/tile_info/level')}
						rightValue={level}
						valueFontSize={isRussian ? 'calc(var(--font-size-medium) + 2px)' : undefined}
					/>
				</div>
		</TeamInfo>
		<AttackTime
			hours={timeRemaining.hours}
			minutes={timeRemaining.minutes}
			seconds={timeRemaining.seconds}
			top={62}
			left={14}
		/>
		<ProgressBarHp
			currentHp={currentHp ?? tile.hp}
			maxHp={tile.hp}
			top={300}
			left={14}
			valueFontSize={isRussian ? 'calc(var(--font-size-medium) + 2px)' : undefined}
		/>
      <Button
				text={t('map/defence/button_defend')}
				top={394}
				left={14}
				onClick={() => navigate('defence_tile')}
				palette="green"
			/>
		</ModalContainer>
	);
}
