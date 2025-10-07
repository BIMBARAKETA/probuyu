import type { ReactElement } from 'react';
import type { ApiTile } from '../../../api/map';
import type { Role } from '../../map/MapScreen';
import '../../../core/fonts';
import { colors } from '../../../core/app_colors';
import { ModalContainer } from '../../../shared/widgets/containers';
import { TeamInfo, InfoBlock } from '../../../shared/widgets/info';

interface TileModalFactionProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction') => void;
}

export default function TileModal_Faction({ onClose, navigate }: TileModalFactionProps): ReactElement {
	return (
		<ModalContainer onClose={onClose} width={358} height={600} animateAppear appearDurationMs={400} title="Faction">
			
			{/* Невидимый контейнер со скроллингом */}
			<div style={{
				position: 'absolute',
				top: 62,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 358,
				height: 540,
				overflowY: 'auto',
				overflowX: 'hidden',
				// Прячем scrollbar
				scrollbarWidth: 'none', // Firefox
				msOverflowStyle: 'none', // IE/Edge
			}}>
				{/* Скрыть scrollbar для webkit браузеров */}
				<style>{`
					div::-webkit-scrollbar {
						display: none;
					}
				`}</style>
				
				{/* Контент */}
				<TeamInfo 
					teamName="Team Name" 
					ownerName="Owner Name"
					top={16}
					width={326}
					height={304}
				>
					{/* InfoBlock на TeamInfo */}
					<InfoBlock
						top={94}
						left={0}
						width={162.5}
						height={58}
						leftLabel="territory"
						leftValue="south"
						rightLabel="level"
						rightValue="1"
						borderRadius={0}
					/>
					
					{/* Дополнительный прямоугольник */}
					<div style={{
						position: 'absolute',
						bottom: 0,
						left: '50%',
						transform: 'translateX(-50%)',
						width: 326,
						height: 157,
						background: colors.blue_container,
						boxShadow: `inset 0 -6px 0 ${colors.blue_shadow}, inset 0 -7px 0 ${colors.blue_outline}`,
						borderRadius: '0 0 12px 12px',
						zIndex: 46,
					}}>
						{/* Вертикальная линия */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 1,
							height: 7,
							background: colors.blue_outline,
						}} />
						
						{/* Горизонтальная линия */}
						<div style={{
							position: 'absolute',
							top: 7,
							left: 0,
							width: '100%',
							height: 1,
							background: colors.blue_outline,
						}} />
						
						{/* Внутренний прямоугольник */}
						<div style={{
							position: 'absolute',
							top: 12,
							left: '50%',
							transform: 'translateX(-50%)',
							width: 302,
							height: 122,
							background: colors.blue_dark_container,
							boxShadow: 'inset 0 4px 0 rgba(0, 0, 0, 0.25)',
							borderRadius: 8,
						}} />
					</div>
				</TeamInfo>
				
			</div>
			
		</ModalContainer>
	);
}

