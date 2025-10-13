import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import background from '../../../assets/main_menu/menu_background.png';
import NavigationBar from '../../../shared/widgets/NavigationBar';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import MainMenuFooter, { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SegmentControl from './widgets/SegmentControl';
import TaskCard from './widgets/TaskCard';
import { tasksApi, type TaskCategory, type Task } from '../../../api/tasks';

interface TasksScreenProps {
	onBackClick?: () => void;
}

export default function TasksScreen({ onBackClick }: TasksScreenProps = {}): ReactElement {
	const [activeNavItem, setActiveNavItem] = useState<NavItemKey>('FACTION');
	const [activeSegment, setActiveSegment] = useState<TaskCategory>('social');
	const [tasks, setTasks] = useState<Task[]>([]);
	const [completedCount, setCompletedCount] = useState(0);
	const [totalCount, setTotalCount] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Загрузка задач при монтировании и при смене категории
	useEffect(() => {
		loadTasks();
	}, [activeSegment]);

	const loadTasks = async () => {
		try {
			setLoading(true);
			setError(null);
			
			const result = await tasksApi.getTasksWithStatus(activeSegment);
			
			setTasks(result.tasks);
			setCompletedCount(result.completed);
			setTotalCount(result.total);
		} catch (err) {
			console.error('Failed to load tasks:', err);
			const errorMessage = err instanceof Error ? err.message : 'Failed to load tasks';
			
			// Специальная обработка для случая "не в фракции"
			if (errorMessage.includes('Not in faction')) {
				setError('You need to join a faction to view tasks');
			} else if (errorMessage.includes('No auth token')) {
				setError('Please login to view tasks');
			} else {
				setError(errorMessage);
			}
			
			// Очищаем задачи при ошибке
			setTasks([]);
			setCompletedCount(0);
			setTotalCount(0);
		} finally {
			setLoading(false);
		}
	};

	const handleNavigate = (item: NavItemKey) => {
		console.log('Navigate to:', item);
		setActiveNavItem(item);
		// TODO: Implement navigation logic
	};

	const handleStartTask = (taskId: string) => {
		console.log('Start task:', taskId);
		// TODO: Implement task start logic
	};

	const handleRefreshTasks = () => {
		console.log('Refresh tasks');
		loadTasks();
	};

	const handleCloseClick = () => {
		console.log('Close clicked');
		if (onBackClick) {
			onBackClick();
		}
	};

	return (
		<div style={{
			position: 'fixed',
			top: 0,
			left: 0,
			width: '100vw',
			height: '100vh',
			backgroundColor: colors.blue_dark_container,
			background: `url(${background}) repeat`,
			backgroundSize: 'contain',
			display: 'flex',
			flexDirection: 'column',
			overflow: 'hidden',
		}}>
			{/* Top Section with Navigation and Header - transparent to show background */}
			<div style={{
				width: '100%',
				paddingBottom: '24px',
			}}>
				{/* Navigation Bar (Status Bar + Close/Menu buttons) */}
				<NavigationBar 
					onCloseClick={handleCloseClick}
					onMenuClick={() => console.log('Menu clicked')}
				/>

				{/* User Profile Header */}
				<UserProfileHeader 
					username="WeErsreew-1"
					level={26}
					currencies={[
						{ icon: currencyIcons.icon1, amount: 170, type: 'xp' },
						{ icon: currencyIcons.icon2, amount: 276, type: 'gold' },
						{ icon: currencyIcons.icon3, amount: 2100, type: 'other' },
					]}
				/>
			</div>

		{/* Title Header "Tasks" */}
		<div style={{
			width: '100%',
			height: '64px',
			background: 'linear-gradient(180deg, rgba(0, 120, 253, 1) 17%, rgba(1, 74, 203, 1) 100%)',
			boxShadow: '0px 4px 25px 0px rgba(0, 0, 0, 0.25), inset 0px -4px 6px 0px rgba(255, 255, 255, 0.25), inset 0px 4px 6px 0px rgba(255, 255, 255, 0.25), inset 0px -2px 1px 0px rgba(255, 255, 255, 0.25), inset 0px 2px 1px 0px rgba(255, 255, 255, 0.25)',
			position: 'relative',
		}}>
		{/* Верхний отступ того же цвета что и полукруг - увеличен */}
		<div style={{
			position: 'absolute',
			top: 0,
			left: 0,
			width: '100%',
			height: '14px',
			background: 'rgba(159, 204, 254, 0.3)',
			pointerEvents: 'none',
		}} />
		
		{/* Shine effect - полукруг сдвинут ниже */}
		<div style={{
			position: 'absolute',
			top: '14px',
			left: 0,
			width: '100%',
			height: '12px',
			background: 'rgba(159, 204, 254, 0.3)',
			borderRadius: '0 0 50% 50% / 0 0 100% 100%',
			pointerEvents: 'none',
		}} />

		{/* Group 7 - container с относительной шириной */}
		<div style={{
			position: 'absolute',
			top: '8px',
			left: '50%',
			transform: 'translateX(-50%)',
			width: '76.76%',
			height: '48px',
			borderRadius: '2.18px',
		}}>
			{/* Убрали внешний прямоугольник, оставляем только внутренний шеврон */}

		{/* Inner chevron - еще больше в высоту, полностью привязан к размеру контейнера */}
		<div style={{
			position: 'absolute',
			top: '1px',
			left: '1%',
			width: '98%',
			height: '46px',
			background: 'linear-gradient(180deg, rgba(3, 60, 160, 1) 0%, rgba(4, 71, 190, 1) 100%)',
			clipPath: 'polygon(3% 0%, 97% 0%, 100% 50%, 97% 100%, 3% 100%, 0% 50%)',
			boxShadow: 'inset -1.09px 3.27px 0px 0px rgba(0, 0, 0, 0.12)',
			zIndex: 1,
		}} />

				{/* Title text */}
				<div style={{
					position: 'absolute',
					top: '8px',
					left: 'calc(50% - 49.5px)',
					width: '99px',
					height: '32px',
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '30px',
					lineHeight: '32px',
					textAlign: 'center',
					color: colors.white,
					textShadow: `0px 1px 0px ${colors.black}`,
					WebkitTextStroke: `1px ${colors.black}`,
					zIndex: 2,
				}}>
					Tasks
				</div>
			</div>
		</div>

		{/* Main Content Area with dark blue background */}
		<div style={{
			flex: 1,
			overflowY: 'auto',
			padding: '24px 16px',
			paddingBottom: '220px', // Space for button + footer
			display: 'flex',
			flexDirection: 'column',
			gap: '24px',
			backgroundColor: colors.blue_dark_container,
		}}>
				{/* Segment Control */}
				<SegmentControl 
					activeSegment={activeSegment}
					onSegmentChange={setActiveSegment}
				/>

			{/* Progress Text and Task Cards Container */}
			<div style={{
				display: 'flex',
				flexDirection: 'column',
				gap: '4px',
			}}>
				{/* Progress Text */}
				<div style={{
					fontFamily: 'Bowlby One SC, cursive, sans-serif',
					fontWeight: 400,
					fontSize: '18px',
					lineHeight: '22px',
					color: colors.white,
					textShadow: `0px 0.5px 0px ${colors.black}`,
					WebkitTextStroke: `1px ${colors.black}`,
				}}>
					Daily Tasks: {completedCount}/{totalCount}
				</div>

				{/* Task Cards / Loading / Error States */}
				<div style={{
					display: 'flex',
					flexDirection: 'column',
					gap: '12px',
				}}>
					{loading && (
						<div style={{
							padding: '40px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: '16px',
							color: colors.white,
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `1px ${colors.black}`,
						}}>
							Loading tasks...
						</div>
					)}

					{error && !loading && (
						<div style={{
							padding: '40px 20px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: '14px',
							color: '#ff6b6b',
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `0.5px ${colors.black}`,
							background: colors.blue_container,
							border: `1px solid ${colors.black}`,
							borderRadius: '8px',
						}}>
							{error}
						</div>
					)}

					{!loading && !error && tasks.length === 0 && (
						<div style={{
							padding: '40px 20px',
							textAlign: 'center',
							fontFamily: 'Bowlby One SC, cursive, sans-serif',
							fontSize: '16px',
							color: colors.white,
							textShadow: `0px 1px 0px ${colors.black}`,
							WebkitTextStroke: `1px ${colors.black}`,
						}}>
							No tasks available
						</div>
					)}

					{!loading && !error && tasks.map((task) => (
						<TaskCard 
							key={task.id}
							task={task}
							onStartClick={handleStartTask}
						/>
					))}
				</div>
			</div>
		</div>

			{/* Fixed Bottom Section */}
			<div style={{
				position: 'fixed',
				bottom: 0,
				left: 0,
				width: '100%',
				display: 'flex',
				flexDirection: 'column',
				zIndex: 100,
			}}>
				{/* Separator */}
				<div style={{
					width: '100%',
					height: '1px',
					background: colors.blue_divider,
				}} />

				{/* Refresh Button Container */}
				<div style={{
					display: 'flex',
					padding: '12px 16px',
					background: colors.blue_panel,
					boxShadow: '0px -4px 24px 0px rgba(0, 0, 0, 0.32)',
				}}>
					<button
						onClick={handleRefreshTasks}
						style={{
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
							gap: '8px',
							padding: '8px 16px',
							width: '100%',
							height: '44px',
							background: 'linear-gradient(180deg, rgba(179, 253, 9, 1) 25%, rgba(156, 223, 2, 1) 100%)',
							border: `1px solid ${colors.black}`,
							borderRadius: '8px',
							boxShadow: 'inset 0px -5px 0px 0px rgba(255, 255, 255, 0.5), inset 0px -4px 0px 0px rgba(92, 132, 1, 1)',
							cursor: 'pointer',
							position: 'relative',
							overflow: 'hidden',
						}}
					>
						{/* Shine effect */}
						<div style={{
							position: 'absolute',
							top: 0,
							left: '-7px',
							width: '370px',
							height: '24.44px',
							background: 'rgba(255, 255, 255, 0.32)',
							pointerEvents: 'none',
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
							Refresh Task
						</span>
					</button>
				</div>

				{/* Bottom Navigation Bar */}
				<MainMenuFooter 
					activeItem={activeNavItem} 
					onNavigate={handleNavigate}
					disableFixedPosition={true}
				/>
			</div>
		</div>
	);
}

