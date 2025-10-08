import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { ModalContainer } from '../../../shared/widgets/containers';
import { Selector } from '../../../shared/widgets';

interface TileModalTestProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test') => void;
}

export default function TileModal_Test({ onClose }: TileModalTestProps): ReactElement {
	return (
		<ModalContainer onClose={onClose} width={358} height={302} animateAppear appearDurationMs={400} title="Test modal">
			
		{/* Текст "attack" над селектором */}
		<div style={{
			position: 'absolute',
			top: 'calc(15% + 20px - 16px)',
			left: 104,
			fontFamily: 'Bowlby One SC, cursive, sans-serif',
			fontWeight: 400,
			fontSize: 12,
			lineHeight: '12px',
			letterSpacing: '0px',
			color: '#9fccfe',
		}}>
			attack
		</div>
		
		<Selector 
			text="all levels"
			top="calc(15% + 20px)"
			left={104}
			width={150}
			height={44}
		/>
			
		</ModalContainer>
	);
}

