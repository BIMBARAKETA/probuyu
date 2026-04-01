export interface ApiTile {
	id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	level: number;
	hp: number;
	defense: number;
	faction_id: string | null;
	texture: number; // 0, 1, or 2 - maps to _1, _2, _3 texture variants
	/**
	 * Если true — клетка является океаном (неигровая зона).
	 * Такие клетки должны отрисовываться как ocean.webp и не должны быть интерактивными.
	 */
	is_ocean?: boolean;
	is_attackable: boolean; // Можно ли атаковать эту клетку (сервер всегда отдает true/false)
	/**
	 * КД игрока на действия (сервер может отдавать в details по tile_id).
	 * Значение — сколько секунд ещё нельзя выполнить действие (на момент ответа).
	 */
	attack_cooldown_seconds?: number | null;
	defense_cooldown_seconds?: number | null;
	/**
	 * Стоимость апгрейда до следующего уровня (золото).
	 * Приходит, например, в данных по тайлам/шахтам своей фракции.
	 */
	gold_to_next_level?: number | null;
	is_immune?: boolean; // Есть ли иммунитет у клетки
	immunity_expires_at?: number | null; // Время истечения иммунитета (unix timestamp) или null
	/**
	 * Массив сторон гексагона, которые являются границей территории фракции.
	 * Возможные значения: "N" (север), "S" (юг), "E" (восток), "W" (запад), "SE" (юго-восток), "NW" (северо-запад)
	 */
	borders?: Array<'N' | 'S' | 'E' | 'W' | 'SE' | 'NW'>;
	/**
	 * Доп. поля (сервер отдаёт их на `/api/game/map` только во время иммунитета),
	 * и всегда на `/api/game/map/tiles/{id}`.
	 */
	current_hp?: number | null;
	defending_faction_id?: string | null;
	winning_faction_id?: string | null;
	defeated_faction_id?: string | null;
	damage_total?: number | null;
	defense_contributed?: number | null;
	bonus_damage?: number | null;
	bonus_heal?: number | null;
	top_attack_player_name?: string | null;
	top_attack_player_photo_url?: string | null;
	top_defense_player_name?: string | null;
	top_defense_player_photo_url?: string | null;
}

// Вычисляет максимальное HP тайла на основе его уровня
export function getTileMaxHp(level: number): number {
	return 1000 * Math.max(1, level);
}

/** Длительность апгрейда до targetLevel в секундах (синхронно с бэком TILE_UPGRADE_RULES). */
export function getTileUpgradeDurationSeconds(targetLevel: number): number {
	switch (targetLevel) {
		case 2: return 0;
		case 3: return 15 * 60;
		case 4: return 30 * 60;
		case 5: return 60 * 60;
		default: return 0;
	}
}

/** Золото до следующего уровня (fallback, если API не отдал gold_to_next_level). Синхронно с UI Contribute. */
export function getTileUpgradeGoldCostForLevel(currentLevel: number): number {
	switch (Math.max(1, currentLevel)) {
		case 1:
			return 100;
		case 2:
			return 250;
		case 3:
			return 500;
		case 4:
			return 1000;
		default:
			return 100;
	}
}

/**
 * Цена следующего апгрейда для отображения: учитывает optional gold_to_next_level и «залипшую»
 * стоимость прошлого уровня (после апгрейда level обновился, а gold_to_next_level в state ещё от старого).
 */
export function resolveTileUpgradeGoldCost(tile: Pick<ApiTile, 'level' | 'gold_to_next_level'>): number {
	const level = Math.max(1, tile.level ?? 1);
	const expected = getTileUpgradeGoldCostForLevel(level);
	const raw = tile.gold_to_next_level;
	if (raw == null || raw === undefined) return expected;
	const n = Number(raw);
	if (!Number.isFinite(n)) return expected;
	if (level > 1) {
		const previousTier = getTileUpgradeGoldCostForLevel(level - 1);
		if (n === previousTier && n !== expected) return expected;
	}
	return n;
}

export type MineType = 'DEFAULT' | 'IMPROVED' | 'EPIC';

export interface ApiMine {
	id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	type: MineType;
	/**
	 * Уровень шахты (приходит в /api/factions/my/detailed).
	 * На других эндпоинтах может отсутствовать, поэтому optional.
	 */
	level?: number;
	hp: number;
	defense: number;
	output: number;
	/**
	 * Доход в минуту (приходит в /api/factions/my/detailed).
	 * На других эндпоинтах может отсутствовать, поэтому optional.
	 */
	earnings_per_minute?: number;
	faction_id: string | null;
	is_attackable: boolean; // Можно ли атаковать эту шахту (сервер всегда отдает true/false)
	/**
	 * Стоимость апгрейда до следующего уровня (золото).
	 */
	gold_to_next_level?: number | null;
	is_immune?: boolean; // Есть ли иммунитет у шахты
	immunity_expires_at?: number | null; // Время истечения иммунитета (unix timestamp) или null
	/**
	 * Массив сторон гексагона, которые являются границей территории фракции.
	 * Возможные значения: "N" (север), "S" (юг), "E" (восток), "W" (запад), "SE" (юго-восток), "NW" (северо-запад)
	 */
	borders?: Array<'N' | 'S' | 'E' | 'W' | 'SE' | 'NW'>;
	/**
	 * Доп. поля (сервер отдаёт их на `/api/game/map` только во время иммунитета).
	 * Для шахт отдельного details-эндпоинта здесь нет, поэтому это важный источник для UI.
	 */
	current_hp?: number | null;
	defending_faction_id?: string | null;
	winning_faction_id?: string | null;
	defeated_faction_id?: string | null;
	damage_total?: number | null;
	defense_contributed?: number | null;
	bonus_damage?: number | null;
	bonus_heal?: number | null;
}

