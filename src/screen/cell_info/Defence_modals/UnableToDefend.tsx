import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { AttackAlert, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { AttackTime } from '../../../shared/widgets/status';
import { NotifyBanner, ButtonMaskOverlay } from '../../../shared/widgets';
import React from 'react';
import { useTranslation } from '../../../localization';

interface TileModalUnableToDefendProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	yourDefense?: number;
	totalDefense?: number;
}

export default function TileModal_UnableToDefend({ tile, onClose, yourDefense, totalDefense }: TileModalUnableToDefendProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	const [isMaskActive, setIsMaskActive] = React.useState(false);
	const [isNotifyVisible, setIsNotifyVisible] = React.useState(false);

	const handleButtonClick = () => {
		// Запуск маски
		setIsMaskActive(true);
		// Показ уведомления
		setIsNotifyVisible(true);
		// Скрыть уведомление спустя время и поднять маску
		setTimeout(() => {
			setIsNotifyVisible(false);
		}, 1800);
		setTimeout(() => {
			setIsMaskActive(false);
		}, 2000);
	};

	const titleFontSize = isRussian ? 'calc(var(--font-size-title) + 4px)' : undefined;

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={458}
			animateAppear
			appearDurationMs={400}
			title={t('map/defence/unable_to_defend_title')}
			titleFontSize={titleFontSize}
		>
			
			{/* Стрелочки перехода убраны по требованию */}
			
			<AttackAlert top={98} left={14} />
			<AttackTime hours={0} minutes={30} seconds={31} top={62} left={14} />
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
			<NotifyBanner 
				text={t('map/defence/captured_by_faction')}
				palette="red" 
				isVisible={isNotifyVisible}
				onClose={() => setIsNotifyVisible(false)}
			/>
			<Button
				text={t('map/defence/button_defend')}
				top={394}
				left={14}
				onClick={handleButtonClick}
				palette="green"
			/>
			<ButtonMaskOverlay top={394} left={14} width={326} height={48} isVisible={isMaskActive} />
		</ModalContainer>
	);
}
