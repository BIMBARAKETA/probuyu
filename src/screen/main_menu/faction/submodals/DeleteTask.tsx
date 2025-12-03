import type { ReactElement } from 'react';
import type { ApiTile } from '../../../../api/map';
import type { Role } from '../../../map/MapScreen';
import '../../../../core/fonts';
import { ModalContainer } from '../../../../shared/widgets/containers';
import { Button } from '../../../../shared/widgets';
import { MediumValueTextStroke, MediumValueTextFill } from '../../../../core/text_styles';
import { useTranslation } from '../../../../localization';

interface DeleteTaskProps {
	tile: ApiTile;
	onClose: () => void;
	role: Role;
	navigate: (next: 'basic' | 'contribute' | 'defending' | 'unable_to_defend' | 'capture' | 'defended' | 'captured' | 'gold_contribution' | 'defence_tile' | 'upgrade' | 'donation' | 'mine_info' | 'faction' | 'faction_members_list' | 'remove_player' | 'promote_player' | 'create_task' | 'delete_task' | 'update_task') => void;
	setTasksCount: (count: number) => void;
}

export default function DeleteTask({ navigate, setTasksCount }: DeleteTaskProps): ReactElement {
	const { t, language } = useTranslation();
	const isRussian = language === 'ru';
	const taskName = t('map/faction/task_mock_title');
	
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
			title={t('map/faction/delete_task/title')}
			onClose={handleBackToFaction}
			showCloseButton={false}
			animateAppear={true}
		>
			{/* Текст предупреждения */}
			<div style={{
				position: 'absolute',
				top: 52,
				left: 16,
				width: 326,
			}}>
				<div style={{ position: 'relative' }}>
					{/* Контур */}
					<div style={{
						...MediumValueTextStroke(),
						fontSize: isRussian ? 13 : 14,
						lineHeight: isRussian ? '13px' : '14px',
						width: '100%',
						whiteSpace: 'normal',
						position: 'absolute',
						top: 0,
						left: 0,
						zIndex: 1,
					} as React.CSSProperties}>
						{t('map/faction/delete_task/text', { taskName })}
					</div>
					{/* Заливка */}
					<div style={{
						...MediumValueTextFill(),
						fontSize: isRussian ? 13 : 14,
						lineHeight: isRussian ? '13px' : '14px',
						width: '100%',
						whiteSpace: 'normal',
						position: 'relative',
						zIndex: 2,
					} as React.CSSProperties}>
						{t('map/faction/delete_task/text', { taskName })}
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
					text={t('map/faction/delete_task/button_cancel')}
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
				<Button
					text={t('map/faction/delete_task/button_delete')}
					width={159}
					height={44}
					palette="red"
					onClick={handleDelete}
				/>
			</div>
		</ModalContainer>
	);
}