export interface ApiEvent {
	tile_id: string;
	x: number;
	y: number;
	type: "BATTLE" | "TILE_UPGRADE" | "MINE_UPGRADE";
	initiator_faction_id: string;
	/**
	 * Для BATTLE: фракция-защитник (владелец на момент старта боя).
	 * Нужна, чтобы корректно отличать "наш бой" от "чужого" (третья сторона).
	 */
	defending_faction_id?: string | null;
	end_time: number; // Unix timestamp в секундах (с сервера)
	goal: number; // Для BATTLE: максимальное HP тайла, для TILE_UPGRADE/MINE_UPGRADE: необходимое количество золота
	progress: number; // Для BATTLE: нанесенный урон, для TILE_UPGRADE/MINE_UPGRADE: собранное золото
	time_remaining: number; // Оставшееся время в секундах (вычисляется как end_time - server_time)
	/**
	 * Доп. поля для BATTLE из `/api/game/map/events` (бэкенд отдаёт их как summary по бою):
	 * - total_damage: суммарный нанесённый урон всеми атакующими
	 * - defense_contributed: суммарная защита (heal/defense) всеми защитниками
	 */
	total_damage?: number | null;
	defense_contributed?: number | null;
	/**
	 * Для TILE_UPGRADE/MINE_UPGRADE: собранное золото (всегда gold-based, независимо от фазы).
	 */
	gold_collected?: number | null;
	gold_cost?: number | null;
	/**
	 * Для TILE_UPGRADE (и приходит также по WS при инициировании апгрейда).
	 * Показываем в донат-модалке как "Next hp".
	 */
	next_level_hp?: number | null;
	/**
	 * Для TILE_UPGRADE/MINE_UPGRADE: длительность стадии строительства (сек).
	 * Используем в UI как "время улучшения".
	 */
	build_duration?: number | null;
	/**
	 * Для MINE_UPGRADE: следующее значение earnings/min (с учётом бонуса фракции).
	 */
	next_earnings_per_minute?: number | null;
}

export interface MapResponse {
	tiles: ApiTile[];
	mines: ApiMine[];
}

export interface TileDetailsResponse extends ApiTile {
	current_hp: number;
	defending_faction_id?: string | null;
	winning_faction_id?: string | null;
	damage_total: number;
	defense_contributed: number;
}

export interface MineDetailsResponse extends ApiMine {
	current_hp: number;
	defending_faction_id?: string | null;
	winning_faction_id?: string | null;
	defeated_faction_id?: string | null;
	damage_total: number;
	defense_contributed: number;
	bonus_damage?: number | null;
	bonus_heal?: number | null;
	attack_cooldown_seconds?: number | null;
	defense_cooldown_seconds?: number | null;
	top_attack_player_name?: string | null;
	top_attack_player_photo_url?: string | null;
	top_defense_player_name?: string | null;
	top_defense_player_photo_url?: string | null;
}

export interface EventsResponse {
	events: ApiEvent[];
	server_time?: number; // Optional: текущее время сервера (Unix timestamp в секундах)
}

export interface FactionListItem {
	id: string;
	owner_id: string;
	owner_name: string; // Имя владельца фракции
	capital_tile_id: string | null;
	name: string;
	avatar_url?: string | null;
	created_at: string;
	gold_balance: number;
	tiles?: Array<{ id: string; x: number; y: number; }>; // Список тайлов фракции
	mines?: Array<{ id: string; x: number; y: number; }>; // Список шахт фракции
	capital?: { id: string; x: number; y: number; } | null; // Координаты столицы
}

export interface FactionsListResponse {
	factions: FactionListItem[];
	total: number;
}

// Интерфейс для детальной информации о фракции с её ячейками
export interface FactionTileInfo {
	id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	level: number;
	hp: number;
	defense: number;
	faction_id: string;
	texture: number; // 0, 1, or 2 - maps to _1, _2, _3 texture variants
}

export interface FactionMineInfo {
	id: string;
	x: number;
	y: number;
	zone: 'NORTH' | 'EAST' | 'SOUTH' | 'WEST';
	type: MineType;
	level?: number;
	hp: number;
	defense: number;
	output: number;
	earnings_per_minute?: number;
	faction_id: string;
}

export interface FactionDetailResponse {
	faction: FactionListItem;
	tiles: FactionTileInfo[];
	mines: FactionMineInfo[];
}

import { API_URL } from '../config';
import { getAuthHeader, getCurrentToken } from '../mock/tokens';

