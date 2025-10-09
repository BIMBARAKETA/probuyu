/**
 * Утилиты для работы с авторизацией
 */

const AUTH_TOKEN_KEY = 'auth_token';

export const authUtils = {
	/**
	 * Получить токен авторизации из localStorage
	 */
	getToken(): string | null {
		return localStorage.getItem(AUTH_TOKEN_KEY);
	},

	/**
	 * Сохранить токен авторизации в localStorage
	 */
	setToken(token: string): void {
		localStorage.setItem(AUTH_TOKEN_KEY, token);
	},

	/**
	 * Удалить токен авторизации из localStorage
	 */
	removeToken(): void {
		localStorage.removeItem(AUTH_TOKEN_KEY);
	},

	/**
	 * Проверить, авторизован ли пользователь
	 */
	isAuthenticated(): boolean {
		return !!this.getToken();
	},
};

