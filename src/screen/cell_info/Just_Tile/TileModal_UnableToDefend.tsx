import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { AttackAlert, RedButton } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';
import { AttackTime } from '../../../shared/widgets/status';
import { NotifyBanner, ButtonMaskOverlay } from '../../../shared/widgets';
import React from 'react';

interface TileModalUnableToDefendProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
}

export default function TileModal_UnableToDefend({ onClose, navigate }: TileModalUnableToDefendProps): ReactElement {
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

	return (
		<ModalContainer onClose={onClose} width={358} height={458} animateAppear appearDurationMs={400} title="Tile info">
			
			{/* Стрелочка для перехода к Defending */}
                <div 
                    onClick={() => navigate('defending')}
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
			
			{/* Стрелочка для перехода к Capture */}
                <div 
                    onClick={() => navigate('capture')}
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
			
			<AttackAlert top={98} left={14} />
			<TeamInfo teamName="name team" ownerName="owner name" top={134}>
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue="south" rightLabel="level" rightValue="1" />
				</div>
			</TeamInfo>
			<AttackTime hours={0} minutes={30} seconds={31} top={62} left={14} />
			{/* Оборачиваем HP бар, чтобы гарантировать z-index выше маски */}
			<div style={{ position: 'absolute', top: 300, left: 14, zIndex: 20 }}>
				<ProgressBarHp currentHp={0} maxHp={100} top={0} left={0} />
			</div>
			<NotifyBanner 
			text="captured by fraction" 
			palette="red" 
			isVisible={isNotifyVisible}
			onClose={() => setIsNotifyVisible(false)}
		/>
			<RedButton text="defend" top={394} left={14} onClick={handleButtonClick} palette="green" />
			<ButtonMaskOverlay top={394} left={14} width={326} height={48} isVisible={isMaskActive} />
		</ModalContainer>
	);
}