const MAP_URL = `${API_URL}/api/game/map`;
const EVENTS_URL = `${API_URL}/api/game/map/events`;
const FACTIONS_LIST_URL = `${API_URL}/api/factions/list/detailed`;
const TILE_DETAILS_URL = `${API_URL}/api/game/map/tiles`;
const MINE_DETAILS_URL = `${API_URL}/api/game/map/mines`;

function authHeaders() {
	const currentToken = getCurrentToken();
	const headers = {
		Accept: 'application/json',
		Authorization: getAuthHeader(),
		'Content-Type': 'application/json',
	};
	
	// console.log(`📤 API Request with token: ${currentToken.name} (${currentToken.description})`);
	// console.log('📤 Auth headers:', headers);
	return headers;
}

export async function fetchMap(signal?: AbortSignal): Promise<MapResponse> {
	// console.log('🌐 Fetching map from:', MAP_URL);
	// console.log('📡 Headers:', authHeaders());
	
	try {
		const res = await fetch(MAP_URL, { headers: authHeaders(), signal });
		
		// console.log('📊 Response status:', res.status, res.statusText);
		// console.log('📋 Response headers:', Object.fromEntries(res.headers.entries()));
		
		if (!res.ok) {
			const text = await res.text().catch(() => '');
			console.error('❌ API Error Response:', text);
			console.error('🔍 Full error details:');
			console.error('  - Status:', res.status);
			console.error('  - Status Text:', res.statusText);
			console.error('  - URL:', MAP_URL);
			console.error('  - Headers sent:', authHeaders());
			throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
		}
		
		const data = await res.json();
		// console.log('✅ API Response data received');
		// console.log('📈 Tiles count:', data.tiles?.length || 0);
		// console.log('⛏️ Mines count:', data.mines?.length || 0);
		
		// DEBUG: Analyze mine zones distribution
		if (data.mines?.length > 0) {
			const mineZones: Record<string, number> = {};
			data.mines.forEach((mine: any) => {
				mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
			});
			// console.log('🔍 Mine zones from server:', mineZones);
			
			// Show first few mines
			// console.log('🔍 First 5 mines from server:');
			data.mines.slice(0, 5).forEach((mine: any, i: number) => {
				// console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
			});
		}
		
		return data;
	} catch (error) {
		// Ignore AbortError - это нормальное поведение при размонтировании компонента
		if (error instanceof Error && error.name === 'AbortError') {
			// console.log('ℹ️ Map fetch aborted (component unmounted)');
			throw error;
		}
		
		console.error('💥 Fetch error details:', error);
		console.error('🔍 Error type:', typeof error);
		console.error('🔍 Error message:', error instanceof Error ? error.message : String(error));
		console.error('🔍 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
		throw error;
	}
}

export async function fetchTileDetails(tileId: string, signal?: AbortSignal): Promise<TileDetailsResponse> {
	const url = `${TILE_DETAILS_URL}/${encodeURIComponent(tileId)}`;
	const res = await fetch(url, { headers: authHeaders(), signal });
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Failed to fetch tile details: ${res.status} ${res.statusText} ${text}`);
	}
	return await res.json();
}

export async function fetchMineDetails(mineId: string, signal?: AbortSignal): Promise<MineDetailsResponse> {
	const url = `${MINE_DETAILS_URL}/${encodeURIComponent(mineId)}`;
	// IMPORTANT: immunity auto-transition relies on this being a real network request.
	// Disable caching so backend logs always show the request and UI doesn't use stale summary/timer.
	const res = await fetch(url, { headers: authHeaders(), signal, cache: 'no-store' });
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Failed to fetch mine details: ${res.status} ${res.statusText} ${text}`);
	}
	return await res.json();
}

