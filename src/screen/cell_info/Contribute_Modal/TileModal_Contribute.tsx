import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { GreenButton } from '../../../shared/buttons';
import { ModalContainer, ModalHeader, TeamInfo, InfoBlock } from '../../../shared/widgets';
import ProgressBarGoal from './widgets/ProgressBarGoal';

interface TileModalContributeProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onSwitchToBasic?: () => void;
	onSwitchToDefending?: () => void;
	onOpenGoldContribution?: () => void;
}

export default function TileModal_Contribute({ onClose, onSwitchToBasic, onSwitchToDefending, onOpenGoldContribution }: TileModalContributeProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={372}>
			<ModalHeader title="Contribute to Tile" />
			
			{/* Стрелочка для перехода к Basic */}
			{onSwitchToBasic && (
				<div 
					onClick={onSwitchToBasic}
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
			
			{/* Стрелочка для перехода к Defending */}
			{onSwitchToDefending && (
				<div 
					onClick={onSwitchToDefending}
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
			<ProgressBarGoal currentGoal={100} maxGoal={1000} top={234} left={14} />
			<GreenButton 
				text="Contribute gold" 
				top={308} 
				left={14} 
				onClick={onOpenGoldContribution}
			/>
		</ModalContainer>
	);
}
