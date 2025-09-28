import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { GreenButton } from '../../../shared/buttons';
import { ModalContainer, ModalHeader, TeamInfo, InfoBlock } from '../../../shared/widgets';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
}

export default function TileModal_AbleToCapture({ onClose }: TileModalAbleToCaptureProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={302}>
			<ModalHeader title="Capture Tile" />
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
			<GreenButton text="capture" top={238} left={14} />
		</ModalContainer>
	);
}
