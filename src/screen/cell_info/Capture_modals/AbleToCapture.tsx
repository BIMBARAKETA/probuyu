import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts'; // Импортируем для инициализации шрифтов
import { colors } from '../../../core/app_colors';
import { TopStatText, Button } from '../../../shared/widgets';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';
import { ProgressBarHp } from '../../../shared/widgets/progress';

interface TileModalAbleToCaptureProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
  navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation') => void;
	onCapture: (tile: ApiTile) => void;
	totalDamage: number;
}

export default function TileModal_AbleToCapture({ onClose, navigate, tile, onCapture, totalDamage }: TileModalAbleToCaptureProps): ReactElement {
	
	return (
        <ModalContainer onClose={onClose} width={358} height={420} animateAppear appearDurationMs={400} title="Tile info">
				
                {/* Стрелочка для перехода к UnableToDefend */}
                    <div 
                        onClick={() => navigate('unable_to_defend')}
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
				
                {/* Стрелочка для перехода к Defended */}
                    <div 
                        onClick={() => navigate('defended')}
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
				
				
				<TopStatText text={`attack 1 tiles per hour`} top={62} left={16} />
				<TeamInfo teamName="name team" ownerName="owner name" top={98}>
					<div style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
						<InfoBlock bottom={0} left={-1} width={162.5} height={58} leftLabel="territory" leftValue="south" rightLabel="level" rightValue="1" />
					</div>
				</TeamInfo>
				<ProgressBarHp currentHp={tile.hp - totalDamage} maxHp={tile.hp} totalDamage={totalDamage} top={264} left={14} />
                
                <Button text="capture" top={356} left={14} width={326} height={48} onClick={() => navigate('captured')} />
			</ModalContainer>
	);
}
