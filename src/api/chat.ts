import { API_URL } from '../config';
import { getAuthHeader } from '../mock/tokens';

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

interface UpdateMessageRequest {
	text: string;
}

const getHeaders = () => ({
	'Content-Type': 'application/json',
	Authorization: getAuthHeader(),
});

export const chatApi = {
	/**
	 * Получить список сообщений чата фракции
	 */
	async getMessages(limit = 100, offset = 0): Promise<MessagesResponse> {
		const response = await fetch(
			`${API_URL}/api/faction-chat/messages?limit=${limit}&offset=${offset}`,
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
			`${API_URL}/api/faction-chat/messages/send`,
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

	/**
	 * Обновить сообщение в чате фракции
	 */
	async updateMessage(messageId: string, text: string): Promise<ChatMessage> {
		const body: UpdateMessageRequest = { text };

		const response = await fetch(
			`${API_URL}/api/faction-chat/messages/${messageId}`,
			{
				method: 'PUT',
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

	/**
	 * Удалить сообщение из чата фракции
	 */
	async deleteMessage(messageId: string): Promise<void> {
		const response = await fetch(
			`${API_URL}/api/faction-chat/messages/${messageId}`,
			{
				method: 'DELETE',
				headers: getHeaders(),
			}
		);

		if (!response.ok) {
			const error = await response.json().catch(() => ({ error: 'Unknown error' }));
			throw new Error(error.error || `HTTP ${response.status}`);
		}
	},
};

