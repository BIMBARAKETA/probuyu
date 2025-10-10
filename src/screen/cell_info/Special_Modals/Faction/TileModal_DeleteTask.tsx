import type { ReactElement } from 'react';
import type { ApiTile } from '../../../../api/map';
import type { Role } from '../../../map/MapScreen';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { RedButton } from '../../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../../core/text_styles';

interface TileModalDeleteTaskProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task') => void;
	setTasksCount: (count: number) => void;
}

export default function TileModal_DeleteTask({ navigate, setTasksCount }: TileModalDeleteTaskProps): ReactElement {
	const handleBackToFaction = () => {
		navigate('faction');
	};
	
	const handleDelete = () => {
		setTasksCount(0);
		navigate('faction');
	};

	return (
		<ModalContainer
			width={358}
			height={190}
			title="delete task"
			onClose={handleBackToFaction}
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
						Are you sure you want to delete the task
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
						Are you sure you want to delete the task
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
						"Attack faction"? This action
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
						"Attack faction"? This action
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
						cannot be undone.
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
						cannot be undone.
					</div>
				</div>
			</div>
			
			{/* Кнопка "cancel" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 16
			}}>
				<RedButton
					text="cancel"
					width={159}
					height={44}
					palette="blue"
					onClick={handleBackToFaction}
				/>
			</div>
			
			{/* Кнопка "delete" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				right: 16
			}}>
				<RedButton
					text="delete"
					width={159}
					height={44}
					palette="red"
					onClick={handleDelete}
				/>
			</div>
		</ModalContainer>
	);
}

