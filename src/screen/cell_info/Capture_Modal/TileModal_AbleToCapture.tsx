import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { ModalContainer, ModalHeader, TeamInfo, InfoBlock, ProgressBarHp } from '../../../shared/widgets';
import AttackRate from './widgets/AttackRate';
import RedButton from './widgets/RedButton';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onSwitchToUnableToDefend?: () => void;
	onSwitchToDefended?: () => void;
	onSwitchToCapturing?: () => void;
}

export default function TileModal_AbleToCapture({ onClose, onSwitchToUnableToDefend, onSwitchToDefended, onSwitchToCapturing }: TileModalAbleToCaptureProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={420}>
				<ModalHeader title="Tile info" />
				
				{/* Стрелочка для перехода к UnableToDefend */}
				{onSwitchToUnableToDefend && (
					<div 
						onClick={onSwitchToUnableToDefend}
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
				)}
				
				{/* Стрелочка для перехода к Defended */}
				{onSwitchToDefended && (
					<div 
						onClick={onSwitchToDefended}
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
				)}
				
				
				<AttackRate attacksPerHour={1} top={62} left={16} />
				<TeamInfo teamName="name team" ownerName="owner name" top={98} />
				<InfoBlock 
				label="territory" 
				value="south" 
				left="calc(50% - 0.5px)" 
				top={175}
					transform="translate(calc(-50% - 81.1px), calc(-50% + 46.5px))" 
					position="left"
				/>
				<InfoBlock 
				label="level" 
				value="1" 
				left="50%" 
				top={175}
					transform="translate(calc(-50% + 81.1px), calc(-50% + 46.5px))" 
					position="right"
				/>
				<ProgressBarHp currentHp={75} maxHp={100} top={264} left={14} />
				{/* Нижняя правая стрелка для перехода к Capturing */}
				{onSwitchToCapturing && (
					<div 
						onClick={onSwitchToCapturing}
						style={{
							position: 'absolute',
						top: 64, // 50 пикселей ниже верхней правой (14 + 50)
						right: -40, // Справа, выходит за край (как верхняя правая)
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.black,
						background: '#FFD700',
							borderRadius: 8,
							border: `1px solid ${colors.black}`
						}}
					>
						→
					</div>
				)}
				
				<RedButton text="capture" top={356} left={14} width={326} height={48} />
			</ModalContainer>
	);
}
