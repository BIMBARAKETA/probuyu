import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import LightEffect from '../../../shared/widgets/LightEffect';

interface TileModalTestProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test') => void;
}

export default function TileModal_Test({ onClose, navigate }: TileModalTestProps): ReactElement {
	return (
		<ModalContainer onClose={onClose} width={358} height={302} animateAppear appearDurationMs={400} title="Test modal">
			
			<LightEffect 
				size={225}
				top={38.5}
				left={66.5}
				animate={true}
			/>
			
		</ModalContainer>
	);
}

