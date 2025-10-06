import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { RedButton } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';

interface TileModalTileInfoProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
}

export default function TileModal_TileInfo({ onClose, navigate }: TileModalTileInfoProps): ReactElement {
	
	return (
		<ModalContainer onClose={onClose} width={358} height={302} animateAppear appearDurationMs={400} title="Tile info">
			
			{/* Стрелочка для перехода к Contribute (синяя) */}
            {
                <div 
                    onClick={() => navigate('contribute')}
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
            }
			
			{/* Стрелочка для перехода к Donation (желтая) */}
            {
                <div 
                    onClick={() => navigate('donation')}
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
            }

			{/* Красная стрелка (All Widgets) удалена */}
			
			<TeamInfo teamName="name team" ownerName="owner name">
				<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
					<InfoBlock bottom={0} left={0} width={162.5} height={58} leftLabel="territory" leftValue="south" rightLabel="level" rightValue="1" />
				</div>
			</TeamInfo>
            <RedButton text="upgrade" top={238} left={14} onClick={() => navigate('upgrade')} palette="green" />
		</ModalContainer>
	);
}
