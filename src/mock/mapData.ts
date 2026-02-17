import type { ApiTile, ApiMine, ApiEvent, FactionListItem, MineType } from '../api/map';
import type { UserProfile } from '../api/game';

// Конфигурация моковой карты
const MOCK_MAP_CONFIG = {
	rows: 100,  // Увеличено с 50 до 100
	cols: 50,   // Уменьшено с 100 до 50
	factionsCount: 4,
	minesPerFaction: 5,
	eventsCount: 10,
};

// Генерация ID
const generateTileId = (x: number, y: number): string => `tile-${x}-${y}`;
const generateMineId = (index: number): string => `mine-${index}`;
const generateFactionId = (index: number): string => `faction-${index}`;

// Определение зоны по координатам (квадранты)
function getZoneForCoordinates(x: number, y: number, cols: number, rows: number): 'NORTH' | 'EAST' | 'SOUTH' | 'WEST' {
	const midX = cols / 2;
	const midY = rows / 2;
	
	if (y < midY) {
		return x < midX ? 'NORTH' : 'EAST';
	} else {
		return x < midX ? 'WEST' : 'SOUTH';
	}
}

// Генерация моковых тайлов
function generateMockTiles(): ApiTile[] {
	const tiles: ApiTile[] = [];
	
	for (let y = 0; y < MOCK_MAP_CONFIG.rows; y++) {
		for (let x = 0; x < MOCK_MAP_CONFIG.cols; x++) {
			const zone = getZoneForCoordinates(x, y, MOCK_MAP_CONFIG.cols, MOCK_MAP_CONFIG.rows);
			const level = Math.floor(Math.random() * 3) + 1; // Уровни 1-3
			const maxHp = 1000 * level;
			
			// Случайно распределяем тайлы между фракциями (или оставляем нейтральными)
			let factionId: string | null = null;
			if (Math.random() > 0.3) { // 70% тайлов принадлежат фракциям
				const factionIndex = Math.floor(Math.random() * MOCK_MAP_CONFIG.factionsCount);
				factionId = generateFactionId(factionIndex);
			}
			
			tiles.push({
				id: generateTileId(x, y),
				x,
				y,
				zone,
				level,
				hp: maxHp,
				defense: Math.floor(Math.random() * 100) + 50, // Защита 50-150
				faction_id: factionId,
				texture: 0, // Всегда используем текстуру 0 (mock_tile.webp)
				is_attackable: false,
			});
		}
	}
	
	return tiles;
}

// Генерация моковых шахт
function generateMockMines(): ApiMine[] {
	const mines: ApiMine[] = [];
	const mineTypes: MineType[] = ['DEFAULT', 'IMPROVED', 'EPIC'];
	
	// Распределяем шахты равномерно по карте
	const totalMines = MOCK_MAP_CONFIG.factionsCount * MOCK_MAP_CONFIG.minesPerFaction;
	
	for (let i = 0; i < totalMines; i++) {
		const x = Math.floor(Math.random() * MOCK_MAP_CONFIG.cols);
		const y = Math.floor(Math.random() * MOCK_MAP_CONFIG.rows);
		const zone = getZoneForCoordinates(x, y, MOCK_MAP_CONFIG.cols, MOCK_MAP_CONFIG.rows);
		const type = mineTypes[Math.floor(Math.random() * mineTypes.length)];
		const factionIndex = i % MOCK_MAP_CONFIG.factionsCount;
		
		// HP и выход зависят от типа шахты
		const hpMap: Record<MineType, number> = { DEFAULT: 500, IMPROVED: 1000, EPIC: 2000 };
		const outputMap: Record<MineType, number> = { DEFAULT: 10, IMPROVED: 20, EPIC: 50 };
		
		mines.push({
			id: generateMineId(i),
			x,
			y,
			zone,
			type,
			hp: hpMap[type],
			defense: Math.floor(Math.random() * 100) + 50,
			output: outputMap[type],
			faction_id: generateFactionId(factionIndex),
			is_attackable: false,
		});
	}
	
	return mines;
}

