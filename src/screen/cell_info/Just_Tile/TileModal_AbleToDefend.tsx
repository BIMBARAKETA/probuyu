import type { ReactElement } from 'react';
import { useState } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { AttackAlert, NotifyBanner, RedButton } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';
import { AttackTime } from '../../../shared/widgets/status';

interface TileModalAbleToDefendProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
}

export default function TileModal_AbleToDefend({ onClose, navigate }: TileModalAbleToDefendProps): ReactElement {
	const [showNotification, setShowNotification] = useState(true);
	
	return (
		<ModalContainer onClose={onClose} width={358} height={458} animateAppear appearDurationMs={400} title="Tile info">
			
			{/* Стрелочка для перехода к Contribute */}
        <div 
          onClick={() => navigate('contribute')}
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
			
			{/* Стрелочка для перехода к UnableToDefend */}
        <div 
          onClick={() => navigate('unable_to_defend')}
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
			<ProgressBarHp currentHp={75} maxHp={100} top={300} left={14} />
      <RedButton text="defend" top={394} left={14} onClick={() => navigate('defence_tile')} palette="green" />
		{showNotification && (
			<NotifyBanner 
				text="defence successful" 
				palette="green" 
				isVisible={showNotification}
				onClose={() => setShowNotification(false)}
			/>
		)}
		</ModalContainer>
	);
}