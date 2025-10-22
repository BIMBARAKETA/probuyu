import type { ReactElement } from 'react';
import type { ApiTile } from '../../../../api/map';
import type { Role } from '../../../map/MapScreen';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../../core/text_styles';

interface LeaveFactionProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task' | 'faction_list' | 'join_faction' | 'leave_faction') => void;
	factionName?: string;
	onLeave: () => void;
}

export default function LeaveFaction({ onClose, onLeave }: LeaveFactionProps): ReactElement {
	const handleLeave = () => {
		onLeave();
		onClose();
	};

	return (
		<ModalContainer
			width={358}
			height={190}
			title="leave faction"
			onClose={onClose}
			showCloseButton={false}
			animateAppear={true}
		>
			{/* Текст предупреждения */}
			<div style={{
				position: 'absolute',
				top: 52,
				left: 16
			}}>
				{/* Строка 1 */}
				<div style={{ position: 'relative', height: 24, marginBottom: -6 }}>
					{/* Контур */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 14,
						position: 'absolute',
						top: 0,
						left: 0,
						whiteSpace: 'nowrap'
					} as React.CSSProperties}>
						Step away from your current faction.
					</div>
					{/* Заливка */}
					<div style={{
						...MediumValueTextFill(),
						fontSize: 14,
						position: 'absolute',
						top: 0,
						left: 0,
						whiteSpace: 'nowrap'
					} as React.CSSProperties}>
						Step away from your current faction.
					</div>
				</div>
				
				{/* Строка 2 */}
				<div style={{ position: 'relative', height: 24, marginBottom: -6 }}>
					{/* Контур */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 14,
						position: 'absolute',
						top: 0,
						left: 0,
						whiteSpace: 'nowrap'
					} as React.CSSProperties}>
						You'll be able to join another after 24
					</div>
					{/* Заливка */}
					<div style={{
						...MediumValueTextFill(),
						fontSize: 14,
						position: 'absolute',
						top: 0,
						left: 0,
						whiteSpace: 'nowrap'
					} as React.CSSProperties}>
						You'll be able to join another after 24
					</div>
				</div>
				
				{/* Строка 3 */}
				<div style={{ position: 'relative', height: 24 }}>
					{/* Контур */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: 14,
						position: 'absolute',
						top: 0,
						left: 0,
						whiteSpace: 'nowrap'
					} as React.CSSProperties}>
						hours.
					</div>
					{/* Заливка */}
					<div style={{
						...MediumValueTextFill(),
						fontSize: 14,
						position: 'absolute',
						top: 0,
						left: 0,
						whiteSpace: 'nowrap'
					} as React.CSSProperties}>
						hours.
					</div>
				</div>
			</div>
			
			{/* Кнопка "cancel" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 16
			}}>
				<Button
					text="cancel"
					width={159}
					height={44}
					palette="blue"
					onClick={onClose}
				/>
			</div>
			
			{/* Кнопка "leave" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				right: 16
			}}>
				<Button
					text="leave"
					width={159}
					height={44}
					palette="red"
					onClick={handleLeave}
				/>
			</div>
		</ModalContainer>
	);
}

