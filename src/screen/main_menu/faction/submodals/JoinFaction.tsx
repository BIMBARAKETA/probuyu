import type { ReactElement } from 'react';
import type { ApiTile } from '../../../../api/map';
import type { Role } from '../../../map/MapScreen';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { colors } from '../../../../core/app_colors';
import { MediumValueTextFill } from '../../../../core/text_styles';

interface JoinFactionProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'test' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task' | 'faction_list' | 'join_faction') => void;
	factionName?: string;
	onConfirm: () => void;
}

export default function JoinFaction({ onClose, onConfirm }: JoinFactionProps): ReactElement {
	const fillStyles = MediumValueTextFill();

	return (
		<ModalContainer
			width={358}
			height={190}
			title="Join a faction"
			onClose={onClose}
			showCloseButton={false}
			animateAppear={true}
		>
			{/* Главный текст */}
			<div style={{
				position: 'absolute',
				top: 52,
				left: 16,
				textAlign: 'left',
				fontFamily: fillStyles.fontFamily,
				fontWeight: fillStyles.fontWeight,
				fontSize: 14,
				lineHeight: '20px',
				color: colors.white,
				WebkitTextStroke: `2px ${colors.black}`,
				textStroke: `2px ${colors.black}`,
				paintOrder: 'stroke fill',
			} as React.CSSProperties}>
				Join a faction to fight alongside other players and contribute to its overall progress.
			</div>
			
			{/* Кнопка "cancel" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				left: 16
			}}>
				<Button
					text="cancel"
					width={157}
					height={36}
					palette="blue"
					onClick={onClose}
					zIndex={1}
				/>
			</div>
			
			{/* Кнопка "join" */}
			<div style={{
				position: 'absolute',
				bottom: 16,
				right: 16
			}}>
				<Button
					text="join"
					width={157}
					height={36}
					palette="green"
					onClick={onConfirm}
					zIndex={1}
				/>
			</div>
		</ModalContainer>
	);
}

