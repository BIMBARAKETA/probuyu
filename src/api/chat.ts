import { API_URL } from '../config';
import { authUtils } from '../utils/auth';

export interface ChatMessage {
	id: string;
	user_id: string | null;
	text: string;
	created_at: string;
}

interface MessagesResponse {
	messages: ChatMessage[];
	total: number;
}

interface SendMessageRequest {
	text: string;
}

const getAuthToken = (): string => {
	// Получаем токен из localStorage
	const token = authUtils.getToken();
	
	// Если токена нет - выбрасываем ошибку
	if (!token) {
		throw new Error('No auth token found. Please login first.');
	}
	
	return token;
};

const getHeaders = () => ({
	'Content-Type': 'application/json',
	'Authorization': `Bearer ${getAuthToken()}`,
});

export const chatApi = {
	/**
	 * Получить список сообщений чата фракции
	 */
	async getMessages(limit = 100, offset = 0): Promise<MessagesResponse> {
		const response = await fetch(
			`${API_URL}/api/chat/messages?limit=${limit}&offset=${offset}`,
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
	},

	/**
	 * Отправить сообщение в чат фракции
	 */
	async sendMessage(text: string): Promise<ChatMessage> {
		const body: SendMessageRequest = { text };

		const response = await fetch(
			`${API_URL}/api/chat/messages/send`,
			{
				method: 'POST',
				headers: getHeaders(),
				body: JSON.stringify(body),
			}
		);

		if (!response.ok) {
			const error = await response.json().catch(() => ({ error: 'Unknown error' }));
			throw new Error(error.error || `HTTP ${response.status}`);
		}

		return response.json();
	},
};

