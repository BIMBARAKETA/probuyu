import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { GreenButton } from '../../../shared/buttons';
import { ModalContainer, ModalHeader, TeamInfo, InfoBlock, ProgressBarHp, AttackAlert, AttackTime } from '../../../shared/widgets';
import ContributedNotify from './widgets/ContributedNotify';
import ButtonBlur from './widgets/ButtonBlur';

interface TileModalUnableToDefendProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	onSwitchToDefending?: () => void;
	onSwitchToCapture?: () => void;
}

export default function TileModal_UnableToDefend({ onClose, onSwitchToDefending, onSwitchToCapture }: TileModalUnableToDefendProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={458}>
			<ModalHeader title="Tile info" />
			
			{/* Стрелочка для перехода к Defending */}
			{onSwitchToDefending && (
				<div 
					onClick={onSwitchToDefending}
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
			
			{/* Стрелочка для перехода к Capture */}
			{onSwitchToCapture && (
				<div 
					onClick={onSwitchToCapture}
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
			
			<AttackAlert top={98} left={14} />
			<AttackTime hours={0} minutes={30} seconds={31} top={62} left={14} />
			<TeamInfo teamName="name team" ownerName="owner name" top={134} />
			<InfoBlock 
				label="territory" 
				value="south" 
				left="calc(50% - 0.5px)" 
				top={211} 
				transform="translate(calc(-50% - 81.1px), calc(-50% + 46.5px))" 
				position="left"
			/>
			<InfoBlock 
				label="level" 
				value="1" 
				left="50%" 
				top={211} 
				transform="translate(calc(-50% + 81.1px), calc(-50% + 46.5px))" 
				position="right"
			/>
			<ProgressBarHp currentHp={0} maxHp={100} top={300} left={14} />
			<ContributedNotify text="captured by fraction" />
			<GreenButton text="defend" top={394} left={14} />
			<ButtonBlur top={394} left={14} />
		</ModalContainer>
	);
}