// Генерация моковых событий
function generateMockEvents(tiles: ApiTile[], mines: ApiMine[]): ApiEvent[] {
	const events: ApiEvent[] = [];
	const eventTypes: Array<'BATTLE' | 'TILE_UPGRADE' | 'MINE_UPGRADE'> = ['BATTLE', 'TILE_UPGRADE', 'MINE_UPGRADE'];
	
	for (let i = 0; i < MOCK_MAP_CONFIG.eventsCount; i++) {
		const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
		const nowSeconds = Math.floor(Date.now() / 1000);
		// Время в секундах: от 60 до 3600 секунд (1 мин - 1 час)
		const timeRemaining = Math.floor(Math.random() * 3540) + 60;
		const endTime = nowSeconds + timeRemaining;
		
		if (type === 'BATTLE') {
			// Событие атаки на случайный тайл
			const tile = tiles[Math.floor(Math.random() * Math.min(100, tiles.length))];
			const maxHp = 1000 * tile.level;
			const damage = Math.floor(Math.random() * maxHp * 0.5); // До 50% урона
			
			events.push({
				tile_id: tile.id,
				x: tile.x,
				y: tile.y,
				type: 'BATTLE',
				initiator_faction_id: generateFactionId(Math.floor(Math.random() * MOCK_MAP_CONFIG.factionsCount)),
				defending_faction_id: tile.faction_id ?? null,
				end_time: endTime,
				goal: maxHp,
				progress: damage,
				time_remaining: timeRemaining,
			});
		} else if (type === 'TILE_UPGRADE') {
			// Событие улучшения тайла
			const tile = tiles[Math.floor(Math.random() * Math.min(100, tiles.length))];
			const goalGold = 1000;
			const collectedGold = Math.floor(Math.random() * goalGold);
			
			events.push({
				tile_id: tile.id,
				x: tile.x,
				y: tile.y,
				type: 'TILE_UPGRADE',
				initiator_faction_id: tile.faction_id || generateFactionId(0),
				end_time: endTime,
				goal: goalGold,
				progress: collectedGold,
				time_remaining: timeRemaining,
			});
		} else if (type === 'MINE_UPGRADE' && mines.length > 0) {
			// Событие улучшения шахты
			const mine = mines[Math.floor(Math.random() * mines.length)];
			const goalGold = 2000;
			const collectedGold = Math.floor(Math.random() * goalGold);
			
			events.push({
				tile_id: `mine-${mine.id}`,
				x: mine.x,
				y: mine.y,
				type: 'MINE_UPGRADE',
				initiator_faction_id: mine.faction_id || generateFactionId(0),
				end_time: endTime,
				goal: goalGold,
				progress: collectedGold,
				time_remaining: timeRemaining,
			});
		}
	}
	
	return events;
}

// Генерация моковых фракций
function generateMockFactions(tiles: ApiTile[], mines: ApiMine[]): FactionListItem[] {
	const factions: FactionListItem[] = [];
	const factionNames = ['Северное королевство', 'Восточная империя', 'Южные земли', 'Западный альянс'];
	
	for (let i = 0; i < MOCK_MAP_CONFIG.factionsCount; i++) {
		const factionId = generateFactionId(i);
		const factionTiles = tiles.filter(t => t.faction_id === factionId);
		const factionMines = mines.filter(m => m.faction_id === factionId);
		
		// Выбираем случайный тайл как столицу
		const capitalTile = factionTiles.length > 0 
			? factionTiles[Math.floor(Math.random() * factionTiles.length)]
			: null;
		
		// Первая фракция принадлежит моковому пользователю
		const isUserFaction = i === 0;
		
		factions.push({
			id: factionId,
			owner_id: isUserFaction ? 'mock-user-1' : `user-${i}`,
			owner_name: isUserFaction ? 'Mock User' : `Player ${i + 1}`,
			capital_tile_id: capitalTile?.id || null,
			name: factionNames[i] || `Faction ${i + 1}`,
			created_at: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000).toISOString(),
			gold_balance: Math.floor(Math.random() * 10000) + 1000,
			tiles: factionTiles.map(t => ({ id: t.id, x: t.x, y: t.y })),
			mines: factionMines.map(m => ({ id: m.id, x: m.x, y: m.y })),
			capital: capitalTile ? { id: capitalTile.id, x: capitalTile.x, y: capitalTile.y } : null,
		});
	}
	
	return factions;
}

// Простые "axial" соседи (6 направлений) для моков.
// Важно: в боевом режиме мы полагаемся на серверный is_attackable, так что это только для MOCK_MODE.
function getHexNeighbors(x: number, y: number): Array<[number, number]> {
	return [
		[x + 1, y],
		[x - 1, y],
		[x, y + 1],
		[x, y - 1],
		[x + 1, y - 1],
		[x - 1, y + 1],
	];
}