export async function fetchMapWithProgress(onProgress?: (loaded: number, total?: number) => void, signal?: AbortSignal): Promise<MapResponse> {
	// console.log('🌐 Fetching map with progress from:', MAP_URL);
	// console.log('📡 Headers:', authHeaders());
	
	try {
		const res = await fetch(MAP_URL, { headers: authHeaders(), signal });
		
		// console.log('📊 Response status:', res.status, res.statusText);
		// console.log('📋 Response headers:', Object.fromEntries(res.headers.entries()));
		
		if (!res.ok) {
			const text = await res.text().catch(() => '');
			console.error('❌ API Error Response:', text);
			console.error('🔍 Full error details:');
			console.error('  - Status:', res.status);
			console.error('  - Status Text:', res.statusText);
			console.error('  - URL:', MAP_URL);
			console.error('  - Headers sent:', authHeaders());
			throw new Error(`Failed to fetch map: ${res.status} ${res.statusText} ${text}`);
		}

		const totalHeader = res.headers.get('content-length');
		const total = totalHeader ? parseInt(totalHeader, 10) : undefined;
		// console.log('📏 Content length:', total);

		if (!res.body || typeof (res.body as any).getReader !== 'function') {
			// console.log('📄 Using simple JSON parsing (no streaming)');
			const data = await res.json();
			onProgress?.(1, 1);
			
			// console.log('✅ API Response data received');
			// console.log('📈 Tiles count:', data.tiles?.length || 0);
			// console.log('⛏️ Mines count:', data.mines?.length || 0);
			
			// DEBUG: Analyze mine zones distribution
			if (data.mines?.length > 0) {
				const mineZones: Record<string, number> = {};
				data.mines.forEach((mine: any) => {
					mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
				});
				// console.log('🔍 Mine zones from server:', mineZones);
				
				// Show first few mines
				// console.log('🔍 First 5 mines from server:');
				data.mines.slice(0, 5).forEach((mine: any, i: number) => {
					// console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
				});
			}
			
			return data;
		}

		// console.log('🔄 Using streaming JSON parsing');
		const reader = res.body.getReader();
		const decoder = new TextDecoder();
		let received = 0;
		let text = '';
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			received += value.byteLength;
			text += decoder.decode(value, { stream: true });
			onProgress?.(received, total);
		}
		text += decoder.decode();
		
		// console.log('📄 Parsing streamed JSON data');
		const data = JSON.parse(text);
		
		// console.log('✅ API Response data received via streaming');
		// console.log('📈 Tiles count:', data.tiles?.length || 0);
		// console.log('⛏️ Mines count:', data.mines?.length || 0);
		
		// DEBUG: Analyze mine zones distribution
		if (data.mines?.length > 0) {
			const mineZones: Record<string, number> = {};
			data.mines.forEach((mine: any) => {
				mineZones[mine.zone] = (mineZones[mine.zone] || 0) + 1;
			});
			// console.log('🔍 Mine zones from server:', mineZones);
			
			// Show first few mines
			// console.log('🔍 First 5 mines from server:');
			data.mines.slice(0, 5).forEach((mine: any, i: number) => {
				// console.log(`  Mine ${i}: x=${mine.x}, y=${mine.y}, zone=${mine.zone}, type=${mine.type}`);
			});
		}
		
		return data;
	} catch (error) {
		console.error('💥 Fetch with progress error details:', error);
		console.error('🔍 Error type:', typeof error);
		console.error('🔍 Error message:', error instanceof Error ? error.message : String(error));
		console.error('🔍 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
		throw error;
	}
}

