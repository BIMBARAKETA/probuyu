import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import { MediumValueTextStroke, MediumValueTextFill, SmallTextStroke, SmallTextFill } from '../../../../core/text_styles';
import type { Task } from '../../../../api/tasks';
import RewardBadge from './RewardBadge';
import { ProgressBar } from '../../../../shared/widgets';
import { useTranslation } from '../../../../localization';

interface TaskCardProps {
	task: Task;
	onStartClick: (taskId: string) => void;
}

export default function TaskCard({ task, onStartClick }: TaskCardProps): ReactElement {
	const isCompleted = task.status === 'completed';
  const isSocial = task.category === 'social';
	const { t } = useTranslation();
	const progressPercent = isCompleted
		? 100
		: task.progress
			? (task.progress.current / task.progress.total) * 100
			: 0;

	return (
		<div style={{
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'center',
			alignItems: 'center',
			gap: '12px',
			padding: '8px 12px 16px',
			background: colors.blue_container,
			border: `1px solid ${colors.black}`,
			borderRadius: '8px',
			boxShadow: `0px 4px 16px 0px rgba(0, 0, 0, 0.16), inset 0px -7px 0px 0px rgba(255, 255, 255, 0.2), inset 0px -6px 0px 0px ${colors.blue_shadow}`,
			position: 'relative',
		}}>
		{/* Верхний отступ с голубым цветом - менее светлый */}
		<div style={{
			position: 'absolute',
			top: 0,
			left: 0,
			width: '100%',
			height: '8px',
			background: 'rgba(159, 204, 254, 0.15)',
			borderRadius: '8px 8px 0 0',
			pointerEvents: 'none',
		}} />
		
		{/* Shine effect - голубой полукруг сверху менее светлый */}
		<div style={{
			position: 'absolute',
			top: '8px',
			left: 0,
			width: '100%',
			height: '20px',
			background: 'rgba(159, 204, 254, 0.15)',
			borderRadius: '0 0 50% 50% / 0 0 100% 100%',
			pointerEvents: 'none',
		}} />

			{/* Task title and description */}
			<div style={{
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				width: '100%',
			}}>
				{/* Title – двухслойный ч/б, как на остальных экранах */}
				<div style={{ position: 'relative', marginBottom: 0 }}>
					<div style={{
						...MediumValueTextStroke({ fontSize: 16 }),
					} as React.CSSProperties}>
						{task.title}
					</div>
					<div style={{
						...MediumValueTextFill({ fontSize: 16 }),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{task.title}
					</div>
				</div>

				{/* Description – двухслойный синий текст, как на других экранах */}
				<div style={{ position: 'relative', marginTop: 4 }}>
					<div style={{
						...SmallTextStroke({ fontSize: 14, lineHeight: '18px' }),
					} as React.CSSProperties}>
						{task.description}
					</div>
					<div style={{
						...SmallTextFill({ fontSize: 14, lineHeight: '18px' }),
						position: 'absolute',
						top: 0,
						left: 0,
					} as React.CSSProperties}>
						{task.description}
					</div>
				</div>
			</div>

		{/* Progress bar - виджет ProgressBar, центрирован внутри карточки */}
		<div style={{
			position: 'relative',
			width: 300, // фиксированная ширина бара
			height: 16,
			marginTop: 4,
			marginLeft: 'auto',
			marginRight: 'auto',
		}}>
			<ProgressBar
				progress={Math.min(100, Math.max(0, progressPercent))}
				top={0}
				left={0}
				length={300}
				height={16}
			/>
		</div>

			{/* Separator */}
			<div style={{
				width: '100%',
				height: '1px',
				background: colors.blue_outline,
			}} />

			{/* Bottom section: Rewards + Button */}
			<div style={{
				display: 'flex',
				flexDirection: 'row',
				alignItems: 'center',
				justifyContent: 'space-between',
				width: '100%',
				gap: '12px',
			}}>
				{/* Rewards */}
				<div style={{
					display: 'flex',
					flexDirection: 'row',
					alignItems: 'center',
					gap: '6px',
					flex: 1,
				}}>
					{task.rewards.map((reward, index) => (
						<div key={index} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
							<RewardBadge type={reward.type} amount={reward.amount} />
							{index < task.rewards.length - 1 && (
								<div style={{
									fontFamily: 'Bowlby One SC, cursive, sans-serif',
									fontWeight: 400,
									fontSize: '16px',
									lineHeight: '20px',
									color: colors.white,
									textShadow: `0px 0.5px 0px ${colors.blue_font}`,
									WebkitTextStroke: `1px ${colors.black}`,
								}}>
									·
								</div>
							)}
						</div>
					))}
				</div>

			{/* Start Button */}
			<button
				onClick={() => onStartClick(task.id)}
				disabled={isCompleted || !isSocial}
				style={{
					display: 'flex',
					justifyContent: 'center',
					alignItems: 'center',
					gap: '6px',
					padding: '8px 20px',
					background: 'linear-gradient(180deg, rgba(0, 120, 253, 1) 17%, rgba(1, 74, 203, 1) 100%)',
					border: `1px solid ${colors.black}`,
					borderRadius: '8px',
					boxShadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(3, 58, 152, 1)',
					cursor: (isCompleted || !isSocial) ? 'not-allowed' : 'pointer',
					position: 'relative',
					overflow: 'hidden',
					opacity: (isCompleted || !isSocial) ? 0.45 : 1,
				}}
			>
			{/* Shine effect - привязан к размеру кнопки, отображается всегда */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: 0,
				width: '100%',
				height: '20px',
				background: 'rgba(255, 255, 255, 0.32)',
				opacity: 0.6,
				pointerEvents: 'none',
				borderRadius: '8px 8px 0 0',
			}} />

					{/* Button text */}
					<span style={{
						fontFamily: 'Bowlby One SC, cursive, sans-serif',
						fontWeight: 400,
						fontSize: '16px',
						lineHeight: '20px',
						color: colors.white,
						textShadow: `0px 0.5px 0px ${colors.black}`,
						WebkitTextStroke: `1px ${colors.black}`,
						zIndex: 1,
					}}>
						{isCompleted ? t('footer_menu/tasks/button/done') : t('footer_menu/tasks/button/start')}
					</span>
				</button>
			</div>
		</div>
	);
}

