import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { RedButton } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { GoalProgress } from '../../../shared/widgets/progress';

interface TileModalContributeProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
}

export default function TileModal_Contribute({ onClose, navigate }: TileModalContributeProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={372} animateAppear appearDurationMs={400} title="Contribute to Tile">
			
			{/* Стрелочка для перехода к Basic */}
        <div 
          onClick={() => navigate('basic')}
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
			
			{/* Стрелочка для перехода к Defending */}
        <div 
          onClick={() => navigate('defending')}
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
			
			<TeamInfo teamName="name team" ownerName="owner name">
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue="south" rightLabel="level" rightValue="1" />
				</div>
			</TeamInfo>
			<GoalProgress current={100} max={1000} top={234} left={14} />
      <RedButton 
				text="Contribute gold" 
				top={308} 
				left={14} 
        onClick={() => navigate('gold_contribution')}
				palette="green"
			/>
		</ModalContainer>
	);
}