// Fetch events separately
export async function fetchMapEvents(signal?: AbortSignal): Promise<EventsResponse> {
	// console.log('⚔️ Fetching events from:', EVENTS_URL);
	// console.log('📡 Headers:', authHeaders());
	
	try {
		const res = await fetch(EVENTS_URL, { headers: authHeaders(), signal });
		
		// console.log('📊 Events response status:', res.status, res.statusText);
		// console.log('📋 Events response headers:', Object.fromEntries(res.headers.entries()));

		// Если пользователь не во фракции, некоторые бэкенды могут отвечать 404/400 на события карты.
		// Для UI это не фатально: MapScreen по пустой карте всё равно сделает редирект на экран фракций.
		if (res.status === 404 || res.status === 400) {
			return { events: [], server_time: Math.floor(Date.now() / 1000) };
		}
		
		if (!res.ok) {
			const text = await res.text().catch(() => '');
			console.error('❌ Events API Error Response:', text);
			console.error('🔍 Full error details:');
			console.error('  - Status:', res.status);
			console.error('  - Status Text:', res.statusText);
			console.error('  - URL:', EVENTS_URL);
			console.error('  - Headers sent:', authHeaders());
			throw new Error(`Failed to fetch events: ${res.status} ${res.statusText} ${text}`);
		}
		
		const data = await res.json();
		// console.log('✅ Events data received');
		// console.log('⚔️ Events count:', data.events?.length || 0);
		
		// DEBUG: Analyze event types distribution
		if (data.events?.length > 0) {
			const eventTypes: Record<string, number> = {};
			data.events.forEach((event: any) => {
				eventTypes[event.type] = (eventTypes[event.type] || 0) + 1;
			});
			// console.log('🔍 Event types from server:', eventTypes);
			
			// Show first few events
			// console.log('🔍 First 3 events from server:');
			data.events.slice(0, 3).forEach((event: any, i: number) => {
				// console.log(`  Event ${i}: tile_id=${event.tile_id}, type=${event.type}, end_time=${event.end_time}`);
			});
		}
		
		return data;
	} catch (error) {
		// Ignore AbortError - это нормальное поведение при размонтировании компонента
		if (error instanceof Error && error.name === 'AbortError') {
			// console.log('ℹ️ Events fetch aborted (component unmounted)');
			throw error;
		}
		
		console.error('💥 Fetch events error details:', error);
		console.error('🔍 Error type:', typeof error);
		console.error('🔍 Error message:', error instanceof Error ? error.message : String(error));
		console.error('🔍 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
		throw error;
	}
}

// Fetch factions list
export async function fetchFactionsList(signal?: AbortSignal): Promise<FactionsListResponse> {
	// console.log('🏰 Fetching factions list from:', FACTIONS_LIST_URL);
	// console.log('📡 Headers:', authHeaders());
	
	try {
		const res = await fetch(FACTIONS_LIST_URL, { headers: authHeaders(), signal });
		
		// console.log('📊 Factions response status:', res.status, res.statusText);
		// console.log('📋 Factions response headers:', Object.fromEntries(res.headers.entries()));
		
		if (!res.ok) {
			const text = await res.text().catch(() => '');
			console.error('❌ Factions API Error Response:', text);
			console.error('🔍 Full error details:');
			console.error('  - Status:', res.status);
			console.error('  - Status Text:', res.statusText);
			console.error('  - URL:', FACTIONS_LIST_URL);
			console.error('  - Headers sent:', authHeaders());
			throw new Error(`Failed to fetch factions: ${res.status} ${res.statusText} ${text}`);
		}
		
	const data = await res.json();
	console.log('✅ Factions data received');
	console.log('🏰 Factions count:', data.factions?.length || 0);
	
	// TRANSFORM: Сервер возвращает "capital: { id, x, y, ... }", но нам нужен "capital_tile_id"
	if (data.factions?.length > 0) {
		data.factions = data.factions.map((faction: any) => ({
			...faction,
			capital_tile_id: faction.capital?.id || null
		}));
	}
	
	// DEBUG: Show first few factions WITH capital_tile_id and gold_balance
	if (data.factions?.length > 0) {
		console.log('🔍 First 3 factions from server (after transform):');
		data.factions.slice(0, 3).forEach((faction: any, i: number) => {
			console.log(`  Faction ${i}: id=${faction.id}, name=${faction.name}, gold_balance=${faction.gold_balance}, tiles=${faction.tiles?.length || 0}, mines=${faction.mines?.length || 0}`);
		});
	}
		
		return data;
	} catch (error) {
		// Ignore AbortError - это нормальное поведение при размонтировании компонента
		if (error instanceof Error && error.name === 'AbortError') {
			// console.log('ℹ️ Factions fetch aborted (component unmounted)');
			throw error;
		}
		
		console.error('💥 Fetch factions error details:', error);
		console.error('🔍 Error type:', typeof error);
		console.error('🔍 Error message:', error instanceof Error ? error.message : String(error));
		console.error('🔍 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
		throw error;
	}
}

// Local storage keys
const STORAGE_KEYS = {
	MAP_DATA: 'pxl_map_data',
	EVENTS_DATA: 'pxl_events_data',
	FACTIONS_DATA: 'pxl_factions_data',
	CLIENT_FACTION_ID: 'pxl_client_faction_id',
} as const;

// Save data to localStorage
export function saveMapDataToStorage(data: MapResponse): void {
	try {
		localStorage.setItem(STORAGE_KEYS.MAP_DATA, JSON.stringify(data));
		// console.log('💾 Map data saved to localStorage');
	} catch (error) {
		console.error('❌ Failed to save map data to localStorage:', error);
	}
}

export function saveEventsDataToStorage(data: EventsResponse): void {
	try {
		localStorage.setItem(STORAGE_KEYS.EVENTS_DATA, JSON.stringify(data));
		// console.log('💾 Events data saved to localStorage');
	} catch (error) {
		console.error('❌ Failed to save events data to localStorage:', error);
	}
}

export function saveFactionsDataToStorage(data: FactionsListResponse): void {
	try {
		localStorage.setItem(STORAGE_KEYS.FACTIONS_DATA, JSON.stringify(data));
		// console.log('💾 Factions data saved to localStorage');
	} catch (error) {
		console.error('❌ Failed to save factions data to localStorage:', error);
	}
}

export function saveClientFactionIdToStorage(factionId: string | null): void {
	try {
		if (factionId) {
			localStorage.setItem(STORAGE_KEYS.CLIENT_FACTION_ID, factionId);
			// console.log('💾 Client faction ID saved to localStorage:', factionId);
		} else {
			localStorage.removeItem(STORAGE_KEYS.CLIENT_FACTION_ID);
			// console.log('🗑️ Client faction ID removed from localStorage');
		}
	} catch (error) {
		console.error('❌ Failed to save client faction ID to localStorage:', error);
	}
}

// Load data from localStorage
export function loadMapDataFromStorage(): MapResponse | null {
	try {
		const data = localStorage.getItem(STORAGE_KEYS.MAP_DATA);
		if (data) {
			const parsed = JSON.parse(data);
			// console.log('📂 Map data loaded from localStorage');
			return parsed;
		}
	} catch (error) {
		console.error('❌ Failed to load map data from localStorage:', error);
	}
	return null;
}

export function loadEventsDataFromStorage(): EventsResponse | null {
	try {
		const data = localStorage.getItem(STORAGE_KEYS.EVENTS_DATA);
		if (data) {
			const parsed = JSON.parse(data);
			// console.log('📂 Events data loaded from localStorage');
			return parsed;
		}
	} catch (error) {
		console.error('❌ Failed to load events data from localStorage:', error);
	}
	return null;
}

export function loadFactionsDataFromStorage(): FactionsListResponse | null {
	try {
		const data = localStorage.getItem(STORAGE_KEYS.FACTIONS_DATA);
		if (data) {
			const parsed = JSON.parse(data);
			// console.log('📂 Factions data loaded from localStorage');
			return parsed;
		}
	} catch (error) {
		console.error('❌ Failed to load factions data from localStorage:', error);
	}
	return null;
}

export function loadClientFactionIdFromStorage(): string | null {
	try {
		const factionId = localStorage.getItem(STORAGE_KEYS.CLIENT_FACTION_ID);
		if (factionId) {
			// console.log('📂 Client faction ID loaded from localStorage:', factionId);
			return factionId;
		}
	} catch (error) {
		console.error('❌ Failed to load client faction ID from localStorage:', error);
	}
	return null;
}

// Fog of War response interface
export interface FogOfWarResponse {
	my_faction: {
		id: string;
		tiles: ApiTile[];
		mines: ApiMine[];
	} | null;
	visible_enemy_factions: Array<{
		id: string;
		/**
		 * Сервер может отдавать либо полные списки `tiles/mines`,
		 * либо только видимые для игрока `visible_tiles/visible_mines` (fog-of-war).
		 * Поддерживаем оба формата для совместимости.
		 */
		tiles?: ApiTile[];
		mines?: ApiMine[];
		visible_tiles?: ApiTile[];
		visible_mines?: ApiMine[];
	}>;
	neutral_tiles: ApiTile[];
	neutral_mines: ApiMine[];
}

// Fog of war endpoint
const FOG_OF_WAR_URL = `${API_URL}/api/factions/my/detailed`;

// Fetch fog of war map data
export async function fetchFogOfWarMap(signal?: AbortSignal): Promise<FogOfWarResponse> {
	console.log('🌫️ [DEBUG] Fetching fog of war map from:', FOG_OF_WAR_URL);
	const res = await fetch(FOG_OF_WAR_URL, { headers: authHeaders(), signal });
	console.log('🌫️ [DEBUG] Fog of war response status:', res.status);
	
	// Если пользователь не во фракции, бэк может отвечать 404/400 (аналогично getMyFaction()).
	// Это НЕ фатальная ошибка для UI: MapScreen по пустым tiles/mines сам сделает редирект на экран фракций.
	if (res.status === 404 || res.status === 400) {
		return {
			my_faction: null,
			visible_enemy_factions: [],
			neutral_tiles: [],
			neutral_mines: [],
		};
	}

	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Failed to fetch fog of war map: ${res.status} ${res.statusText} ${text}`);
	}
	
	const data: FogOfWarResponse = await res.json();
	console.log('✅ [DEBUG] Fog of war data received:', {
		myFaction: !!data.my_faction,
		myFactionTiles: data.my_faction?.tiles?.length || 0,
		myFactionMines: data.my_faction?.mines?.length || 0,
		enemyFactions: data.visible_enemy_factions?.length || 0,
		neutralTiles: data.neutral_tiles?.length || 0,
		neutralMines: data.neutral_mines?.length || 0,
	});
	
	// Детальный лог шахт моей фракции
	if (data.my_faction?.mines && data.my_faction.mines.length > 0) {
		console.log('⛏️ [MINES DEBUG] My faction mines:', data.my_faction.mines.map(m => ({
			id: m.id,
			type: m.type,
			zone: m.zone,
			faction_id: m.faction_id,
			coords: `(${m.x}, ${m.y})`
		})));
	} else {
		console.warn('⚠️ [MINES DEBUG] No mines in my_faction from API!');
	}
	
	return data;
}

// Combined fetch function for fog of war mode

/**
 * Получить 6 соседей для гексагональной ячейки (odd-r offset, pointy-top)
 * Используется та же логика что и в PixiHexGrid для корректного определения соседства
 */
function getHexNeighbors(x: number, y: number): Array<[number, number]> {
	const isOddRow = y % 2 === 1;
	
	if (isOddRow) {
		// Нечетная строка
		return [
			[x + 1, y],     // right
			[x - 1, y],     // left
			[x, y - 1],     // top-left
			[x + 1, y - 1], // top-right
			[x, y + 1],     // bottom-left
			[x + 1, y + 1], // bottom-right
		];
	} else {
		// Четная строка
		return [
			[x + 1, y],     // right
			[x - 1, y],     // left
			[x - 1, y - 1], // top-left
			[x, y - 1],     // top-right
			[x - 1, y + 1], // bottom-left
			[x, y + 1],     // bottom-right
		];
	}
}

/**
 * Проставляет is_attackable флаги для тайлов и шахт на основе соседства с тайлами клиентской фракции
 * Логика: можно атаковать только те тайлы/шахты, которые находятся рядом с тайлами игрока
 */
function applyAttackableFlags(tiles: ApiTile[], mines: ApiMine[], clientFactionId: string | null) {
	if (!clientFactionId) {
		// Если нет фракции игрока - все тайлы неатакуемые
		for (const t of tiles) t.is_attackable = false;
		for (const m of mines) m.is_attackable = false;
		console.log('🎯 [DEBUG] No client faction - all tiles/mines marked as unattackable');
		return;
	}

	// Собираем координаты тайлов/шахт нашей фракции
	const ownedCoords = new Set<string>();
	for (const t of tiles) {
		if (t.faction_id === clientFactionId) {
			ownedCoords.add(`${t.x},${t.y}`);
		}
	}
	for (const m of mines) {
		if (m.faction_id === clientFactionId) {
			ownedCoords.add(`${m.x},${m.y}`);
		}
	}

	// Собираем соседние координаты (вокруг наших тайлов/шахт)
	const neighborCoords = new Set<string>();
	for (const key of ownedCoords) {
		const [xStr, yStr] = key.split(',');
		const x = Number(xStr);
		const y = Number(yStr);
		for (const [nx, ny] of getHexNeighbors(x, y)) {
			neighborCoords.add(`${nx},${ny}`);
		}
	}

	// Собираем ID тайлов/шахт, которые можно атаковать
	// (находятся на соседних координатах и не принадлежат нам)
	const attackableIds = new Set<string>();

	// Тайлы на соседних координатах, которые не наши
	for (const t of tiles) {
		if (!neighborCoords.has(`${t.x},${t.y}`)) continue;
		if (t.faction_id !== clientFactionId) {
			attackableIds.add(t.id);
		}
	}

	// Шахты на соседних координатах, которые не наши
	for (const m of mines) {
		if (!neighborCoords.has(`${m.x},${m.y}`)) continue;
		if (m.faction_id !== clientFactionId) {
			attackableIds.add(m.id);
		}
	}

	// Проставляем флаги
	for (const t of tiles) {
		t.is_attackable = attackableIds.has(t.id);
	}
	for (const m of mines) {
		m.is_attackable = attackableIds.has(m.id);
	}

	console.log(`🎯 [DEBUG] Applied attackable flags: ${attackableIds.size} tiles/mines are attackable (adjacent to ${ownedCoords.size} owned tiles)`);
}

export async function fetchAllGameDataWithFogOfWar(signal?: AbortSignal): Promise<{
	tiles: ApiTile[];
	mines: ApiMine[];
	visibleTileIds: Set<string>;
	clientFactionId: string | null;
	eventsData: EventsResponse;
	factionsData: FactionsListResponse;
}> {
	console.log('🌫️ [DEBUG] fetchAllGameDataWithFogOfWar called');
	console.log('🌫️ [DEBUG] Starting parallel requests...');
	
	// Make all requests in parallel
	const [fogData, eventsData, factionsData] = await Promise.all([
		fetchFogOfWarMap(signal),
		fetchMapEvents(signal),
		fetchFactionsList(signal),
	]);
	
	console.log('🌫️ [DEBUG] Parallel requests completed');
	
	// Combine all tiles
	const tiles: ApiTile[] = [];
	const visibleTileIds = new Set<string>();
	let clientFactionId: string | null = null;
	
	// Add my faction tiles (with faction_id!)
	if (fogData.my_faction) {
		clientFactionId = fogData.my_faction.id;
		if (fogData.my_faction.tiles) {
			const myTiles = fogData.my_faction.tiles.map(t => ({
				...t,
				faction_id: fogData.my_faction!.id,  // Проставляем faction_id
				is_attackable: false  // Будет проставлено позже в applyAttackableFlags
			}));
			tiles.push(...myTiles);
			myTiles.forEach(t => visibleTileIds.add(t.id));
		}
	}
	
	// Add enemy faction tiles (with faction_id!)
	fogData.visible_enemy_factions.forEach(faction => {
		const enemyTilesSrc = Array.isArray((faction as any).tiles)
			? (faction as any).tiles
			: (Array.isArray((faction as any).visible_tiles) ? (faction as any).visible_tiles : []);
		const enemyTiles = enemyTilesSrc.map((t: ApiTile) => ({
			...t,
			faction_id: faction.id,  // Проставляем faction_id
			is_attackable: false  // Будет проставлено позже в applyAttackableFlags
		}));
		tiles.push(...enemyTiles);
		enemyTiles.forEach((t: ApiTile) => visibleTileIds.add(t.id));
	});
	
	// Add neutral tiles (faction_id should be null)
	const neutralTilesWithAttackable = (fogData.neutral_tiles ?? []).map((t: ApiTile) => ({
		...t,
		faction_id: null,
		is_attackable: false  // Будет проставлено позже в applyAttackableFlags
	}));
	tiles.push(...neutralTilesWithAttackable);
	(fogData.neutral_tiles ?? []).forEach((t: ApiTile) => visibleTileIds.add(t.id));
	
	// Combine all mines (and add their IDs to visibleTileIds!)
	const mines: ApiMine[] = [];
	
	// Add my faction mines (with faction_id!)
	if (fogData.my_faction?.mines) {
		const myMines = fogData.my_faction.mines.map(m => ({
			...m,
			faction_id: fogData.my_faction!.id,  // Проставляем faction_id
			is_attackable: false
		}));
		mines.push(...myMines);
		myMines.forEach(m => visibleTileIds.add(m.id));
		console.log('⛏️ [INIT] Added my faction mines:', myMines.length);
	}
	
	// Add enemy faction mines (with faction_id!)
	fogData.visible_enemy_factions.forEach(faction => {
		const enemyMinesSrc = Array.isArray((faction as any).mines)
			? (faction as any).mines
			: (Array.isArray((faction as any).visible_mines) ? (faction as any).visible_mines : []);
		const enemyMines = enemyMinesSrc.map((m: ApiMine) => ({
			...m,
			faction_id: faction.id,  // Проставляем faction_id
			is_attackable: false
		}));
		mines.push(...enemyMines);
		enemyMines.forEach((m: ApiMine) => visibleTileIds.add(m.id));
	});
	
	// Add neutral mines
	const neutralMines = (fogData.neutral_mines ?? []).map((m: ApiMine) => ({
		...m,
		faction_id: null,
		is_attackable: false  // Будет проставлено позже в applyAttackableFlags
	}));
	mines.push(...neutralMines);
	neutralMines.forEach(m => visibleTileIds.add(m.id));  // Добавляем ID шахт в visible
	
	// Проставляем is_attackable флаги на основе соседства с тайлами клиентской фракции
	applyAttackableFlags(tiles, mines, clientFactionId);
	
	// Save events and factions data to localStorage cache
	saveEventsDataToStorage(eventsData);
	saveFactionsDataToStorage(factionsData);
	// Note: fog of war map data is not cached because it's in a different format
	
	console.log('✅ [DEBUG] Fog of war data processed:', {
		totalTiles: tiles.length,
		totalMines: mines.length,
		totalFactions: (fogData.my_faction ? 1 : 0) + fogData.visible_enemy_factions.length,
		visibleTileIds: visibleTileIds.size,
		clientFactionId,
	});
	
	return {
		tiles,
		mines,
		visibleTileIds,
		clientFactionId,
		eventsData,
		factionsData,
	};
}

// Combined fetch function that loads all data and saves to localStorage
export async function fetchAllGameData(signal?: AbortSignal): Promise<{
	mapData: MapResponse;
	eventsData: EventsResponse;
	factionsData: FactionsListResponse;
	allFactionTiles: Map<string, FactionTileInfo[]>; // Map: factionId -> tiles
}> {
	// console.log('🚀 Starting combined data fetch...');
	const fetchStart = performance.now();
	
	try {
		// Make all 3 requests in parallel with individual timing
		const mapStart = performance.now();
		const mapPromise = fetchMap(signal).then(data => {
			// console.log(`⏱️ [API] Map data fetched in ${((performance.now() - mapStart) / 1000).toFixed(2)}s`);
			return data;
		});
		
		const eventsStart = performance.now();
		const eventsPromise = fetchMapEvents(signal).then(data => {
			// console.log(`⏱️ [API] Events data fetched in ${((performance.now() - eventsStart) / 1000).toFixed(2)}s`);
			return data;
		});
		
		const factionsStart = performance.now();
		const factionsPromise = fetchFactionsList(signal).then(data => {
			// console.log(`⏱️ [API] Factions data fetched in ${((performance.now() - factionsStart) / 1000).toFixed(2)}s`);
			return data;
		});
		
		const [mapData, eventsData, factionsData] = await Promise.all([
			mapPromise,
			eventsPromise,
			factionsPromise,
		]);
		
		// console.log(`⏱️ [API] All requests completed in ${((performance.now() - fetchStart) / 1000).toFixed(2)}s`);
		
	// Create a map of faction tiles from regular map data
	const allFactionTiles = createFactionTilesMap(mapData.tiles, factionsData.factions);
	
	// Save all data to localStorage
	saveMapDataToStorage(mapData);
	saveEventsDataToStorage(eventsData);
	saveFactionsDataToStorage(factionsData);
	
	// console.log('✅ All game data fetched successfully');
		// console.log(`📊 Found ${factionsData.factions.length} factions with tiles:`, 
		// 	Array.from(allFactionTiles.entries()).map(([factionId, tiles]) => 
		// 		`${factionId}: ${tiles.length} tiles`
		// 	)
		// );
		
		return { mapData, eventsData, factionsData, allFactionTiles };
	} catch (error) {
		// Ignore AbortError - это нормальное поведение при размонтировании компонента
		if (error instanceof Error && error.name === 'AbortError') {
			// console.log('ℹ️ Game data fetch aborted (component unmounted)');
			throw error;
		}
		
		console.error('💥 Failed to fetch all game data:', error);
		throw error;
	}
}

/**
 * Создает карту ячеек фракций из данных карты
 * @param tiles - Все ячейки карты
 * @param factions - Список фракций
 * @returns Map с ячейками для каждой фракции
 */
function createFactionTilesMap(
	tiles: ApiTile[], 
	factions: FactionListItem[]
): Map<string, FactionTileInfo[]> {
	const factionTilesMap = new Map<string, FactionTileInfo[]>();
	
	// Инициализируем карту для всех фракций
	factions.forEach(faction => {
		factionTilesMap.set(faction.id, []);
	});
	
	// Группируем ячейки по фракциям
	tiles.forEach(tile => {
		if (tile.faction_id) {
			const factionTiles = factionTilesMap.get(tile.faction_id);
			if (factionTiles) {
				factionTiles.push({
					id: tile.id,
					x: tile.x,
					y: tile.y,
					zone: tile.zone,
					level: tile.level,
					hp: tile.hp,
					defense: tile.defense,
					faction_id: tile.faction_id,
					texture: tile.texture,
				});
			}
		}
	});
	
	return factionTilesMap;
} 