function applyMockAttackableFlags(tiles: ApiTile[], mines: ApiMine[]) {
	const userFactionId = generateFactionId(0); // в MOCK_MODE MapScreen выбирает faction-0 как "нашу"

	// Собираем координаты наших клеток/шахт
	const ownedCoords = new Set<string>();
	for (const t of tiles) {
		if (t.faction_id === userFactionId) ownedCoords.add(`${t.x},${t.y}`);
	}
	for (const m of mines) {
		if (m.faction_id === userFactionId) ownedCoords.add(`${m.x},${m.y}`);
	}

	// Соседние координаты
	const neighborCoords = new Set<string>();
	for (const key of ownedCoords) {
		const [xStr, yStr] = key.split(',');
		const x = Number(xStr);
		const y = Number(yStr);
		for (const [nx, ny] of getHexNeighbors(x, y)) {
			// в моках карта ограничена прямоугольником
			if (nx < 0 || ny < 0 || nx >= MOCK_MAP_CONFIG.cols || ny >= MOCK_MAP_CONFIG.rows) continue;
			neighborCoords.add(`${nx},${ny}`);
		}
	}

	const attackableIds = new Set<string>();

	// Тайлы на соседних координатах, которые не наши
	for (const t of tiles) {
		if (!neighborCoords.has(`${t.x},${t.y}`)) continue;
		if (t.faction_id !== userFactionId) attackableIds.add(t.id);
	}

	// Шахты на соседних координатах, которые не наши
	for (const m of mines) {
		if (!neighborCoords.has(`${m.x},${m.y}`)) continue;
		if (m.faction_id !== userFactionId) attackableIds.add(m.id);
	}

	// Проставляем флаги
	for (const t of tiles) t.is_attackable = attackableIds.has(t.id);
	for (const m of mines) m.is_attackable = attackableIds.has(m.id);
}

// Основная функция генерации моковых данных
export function generateMockMapData() {
	// console.log(`🎮 Generating mock map data: ${MOCK_MAP_CONFIG.cols}x${MOCK_MAP_CONFIG.rows} (cols × rows)`);
	
	const tiles = generateMockTiles();
	const mines = generateMockMines();
	applyMockAttackableFlags(tiles, mines);
	const events = generateMockEvents(tiles, mines);
	const factions = generateMockFactions(tiles, mines);
	
	// console.log(`✅ Mock map generated:`, {
	// 	tiles: tiles.length,
	// 	mines: mines.length,
	// 	events: events.length,
	// 	factions: factions.length,
	// 	size: `${MOCK_MAP_CONFIG.cols}x${MOCK_MAP_CONFIG.rows}`,
	// 	mockTile: 'mock_tile.webp'
	// });
	
	return {
		mapData: { tiles, mines },
		eventsData: { 
			events,
			server_time: Math.floor(Date.now() / 1000) // Текущее время сервера в секундах
		},
		factionsData: { factions, total: factions.length },
	};
}

// Кешированная версия моковых данных (генерируется один раз)
let cachedMockData: ReturnType<typeof generateMockMapData> | null = null;

export function getMockMapData() {
	if (!cachedMockData) {
		cachedMockData = generateMockMapData();
	}
	
	// Add fog of war support for mock data - show all tiles (no fog)
	const visibleTileIds = new Set(cachedMockData.mapData.tiles.map(t => t.id));
	cachedMockData.mapData.mines.forEach(m => visibleTileIds.add(m.id));
	
	// Create faction tiles map
	const allFactionTiles = new Map<string, any[]>();
	if (!cachedMockData) {
		throw new Error('Mock data not initialized');
	}
	cachedMockData.factionsData.factions.forEach(faction => {
		const factionTiles = cachedMockData!.mapData.tiles
			.filter(t => t.faction_id === faction.id)
			.map(t => ({
				id: t.id,
				x: t.x,
				y: t.y,
				zone: t.zone,
				level: t.level,
				hp: t.hp,
				defense: t.defense,
				faction_id: t.faction_id!,
				texture: t.texture,
			}));
		allFactionTiles.set(faction.id, factionTiles);
	});
	
	const result = {
		tiles: cachedMockData.mapData.tiles,
		mines: cachedMockData.mapData.mines,
		visibleTileIds,
		clientFactionId: 'faction-0', // Mock faction ID
		eventsData: cachedMockData.eventsData,
		factionsData: cachedMockData.factionsData,
	};
	
	console.log('🎮 getMockMapData returning:', {
		tiles: result.tiles.length,
		mines: result.mines.length,
		visibleTileIds: result.visibleTileIds.size,
		clientFactionId: result.clientFactionId,
	});
	
	return result;
}

// Сброс кеша (полезно для тестирования)
export function resetMockMapData() {
	cachedMockData = null;
}

// Генерация мокового профиля пользователя
export function getMockUserProfile(): UserProfile {
	return {
		id: 'mock-user-1',
		first_name: 'Mock User',
		last_name: 'Tester',
		username: 'mock_user',
		is_streamer: false,
		gold_balance: 5000,
		stars: 100,
		referrals_count: 5,
		level: 5,
		attack: 50,
		defense: 30,
		tutorial_completed: true,
	};
}

