import type { ReactElement } from 'react';
import type { ApiTile } from '../../api/map';
import type { Role } from '../map/MapScreen';
import '../../core/fonts';
import { ModalContainer } from '../../shared/widgets/containers';
import { Selector } from '../../shared/widgets';

interface TileModalTestProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test') => void;
}

export default function TileModal_Test({ onClose }: TileModalTestProps): ReactElement {
	return (
		<ModalContainer onClose={onClose} width={358} height={302} animateAppear appearDurationMs={400} title="Test modal">
			
		<Selector 
			text="all levels"
			label="attack"
			top="calc(15% + 20px)"
			left={104}
			width={150}
			height={44}
		/>
			
		</ModalContainer>
	);
}

