export type TaskCategory = 'social' | 'game';

export type TaskStatus = 'available' | 'in_progress' | 'completed';

export interface TaskReward {
	type: 'xp' | 'gold' | 'fp' | 'stars';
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

export const mockTasks: Task[] = [
	{
		id: '1',
		category: 'social',
		title: 'Subscribe to a Streamer',
		description: 'Follow a streamer through the button inside the game.',
		rewards: [
			{ type: 'xp', amount: 10 },
			{ type: 'gold', amount: 5 },
		],
		status: 'completed',
		progress: {
			current: 1,
			total: 1,
		},
	},
	{
		id: '2',
		category: 'social',
		title: 'Visit a Stream',
		description: 'Join a live stream session.',
		rewards: [
			{ type: 'xp', amount: 15 },
			{ type: 'fp', amount: 3 },
		],
		status: 'completed',
		progress: {
			current: 1,
			total: 1,
		},
	},
	{
		id: '3',
		category: 'social',
		title: 'Chat Message',
		description: "Send at least one message in the streamer's live chat.",
		rewards: [
			{ type: 'xp', amount: 2 },
			{ type: 'gold', amount: 3 },
		],
		status: 'available',
	},
	{
		id: '4',
		category: 'social',
		title: 'Share the Game',
		description: 'Invite a friend using your referral link.',
		rewards: [
			{ type: 'stars', amount: 10 },
		],
		status: 'available',
	},
	{
		id: '5',
		category: 'social',
		title: 'Subscribe to Telegram Channel',
		description: 'Join the official game channel through the in-app button.',
		rewards: [
			{ type: 'stars', amount: 5 },
			{ type: 'xp', amount: 5 },
		],
		status: 'available',
	},
	// Game tasks (mock for future)
	{
		id: '6',
		category: 'game',
		title: 'Capture 3 Tiles',
		description: 'Capture at least 3 tiles on the map.',
		rewards: [
			{ type: 'xp', amount: 50 },
			{ type: 'gold', amount: 20 },
		],
		status: 'available',
		progress: {
			current: 1,
			total: 3,
		},
	},
	{
		id: '7',
		category: 'game',
		title: 'Upgrade Building',
		description: 'Upgrade any building to level 2.',
		rewards: [
			{ type: 'xp', amount: 30 },
		],
		status: 'available',
	},
];

