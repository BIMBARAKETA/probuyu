import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
// import { colors } from '../../../core/app_colors';
import { AttackAlert, NotifyBanner } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { DetailedInfoWidget } from '../../../shared/widgets/info';
import { AttackTime } from '../../../shared/widgets/status';
import { Button } from '../../../shared/widgets';
import { useTranslation } from '../../../localization';

interface TileModalDefendedProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'foreign_tile_info') => void;
	yourDefense?: number;
	totalDefense?: number;
}

export default function TileModal_Defended({ tile, onClose, yourDefense, totalDefense }: TileModalDefendedProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	const [showNotification, setShowNotification] = useState(false);
	const [isAnimating, setIsAnimating] = useState(false);

	const handleDefendClick = () => {
		if (isAnimating) return; // Предотвращаем повторные клики во время анимации
		
		setIsAnimating(true);
		setShowNotification(true);
		
		// Скрываем уведомление через 3 секунды
		setTimeout(() => {
			setShowNotification(false);
			setTimeout(() => {
				setIsAnimating(false);
			}, 2000); // Увеличено время ожидания для полной анимации (dropping + exiting)
		}, 3000);
	};

	const titleFontSize = isRussian ? 'calc(var(--font-size-title) - 2px)' : undefined;

	return (
		<ModalContainer
			onClose={onClose}
			width={358}
			height={458}
			animateAppear
			appearDurationMs={400}
			title={t('map/defence/defended_title')}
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
			
		{/* Анимированное уведомление */}
		{showNotification && (
			<NotifyBanner 
				text={t('map/defence/defence_success')}
				palette="green" 
				isVisible={showNotification}
				onClose={() => setShowNotification(false)}
			/>
		)}
			
			{/* Кнопка с анимацией уведомления */}
			<Button 
				text={t('map/defence/button_defend')}
				onClick={handleDefendClick}
				top={394} 
				left={14} 
				width={326} 
				height={48}
				palette="green"
			/>
		</ModalContainer>
	);
}
