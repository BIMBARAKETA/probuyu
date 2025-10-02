import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { GreenButton } from '../../../shared/buttons';
import { ModalContainer, ModalHeader, TeamInfo, InfoBlock } from '../../../shared/widgets';

interface TileModalTileInfoProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onSwitchToContribute?: () => void;
	onOpenUpgrade?: () => void;
	onOpenDonation?: () => void;
}

export default function TileModal_TileInfo({ onClose, onSwitchToContribute, onOpenUpgrade, onOpenDonation }: TileModalTileInfoProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={302}>
			<ModalHeader title="Tile info" />
			
			{/* Стрелочка для перехода к Contribute (синяя) */}
			{onSwitchToContribute && (
				<div 
					onClick={onSwitchToContribute}
					style={{
						position: 'absolute',
						top: 14,
						right: -40,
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
			
			{/* Стрелочка для перехода к Donation (желтая) */}
			{onOpenDonation && (
				<div 
					onClick={onOpenDonation}
					style={{
						position: 'absolute',
						top: 50, // Прям под синей стрелкой (14 + 36 = 50, без отступа)
						right: -40, // Та же позиция по горизонтали что и синяя стрелка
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
			<GreenButton text="upgrade" top={238} left={14} onClick={onOpenUpgrade} />
		</ModalContainer>
	);
}
