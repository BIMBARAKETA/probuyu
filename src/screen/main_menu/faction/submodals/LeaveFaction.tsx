import type { ReactElement } from 'react';
import type { ApiTile } from '../../../../api/map';
import type { Role } from '../../../map/MapScreen';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../../core/text_styles';
import { useTranslation } from '../../../../localization';

interface LeaveFactionProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task' | 'faction_list' | 'join_faction' | 'leave_faction') => void;
	factionName?: string;
	onLeave: () => void;
}

export default function LeaveFaction({ onClose, onLeave }: LeaveFactionProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';

	const handleLeave = () => {
		onLeave();
		onClose();
	};

	return (
		<ModalContainer
			width={358}
			height={190}
			title={t('footer_menu/faction/leave_modal/title')}
			onClose={onClose}
			showCloseButton={false}
			animateAppear={true}
		>
			{/* Текст предупреждения */}
			<div style={{
				position: 'absolute',
				top: 66,
				left: 16,
				right: 16,
			}}>
				<div style={{ position: 'relative', width: '100%' }}>
					{/* Контур */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: isRussian ? 12 : 14,
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						whiteSpace: 'normal',
						wordBreak: 'break-word',
						lineHeight: isRussian ? '16px' : '18px',
					} as React.CSSProperties}>
						{t('footer_menu/faction/leave_modal/text')}
					</div>
					{/* Заливка */}
					<div style={{
						...MediumValueTextFill(),
						fontSize: isRussian ? 12 : 14,
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						whiteSpace: 'normal',
						wordBreak: 'break-word',
						lineHeight: isRussian ? '16px' : '18px',
					} as React.CSSProperties}>
						{t('footer_menu/faction/leave_modal/text')}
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
					text={t('footer_menu/faction/leave_modal/cancel')}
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
					text={t('footer_menu/faction/leave_modal/leave')}
					width={159}
					height={44}
					palette="red"
					onClick={handleLeave}
				/>
			</div>
		</ModalContainer>
	);
}

