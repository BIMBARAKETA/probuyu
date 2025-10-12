import type { ReactElement } from 'react';
import { colors } from '../../../../core/app_colors';
import type { Task } from '../../../../mock/tasks';
import RewardBadge from './RewardBadge';

interface TaskCardProps {
	task: Task;
	onStartClick: (taskId: string) => void;
}

export default function TaskCard({ task, onStartClick }: TaskCardProps): ReactElement {
	const isCompleted = task.status === 'completed';
	const isInProgress = task.status === 'in_progress';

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
			{/* Shine effect - полукруг сверху */}
			<div style={{
				position: 'absolute',
				top: 0,
				left: -1,
				width: '100%',
				height: '27px',
				background: 'radial-gradient(ellipse 100% 60% at 50% 0%, rgba(255, 255, 255, 0.26) 34%, rgba(255, 255, 255, 1) 100%)',
				opacity: 0.4,
				borderRadius: '8px 8px 0 0',
				pointerEvents: 'none',
			}} />

			{/* Task title and description */}
			<div style={{
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'center',
				width: '100%',
			}}>
				{/* Title */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '16px',
					lineHeight: '20px',
					color: colors.white,
					textShadow: `0px 1px 0px ${colors.black}`,
					WebkitTextStroke: `1px ${colors.black}`,
				}}>
					{task.title}
				</div>

				{/* Description */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '14px',
					lineHeight: '18px',
					color: colors.blue_font_outline,
					textShadow: `0px 0.5px 0px ${colors.blue_font}`,
					WebkitTextStroke: `1px ${colors.blue_font}`,
					marginTop: '4px',
				}}>
					{task.description}
				</div>
			</div>

			{/* Progress bar (if task has progress) */}
			{task.progress && (
				<div style={{
					width: '100%',
					height: '16px',
					background: 'rgba(0, 0, 0, 0.4)',
					border: `1px solid ${colors.black}`,
					borderRadius: '12px',
					boxShadow: 'inset 0px 4px 0px 0px rgba(255, 255, 255, 0.1)',
				}} />
			)}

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
					disabled={isCompleted}
					style={{
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						gap: '6px',
						padding: '8px 20px',
						background: isCompleted 
							? colors.gray2 
							: 'linear-gradient(180deg, rgba(0, 120, 253, 1) 17%, rgba(1, 74, 203, 1) 100%)',
						border: `1px solid ${colors.black}`,
						borderRadius: '8px',
						boxShadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(3, 58, 152, 1)',
						cursor: isCompleted ? 'not-allowed' : 'pointer',
						position: 'relative',
						overflow: 'hidden',
						opacity: isCompleted ? 0.5 : 1,
					}}
				>
					{/* Shine effect */}
					{!isCompleted && (
						<div style={{
							position: 'absolute',
							top: 0,
							left: '-118px',
							width: '330px',
							height: '20px',
							background: 'rgba(255, 255, 255, 0.32)',
							opacity: 0.6,
							pointerEvents: 'none',
						}} />
					)}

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
						{isCompleted ? 'Done' : isInProgress ? 'Continue' : 'Start'}
					</span>
				</button>
			</div>
		</div>
	);
}

