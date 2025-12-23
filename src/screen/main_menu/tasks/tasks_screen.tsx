import type { ReactElement } from 'react';
import { useState, useEffect } from 'react';
import { colors } from '../../../core/app_colors';
import UserProfileHeader, { currencyIcons } from '../../../shared/widgets/UserProfileHeader';
import { type NavItemKey } from '../faction/widgets/MainMenuFooter';
import SubmenuHeader from '../widgets/SubmenuHeader';
import { TabSwitcher } from '../../../shared/widgets';
import TaskCard from './widgets/TaskCard';
import { tasksApi, type TaskCategory, type Task } from '../../../api/tasks';
import type { UserProfile } from '../../../api/game';
import background from '../../../assets/main_menu/menu_background.png';
import { useTranslation } from '../../../localization';

interface TasksScreenProps {
	onBackClick?: () => void;
	onNavigate?: (item: NavItemKey) => void;
	activeMenuItem?: NavItemKey;
	userProfile?: UserProfile | null;
}

export default function TasksScreen({ onBackClick, onNavigate, activeMenuItem, userProfile }: TasksScreenProps = {}): ReactElement {
	void onBackClick;
	// const [, setActiveNavItem] = useState<NavItemKey>(activeMenuItem || 'COALITIONS');
	const [, setActiveNavItem] = useState<NavItemKey>(activeMenuItem || 'REFERRAL');
	const [activeSegment, setActiveSegment] = useState<TaskCategory>('social');
	const { t } = useTranslation();
	
	// Синхронизируем activeNavItem с activeMenuItem из пропсов
	useEffect(() => {
		if (activeMenuItem) {
			setActiveNavItem(activeMenuItem);
		}
	}, [activeMenuItem]);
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

	const _handleNavigate = (item: NavItemKey) => {
		// console.log('Navigate to:', item);
		setActiveNavItem(item);
		// Вызываем родительский колбэк навигации, если он передан
		if (onNavigate) {
			onNavigate(item);
		}
	};
	void _handleNavigate;

	const handleStartTask = async (taskId: string) => {
		// Кнопка работает только в категории SOCIAL
		if (activeSegment !== 'social') {
			return;
		}
		try {
			await tasksApi.completeTask(taskId);
			// Обновляем локально без полного рефетча
			setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: 'completed', progress: { current: 1, total: 1 } } : t));
			setCompletedCount((c) => c + 1);
		} catch (err) {
			console.error('Failed to complete task:', err);
			const errorMessage = err instanceof Error ? err.message : 'Failed to complete task';
			setError(errorMessage);
		}
	};

	return (
		<>
	{/* Синий фон сверху, чтобы перекрыть карту */}
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: colors.blue_dark_container,
		background: `url(${background}) repeat`,
		backgroundSize: 'contain',
		zIndex: 59,
	}} />
	
	{/* User Profile Header */}
	<div style={{
		position: 'fixed',
		top: 0,
		left: 0,
		right: 0,
		zIndex: 61,
		overflow: 'visible',
	}}>
		<UserProfileHeader 
			username={userProfile?.first_name || 'Player'}
			level={userProfile?.level || 1}
			avatarUrl={userProfile?.photo_url}
			currencies={[
				{ icon: currencyIcons.icon1, amount: userProfile?.attack || 0, type: 'other' },
				{ icon: currencyIcons.icon2, amount: userProfile?.defense || 0, type: 'other' },
				{ icon: currencyIcons.icon3, amount: userProfile?.gold_balance || 0, type: 'gold' },
			]}
			isUserInFaction={!!localStorage.getItem('fraction_id')}
		/>
	</div>
	
	<div style={{
		position: 'fixed',
		top: 84,
		left: 0,
		right: 0,
		bottom: 76, // место под футер, как в FactionList
		width: '100vw',
		background: colors.blue_dark_container,
		display: 'flex',
		flexDirection: 'column',
		zIndex: 60,
		overflow: 'hidden',
		borderRadius: '10px 10px 0 0',
	}}>
		<SubmenuHeader title={t('footer_menu/tasks/title')} />

		{/* Переключатель SOCIAL/GAME/FACTION */}
		<div style={{
			position: 'absolute',
			top: 88,
			left: '50%',
			transform: 'translateX(-50%)',
			zIndex: 10,
		}}>
				<TabSwitcher
					width={358}
					height={44}
					leftLabel={t('footer_menu/tasks/tabs/social')}
					rightLabel={t('footer_menu/tasks/tabs/game')}
					leftWidth={175}
					rightWidth={175}
					activeTab={activeSegment === 'social' ? 'left' : 'right'}
					onTabChange={(tab) => setActiveSegment(tab === 'left' ? 'social' : 'game')}
				/>
		</div>

		{/* CSS для скрытия скроллбара */}
		<style>{`
			.tasks-scroll-panel::-webkit-scrollbar {
				display: none;
			}
		`}</style>

		{/* Скролл-панель с контентом задач */}
		<div
			className="tasks-scroll-panel"
			style={{
				position: 'absolute',
				top: 152,
				left: '50%',
				transform: 'translateX(-50%)',
				width: 358, // фиксированная ширина, как в других модалках (Chest/Faction)
				bottom: 0, // до низа контейнера (вплотную к футеру)
				overflowY: 'auto',
				overflowX: 'hidden',
				scrollbarWidth: 'none',
				msOverflowStyle: 'none',
				padding: '0 16px',
				paddingBottom: 0,
				display: 'flex',
				flexDirection: 'column',
				gap: '12px',
				backgroundColor: colors.blue_dark_container,
			} as React.CSSProperties & { scrollbarWidth?: string; msOverflowStyle?: string }}
		>
			{/* Progress Text */}
			<div style={{
				fontFamily: 'Bowlby One SC, cursive, sans-serif',
				fontWeight: 400,
				fontSize: '18px',
				lineHeight: '22px',
				color: colors.white,
				textShadow: `0px 0.5px 0px ${colors.black}`,
				WebkitTextStroke: `1px ${colors.black}`,
				marginTop: '12px',
			}}>
				{t('footer_menu/tasks/daily_progress_title')} {completedCount}/{totalCount}
			</div>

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
							{t('footer_menu/tasks/loading')}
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
							{t('footer_menu/tasks/empty')}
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
	
	{/* Bottom Navigation Bar теперь рендерится глобально через GlobalMainMenuFooter */}
	</>
	);
}

