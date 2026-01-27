import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';

// ============================================================================
// API Types (based on backend schema)
// ============================================================================

export type ApiTaskType = 'SOCIAL' | 'GAME' | 'FACTION';
export type ApiTaskStatus = 'DONE';

export interface ApiTask {
	id: string; // UUID
	faction_id: string | null;
	title: string;
	description: string;
	type: ApiTaskType;
	gold_balance: number | null;
	talent_points: number | null;
	faction_points: number | null;
	experience: number | null;
	attack: number | null;
	defense: number | null;
	stars: number | null;
}

export interface ApiMyTask {
	task_id: string; // UUID
	status: ApiTaskStatus;
}

export interface ApiTasksResponse {
	tasks: ApiTask[];
}

export interface ApiMyTasksResponse {
	tasks: ApiMyTask[];
}

export interface ApiCompleteTaskResponse {
	/** Mirrors MyTaskResponse from backend */
	task_id: string;
	status: ApiTaskStatus;
}

// ============================================================================
// Client Types (for UI)
// ============================================================================

export type TaskCategory = 'social' | 'game' | 'faction';
export type TaskStatus = 'available' | 'completed';

export interface TaskReward {
	type: 'xp' | 'gold' | 'fp' | 'stars' | 'attack' | 'defense' | 'talent';
	amount: number;
}

export interface Task {
	id: string;
	category: TaskCategory;
	title: string;
	description: string;
	rewards: TaskReward[];
	status: TaskStatus;
	progress?: {
		current: number;
		total: number;
	};
}

// ============================================================================
// Auth Helper
// ============================================================================

const getHeaders = () => {
	const currentToken = getCurrentToken();
	// console.log(`🔑 Tasks API - Using token: ${currentToken.name} (${currentToken.description})`);
	
	return {
		'Content-Type': 'application/json',
		'Authorization': getAuthHeader(),
	};
};

// ============================================================================
// Mapping Functions
// ============================================================================

/**
 * Маппинг наград из API формата в клиентский формат
 */
function mapRewardsFromApi(task: ApiTask): TaskReward[] {
	const rewards: TaskReward[] = [];
	
	if (task.experience !== null && task.experience > 0) {
		rewards.push({ type: 'xp', amount: task.experience });
	}
	if (task.gold_balance !== null && task.gold_balance > 0) {
		rewards.push({ type: 'gold', amount: task.gold_balance });
	}
	if (task.faction_points !== null && task.faction_points > 0) {
		rewards.push({ type: 'fp', amount: task.faction_points });
	}
	if (task.stars !== null && task.stars > 0) {
		rewards.push({ type: 'stars', amount: task.stars });
	}
	if (task.attack !== null && task.attack > 0) {
		rewards.push({ type: 'attack', amount: task.attack });
	}
	if (task.defense !== null && task.defense > 0) {
		rewards.push({ type: 'defense', amount: task.defense });
	}
	if (task.talent_points !== null && task.talent_points > 0) {
		rewards.push({ type: 'talent', amount: task.talent_points });
	}
	
	return rewards;
}

/**
 * Маппинг типа задачи из API в категорию клиента
 */
function mapTaskCategory(type: ApiTaskType): TaskCategory {
	return type.toLowerCase() as TaskCategory;
}

/**
 * Маппинг задачи из API формата в клиентский формат
 */
function mapTaskFromApi(task: ApiTask, isCompleted: boolean): Task {
	return {
		id: task.id,
		category: mapTaskCategory(task.type),
		title: task.title,
		description: task.description,
		rewards: mapRewardsFromApi(task),
		status: isCompleted ? 'completed' : 'available',
		progress: isCompleted 
			? { current: 1, total: 1 }
			: { current: 0, total: 1 },
	};
}

// ============================================================================
// API Functions
// ============================================================================

/**
 * Получить все доступные задания
 * GET /api/tasks
 * 
 * @throws Error если пользователь не в фракции (400) или токен невалиден (401)
 */
async function fetchAllTasks(): Promise<ApiTasksResponse> {
	const response = await fetch(
		`${API_URL}/api/tasks`,
		{
			method: 'GET',
			headers: getHeaders(),
		}
	);

	if (!response.ok) {
		const error = await response.json().catch(() => ({ error: 'Unknown error' }));
		
		// Специальная обработка для случая, когда пользователь не в фракции
		if (response.status === 400) {
			throw new Error('Not in faction');
		}
		
		throw new Error(error.error || `HTTP ${response.status}`);
	}

	return response.json();
}

