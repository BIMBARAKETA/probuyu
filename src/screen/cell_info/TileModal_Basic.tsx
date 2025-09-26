import type { ReactElement } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';
import '../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../core/app_colors';
import { UpgradeButton } from '../../shared/buttons';
import { ModalContainer_Basic, ModalHeader, TeamInfo, InfoBlock } from '../../shared/widgets';

interface TileModalBasicProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onSwitchToContribute?: () => void;
}

export default function TileModal_Basic({ onClose, onSwitchToContribute }: TileModalBasicProps): ReactElement {
	
	return (
		<ModalContainer_Basic onClose={onClose}>
			<ModalHeader title="Tile info" onClose={onClose} />
			
			{/* Стрелочка для перехода к Contribute */}
			{onSwitchToContribute && (
				<div 
					onClick={onSwitchToContribute}
					style={{
						position: 'absolute',
						top: 14,
						right: -40, // Еще на 100px вправо (выходит за край)
						width: 36,
						height: 36,
						cursor: 'pointer',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontSize: 20,
						color: colors.white,
						background: colors.blue5,
						borderRadius: 8,
						border: `1px solid ${colors.black}`
					}}
				>
					→
				</div>
			)}
			
			<TeamInfo teamName="name team" ownerName="owner name" />
			<InfoBlock 
				label="territory" 
				value="south" 
				left="calc(50% - 0.5px)" 
				top={145} 
				transform="translate(calc(-50% - 81.1px), calc(-50% + 46.5px))" 
				position="left"
			/>
			<InfoBlock 
				label="level" 
				value="1" 
				left="50%" 
				top={145} 
				transform="translate(calc(-50% + 81.1px), calc(-50% + 46.5px))" 
				position="right"
			/>
			<UpgradeButton text="upgrade" top={238} left={14} />
		</ModalContainer_Basic>
	);
}
