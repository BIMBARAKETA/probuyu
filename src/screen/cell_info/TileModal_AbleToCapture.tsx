import type { ReactElement } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';
import '../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../core/app_colors';
import { UpgradeButton } from '../../shared/buttons';
import { ModalContainer_Basic, ModalHeader, TeamInfo, InfoBlock } from '../../shared/widgets';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
}

export default function TileModal_AbleToCapture({ onClose }: TileModalAbleToCaptureProps): ReactElement {
	
	return (
		<ModalContainer_Basic onClose={onClose}>
			<ModalHeader title="Capture Tile" onClose={onClose} />
			<TeamInfo teamName="name team" ownerName="owner name" />
			<InfoBlock 
				label="territory" 
				value="south" 
				left="calc(50% - 0.5px)" 
				top={147} 
				transform="translate(calc(-50% - 81.1px), calc(-50% + 46.5px))" 
				position="left"
			/>
			<InfoBlock 
				label="level" 
				value="1" 
				left="50%" 
				top={147} 
				transform="translate(calc(-50% + 81.1px), calc(-50% + 46.5px))" 
				position="right"
			/>
			<UpgradeButton text="capture" top={238} left={14} />
		</ModalContainer_Basic>
	);
}