/**
 * Получить статус выполнения задач пользователя
 * GET /api/tasks/my
 * 
 * @throws Error если токен невалиден (401)
 */
async function fetchMyTasks(): Promise<ApiMyTasksResponse> {
	const response = await fetch(
		`${API_URL}/api/tasks/my`,
		{
			method: 'GET',
			headers: getHeaders(),
		}
	);

	if (!response.ok) {
		const error = await response.json().catch(() => ({ error: 'Unknown error' }));
		throw new Error(error.error || `HTTP ${response.status}`);
	}

	return response.json();
}

/**
 * Завершить SOCIAL задачу
 * POST /api/tasks/{task_id}/complete
 *
 * @throws Error для невалидного состояния (не в фракции, не SOCIAL и т.д.)
 */
async function completeTaskRequest(taskId: string): Promise<ApiCompleteTaskResponse> {
	const response = await fetch(
		`${API_URL}/api/tasks/${taskId}/complete`,
		{
			method: 'POST',
			headers: getHeaders(),
		}
	);

	if (!response.ok) {
		const error = await response.json().catch(() => ({ error: 'Unknown error' }));
		throw new Error(error.error || `HTTP ${response.status}`);
	}

	return response.json();
}

// ============================================================================
// Main Export - Combined API
// ============================================================================

export interface TasksWithStatus {
	tasks: Task[];
	total: number;
	completed: number;
}

export const tasksApi = {
	/**
	 * Получить все задания со статусами выполнения
	 * 
	 * Алгоритм:
	 * 1. Параллельно загружаем /api/tasks и /api/tasks/my
	 * 2. Создаем Map выполненных задач для быстрого поиска O(1)
	 * 3. Обогащаем все задания статусами
	 * 4. Возвращаем задания с маппингом в клиентский формат
	 * 
	 * @param category - фильтр по категории (опционально)
	 * @returns объект с заданиями, общим количеством и количеством выполненных
	 */
	async getTasksWithStatus(category?: TaskCategory): Promise<TasksWithStatus> {
		try {
			// console.log('📋 Fetching tasks with status...');
			
			// Шаг 1: Параллельно загружаем оба эндпоинта
			const [allTasksResponse, myTasksResponse] = await Promise.all([
				fetchAllTasks(),
				fetchMyTasks(),
			]);
			
			// console.log('✅ Received tasks:', {
			// 	total: allTasksResponse.tasks.length,
			// 	completed: myTasksResponse.tasks.length,
			// });
			
			// Шаг 2: Создаем Map выполненных задач для O(1) поиска
			const completedTasksMap = new Map<string, boolean>(
				myTasksResponse.tasks.map(task => [task.task_id, true])
			);
			
			// Шаг 3: Обогащаем все задания статусами
			let enrichedTasks = allTasksResponse.tasks.map(task => 
				mapTaskFromApi(task, completedTasksMap.has(task.id))
			);
			
			// Шаг 4: Фильтруем по категории если указана
			if (category) {
				enrichedTasks = enrichedTasks.filter(task => task.category === category);
			}
			
			// Шаг 5: Считаем статистику
			const completedCount = enrichedTasks.filter(t => t.status === 'completed').length;
			
			// console.log('📊 Tasks statistics:', {
			// 	category: category || 'all',
			// 	total: enrichedTasks.length,
			// 	completed: completedCount,
			// 	available: enrichedTasks.length - completedCount,
			// });
			
			return {
				tasks: enrichedTasks,
				total: enrichedTasks.length,
				completed: completedCount,
			};
			
		} catch (error) {
			console.error('❌ Failed to fetch tasks:', error);
			throw error;
		}
	},
	
	/**
	 * Получить список всех доступных заданий (без статусов)
	 * Полезно для получения сырых данных с API
	 */
	async getAllTasks(): Promise<ApiTask[]> {
		const response = await fetchAllTasks();
		return response.tasks;
	},
	
	/**
	 * Получить список выполненных заданий пользователя
	 */
	async getMyTasks(): Promise<ApiMyTask[]> {
		const response = await fetchMyTasks();
		return response.tasks;
	},

	/**
	 * Завершить задачу (доступно только для SOCIAL)
	 */
	async completeTask(taskId: string): Promise<ApiMyTask> {
		const res = await completeTaskRequest(taskId);
		return { task_id: res.task_id, status: res.status };
	},
};

