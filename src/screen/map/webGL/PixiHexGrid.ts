import * as PIXI from 'pixi.js';
import type { RenderData } from '../IMapRenderer';
import type { ApiTile, ApiMine } from '../../../api/map';
import { TextureLoader } from './TextureLoader';
import { createHPBar, createHexBorder, createTextWithShadow, formatTime } from './HexGraphics';
import { MOCK_MODE } from '../../../config';
// import { ColorTintFilter } from './ColorTintFilter'; // ВРЕМЕННО ОТКЛЮЧЕНО

/**
 * Управляет hex grid сеткой на PixiJS
 * Создает и обновляет sprites для тайлов, столиц, шахт
 */
export class PixiHexGrid {
	private stage: PIXI.Container;
	private tilesContainer: PIXI.Container; // Содержит ВСЁ: тайлы, столицы, шахты (с изометрической сортировкой)
	private eventsContainer: PIXI.Container;
	
	// Карта texture paths для кэширования
	private textures: Map<string, PIXI.Texture> = new Map();
	private tileSprites: Map<string, any> = new Map();
	private textureLoader: TextureLoader;
	
	// Hex grid параметры
	private tileWidth: number = 50;
	private tileHeight: number = 50;
	private _rows: number = 50;
	
	// Viewport
	private viewX: number = 0;
	private viewY: number = 0;
	private viewScale: number = 1;
	
	// Данные для обновления таймеров
	private currentEvents: any[] = [];
	private currentTiles: ApiTile[] = [];
	private currentMines: any[] = [];
	private currentClientFactionId?: string | null;
	private currentFactions?: any[];
	private tileDamage: Record<string, number> = {}; // tile_id/mine_id -> current HP
	private timerUpdateInterval?: number;
	private renderCallback?: () => void; // Callback для принудительной перерисовки
	
	constructor(stage: PIXI.Container, renderCallback?: () => void) {
		this.stage = stage;
		this.textureLoader = TextureLoader.getInstance();
		this.renderCallback = renderCallback;
		
		// Создаем контейнеры для разных слоев
		// tilesContainer содержит ВСЁ (тайлы, столицы, шахты) с правильной изометрической сортировкой
		this.tilesContainer = new PIXI.Container();
		this.eventsContainer = new PIXI.Container();
		
		// Добавляем в stage в правильном порядке (z-index)
		this.stage.addChild(this.tilesContainer);
		this.stage.addChild(this.eventsContainer);
		
		console.log('🏗️ [PixiHexGrid] Hex grid initialized');
	}
	
	/**
	 * Обновить сетку с новыми данными (асинхронно)
	 */
	async update(data: RenderData): Promise<void> {
		// Обновляем параметры
		this.tileWidth = data.tileWidth;
		this.tileHeight = data.tileHeight;
		this._rows = data.rows;
		this.viewX = data.viewX;
		this.viewY = data.viewY;
		this.viewScale = data.viewScale;
		
		// Применяем viewport трансформацию
		this.stage.position.set(-this.viewX, -this.viewY);
		this.stage.scale.set(this.viewScale, this.viewScale);
		
		// Viewport culling - рендерим только видимые тайлы
		const visibleTiles = this.getVisibleTiles(data.tiles);
		
		// Обновляем слой тайлов
		// ВАЖНО: столицы И ШАХТЫ теперь рисуются вместе с тайлами для правильного z-ordering
		await this.updateTileLayer(visibleTiles, data.factions, data.mines);
		
	// Сохраняем данные для обновления таймеров
	this.currentEvents = data.events;
	this.currentTiles = data.tiles;
	this.currentMines = data.mines;
	this.currentClientFactionId = data.clientFactionId;
	this.currentFactions = data.factions;
	this.tileDamage = data.tileDamage;
	
	// Обновляем слой событий (battles/upgrades)
	this.updateEventLayer(data.events, data.tiles, data.mines, data.clientFactionId, data.factions);
		
		// Запускаем таймер обновления событий (если еще не запущен)
		this.startEventTimer();
	}
	
	/**
	 * Получить тайлы, видимые во viewport (с padding для плавной прокрутки)
	 */
	private getVisibleTiles(allTiles: ApiTile[]): ApiTile[] {
		// ВРЕМЕННО: отключаем culling для отладки
		// Вернем все тайлы чтобы увидеть что они рендерятся
		console.log(`🔍 [PixiHexGrid] Viewport culling DISABLED (debug mode) - rendering all ${allTiles.length} tiles`);
		return allTiles;
		
		/* TODO: Fix viewport culling
		if (!this._viewportWidth || !this._viewportHeight) {
			// Если viewport не установлен, возвращаем все тайлы
			return allTiles;
		}
		
		// Вычисляем границы видимой области с padding (20% дополнительно для плавности)
		const padding = 1.2;
		const visibleLeft = this.viewX - (this._viewportWidth * padding) / this.viewScale;
		const visibleRight = this.viewX + (this._viewportWidth * padding) / this.viewScale;
		const visibleTop = this.viewY - (this._viewportHeight * padding) / this.viewScale;
		const visibleBottom = this.viewY + (this._viewportHeight * padding) / this.viewScale;
		
		// Фильтруем тайлы по видимости
		const visibleTiles = allTiles.filter(tile => {
			const { x, y } = this.apiCoordsToScreen(tile.x, tile.y);
			
			// Проверяем что тайл внутри видимой области (с учетом размера тайла)
			const tileSize = Math.max(this.tileWidth, this.tileHeight) * 1.5; // С запасом
			return (
				x + tileSize >= visibleLeft &&
				x - tileSize <= visibleRight &&
				y + tileSize >= visibleTop &&
				y - tileSize <= visibleBottom
			);
		});
		
		console.log(`🔍 [PixiHexGrid] Culling: ${visibleTiles.length}/${allTiles.length} tiles visible`);
		return visibleTiles;
		*/
	}
	
	/**
	 * Обновить слой тайлов (асинхронно загружает текстуры)
	 * Столицы И ШАХТЫ рисуются вместе с тайлами для правильного изометрического z-ordering
	 */
	private async updateTileLayer(tiles: ApiTile[], factions: any[], mines: ApiMine[]): Promise<void> {
		// Очищаем старые спрайты
		this.tilesContainer.removeChildren();
		this.tileSprites.clear();
		
		// Создаем Map для быстрой проверки столиц
		const capitalTileIds = new Set(
			factions.filter(f => f.capital_tile_id).map(f => f.capital_tile_id)
		);
		
		// Создаем Set существующих координат тайлов
		const tileCoords = new Set(tiles.map(t => `${t.x},${t.y}`));
		
		// Находим шахты БЕЗ соответствующих тайлов (нужно создать базовые тайлы)
		const minesWithoutTiles = mines.filter(m => !tileCoords.has(`${m.x},${m.y}`));
		
		// DEBUG: Логируем информацию о столицах
		console.log(`🏰 [PixiHexGrid] Factions with capitals:`, factions.filter(f => f.capital_tile_id));
		console.log(`🏰 [PixiHexGrid] Capital tile IDs:`, Array.from(capitalTileIds));
		console.log(`⛏️ [PixiHexGrid] Mines count: ${mines.length}`);
		console.log(`⛏️ [PixiHexGrid] Mines without tiles: ${minesWithoutTiles.length}`);
		
		// Создаем единый массив элементов для рендеринга
		// Элементы могут быть: { type: 'tile' | 'mine' | 'ocean', data: tile/mine/null, x: number, y: number }
		const renderItems: Array<{ type: 'tile' | 'mine' | 'ocean', data: any, x: number, y: number }> = [];
		
		// Добавляем тайлы
		tiles.forEach(tile => {
			renderItems.push({ type: 'tile', data: tile, x: tile.x, y: tile.y });
		});
		
		// Добавляем шахты БЕЗ тайлов (для них нужно создать базовый тайл)
		minesWithoutTiles.forEach(mine => {
			renderItems.push({ type: 'mine', data: mine, x: mine.x, y: mine.y });
		});
		
		// Определяем границы карты по строкам (Y) для добавления океанских тайлов
		const rowBounds = new Map<number, { minX: number; maxX: number }>();
		[...tiles, ...minesWithoutTiles].forEach(item => {
			const existing = rowBounds.get(item.y);
			if (!existing) {
				rowBounds.set(item.y, { minX: item.x, maxX: item.x });
			} else {
				existing.minX = Math.min(existing.minX, item.x);
				existing.maxX = Math.max(existing.maxX, item.x);
			}
		});
		
		// Определяем границы карты по столбцам (X) для добавления океанских тайлов
		const colBounds = new Map<number, { minY: number; maxY: number }>();
		[...tiles, ...minesWithoutTiles].forEach(item => {
			const existing = colBounds.get(item.x);
			if (!existing) {
				colBounds.set(item.x, { minY: item.y, maxY: item.y });
			} else {
				existing.minY = Math.min(existing.minY, item.y);
				existing.maxY = Math.max(existing.maxY, item.y);
			}
		});
		
		// Добавляем океанские тайлы по периметру
		let oceanTilesCount = 0;
		
		// По строкам (Y): 16 тайлов слева и справа каждой строки
		rowBounds.forEach((bounds, y) => {
			// 16 тайлов слева
			for (let i = 16; i >= 1; i--) {
				renderItems.push({ type: 'ocean', data: null, x: bounds.minX - i, y });
			}
			// 16 тайлов справа
			for (let i = 1; i <= 16; i++) {
				renderItems.push({ type: 'ocean', data: null, x: bounds.maxX + i, y });
			}
			oceanTilesCount += 32;
		});
		
		// По столбцам (X): 16 тайлов сверху и снизу каждого столбца
		colBounds.forEach((bounds, x) => {
			// 16 тайлов сверху
			for (let i = 16; i >= 1; i--) {
				renderItems.push({ type: 'ocean', data: null, x, y: bounds.minY - i });
			}
			// 16 тайлов снизу
			for (let i = 1; i <= 16; i++) {
				renderItems.push({ type: 'ocean', data: null, x, y: bounds.maxY + i });
			}
			oceanTilesCount += 32;
		});
		
		console.log(`🌊 [PixiHexGrid] Added ${oceanTilesCount} ocean tiles around ${rowBounds.size} rows and ${colBounds.size} columns`);
		
		// Сортируем ВСЁ для правильного z-ordering (построчно)
		// Сначала по Y (строки), потом по X (внутри строки)
		// Каждая следующая строка рисуется поверх предыдущей
		const sortedItems = renderItems.sort((a, b) => {
			if (a.y !== b.y) return a.y - b.y; // Сортировка по строкам
			return a.x - b.x; // Внутри строки - слева направо
		});
		
		console.log(`🎨 [PixiHexGrid] Rendering ${tiles.length} tiles + ${mines.length} mines + ${oceanTilesCount} ocean tiles in z-order (row by row)`);
		
		// Загружаем текстуры параллельно, но сохраняем порядок
		const loadPromises = sortedItems.map(async (item, index) => {
			try {
				const screenPos = this.apiCoordsToScreen(item.x, item.y);
				const screenX = screenPos.x;
				const screenY = screenPos.y;
				
				if (item.type === 'tile') {
					// Обрабатываем обычный тайл
					const tile = item.data;
					const isCapital = capitalTileIds.has(tile.id);
					
					// DEBUG: Логируем загрузку столицы
					if (isCapital) {
						console.log(`🏰 [PixiHexGrid] Loading CAPITAL texture for tile ${tile.id} at (${tile.x}, ${tile.y}), zone: ${tile.zone}, level: ${tile.level}`);
					}
					
					// Выбираем текстуру: столица или обычный тайл
					let texture: PIXI.Texture;
					if (isCapital) {
						// Для столицы используем capital texture с учетом level
						texture = await this.textureLoader.loadCapitalTexture(tile.zone, tile.level);
					} else {
						// Для обычных тайлов: level 1 = default_tiles, level > 1 = improoved_tiles
						texture = await this.textureLoader.loadTileTexture(tile.zone, tile.texture, tile.level);
					}
					
					// DEBUG: Проверяем текстуру столицы
					if (isCapital) {
						console.log(`✅ [PixiHexGrid] Capital texture loaded successfully:`, {
							tileId: tile.id,
							zone: tile.zone,
							level: tile.level,
							textureSize: `${texture.width}x${texture.height}`,
							position: { x: screenX, y: screenY }
						});
					}
					
					// Создаем спрайт тайла
					const sprite = new PIXI.Sprite(texture);
					sprite.anchor.set(0.5, 0.5);
					sprite.position.set(screenX, screenY);
					
					// DEBUG: Логируем тайлы в районе экранных координат (9200-9500, 6150-6270)
					if (screenX >= 9200 && screenX <= 9500 && screenY >= 6150 && screenY <= 6270) {
						console.log(`🔍 [RENDER] Tile (${tile.x},${tile.y}) → Screen (${screenX.toFixed(0)}, ${screenY.toFixed(0)})`);
					}
					
				// Масштабируем до размера тайла
				// В моковом режиме используем меньший масштаб для создания отступов между тайлами
				const scaleMultiplier = MOCK_MODE ? 1.85 : 1.5;
				const scale = Math.max(this.tileWidth / texture.width, this.tileHeight / texture.height) * scaleMultiplier;
				sprite.scale.set(scale, scale);
					
					// Применить colorization для тайлов с faction_id
					if (tile.faction_id) {
						const faction = factions.find(f => f.id === tile.faction_id);
						if (faction) {
							const color = this.getFactionColor(faction);
							sprite.tint = color;
							
							if (isCapital) {
								console.log(`🎨 [PixiHexGrid] Applied TINT to capital:`, {
									tileId: tile.id,
									factionId: tile.faction_id,
									factionName: faction.name,
									color: `0x${color.toString(16).padStart(6, '0')}`,
								});
							}
						}
					}
					
					// ВАЖНО: Шахты теперь НЕ рисуются поверх тайлов!
					// Шахты теперь являются отдельными тайлами и рендерятся отдельно
					// Этот код больше не используется
					
					return { sprite, item, index, isCapital, mineSprite: null };
					
				} else if (item.type === 'mine') {
					// Обрабатываем шахту (теперь шахты - это отдельные тайлы, не накладываются поверх)
					const mine = item.data;
					
					// Загружаем текстуру шахты (с учетом зоны!)
					const mineTexture = await this.textureLoader.loadMineTexture(mine.type, mine.zone);
					const mineSprite = new PIXI.Sprite(mineTexture);
					mineSprite.anchor.set(0.5, 0.5);
					mineSprite.position.set(screenX, screenY);
					
					// Масштабируем до размера тайла
					const scaleMultiplier = MOCK_MODE ? 1.85 : 1.5;
					const scale = Math.max(this.tileWidth / mineTexture.width, this.tileHeight / mineTexture.height) * scaleMultiplier;
					mineSprite.scale.set(scale, scale);
					
					// Применить colorization к шахте, если она принадлежит фракции
					if (mine.faction_id) {
						const faction = factions.find(f => f.id === mine.faction_id);
						if (faction) {
							const color = this.getFactionColor(faction);
							mineSprite.tint = color;
							
							console.log(`🎨 [PixiHexGrid] Applied TINT to mine:`, {
								mineId: mine.id,
								coords: `(${mine.x},${mine.y})`,
								type: mine.type,
								zone: mine.zone,
								factionId: mine.faction_id,
								factionName: faction.name,
								color: `0x${color.toString(16).padStart(6, '0')}`,
							});
						}
					}
					
					// DEBUG: Логируем шахты
					if (screenX >= 9200 && screenX <= 9500 && screenY >= 6150 && screenY <= 6270) {
						console.log(`⛏️ [RENDER] Mine (${mine.x},${mine.y}) → Screen (${screenX.toFixed(0)}, ${screenY.toFixed(0)})`);
					}
					
					return { sprite: mineSprite, item, index, isCapital: false, mineSprite: null };
				} else {
					// Обрабатываем океанский тайл (item.type === 'ocean')
					const oceanTexture = await this.textureLoader.loadOceanTexture();
					const oceanSprite = new PIXI.Sprite(oceanTexture);
					oceanSprite.anchor.set(0.5, 0.5);
					oceanSprite.position.set(screenX, screenY);
					
					// Масштабируем до размера тайла
					const scaleMultiplier = MOCK_MODE ? 1.85 : 1.5;
					const scale = Math.max(this.tileWidth / oceanTexture.width, this.tileHeight / oceanTexture.height) * scaleMultiplier;
					oceanSprite.scale.set(scale, scale);
					
					return { sprite: oceanSprite, item, index, isCapital: false, mineSprite: null };
				}
			} catch (error) {
				console.warn(`Failed to load texture:`, error, item);
				// Fallback: создаем цветной прямоугольник
				const fallback = this.createFallbackTile(
					{ zone: item.data.zone || 'NORTH' } as any,
					item.x,
					item.y
				);
				return { sprite: fallback, item, index, isCapital: false, mineSprite: null };
			}
		});
		
		// Ждем загрузки всех текстур
		const loadedSprites = await Promise.all(loadPromises);
		
		// Добавляем спрайты в контейнер в правильном порядке (по индексу)
		// Это гарантирует что каждая следующая строка рисуется поверх предыдущей
		let capitalsCount = 0;
		let minesCount = 0;
		let oceanCount = 0;
		loadedSprites
			.sort((a, b) => a.index - b.index)
			.forEach(({ sprite, item, isCapital }) => {
				// Добавляем спрайт (тайл, шахта или океан)
				this.tilesContainer.addChild(sprite);
				
				// Для тайлов сохраняем в map
				if (item.type === 'tile') {
					this.tileSprites.set(item.data.id, sprite);
				}
				
				if (isCapital) capitalsCount++;
				if (item.type === 'mine') minesCount++;
				if (item.type === 'ocean') oceanCount++;
			});
		
		console.log(`✅ [PixiHexGrid] Loaded ${tiles.length} tiles + ${minesCount} mines + ${oceanCount} ocean tiles (including ${capitalsCount} capitals)`);
		
		// DEBUG: Логируем тайлы в районе (85-92, 80-86) для отладки кликов
		const debugTiles = tiles.filter(t => 
			t.x >= 85 && t.x <= 92 && t.y >= 80 && t.y <= 86
		);
		if (debugTiles.length > 0) {
			console.log(`🔍 [DEBUG] Tiles in area (85-92, 80-86):`, 
				debugTiles.map(t => `(${t.x},${t.y})`).join(', '));
		} else {
			console.log(`⚠️ [DEBUG] NO tiles found in area (85-92, 80-86)`);
		}
	}
	
	/**
	 * Создать fallback тайл (цветной прямоугольник)
	 * Используется когда текстура не загрузилась
	 */
	private createFallbackTile(tile: ApiTile, apiX: number, apiY: number): PIXI.Graphics {
		const { x, y } = this.apiCoordsToScreen(apiX, apiY);
		const graphics = new PIXI.Graphics();
		graphics.rect(-this.tileWidth / 2, -this.tileHeight / 2, this.tileWidth, this.tileHeight);
		graphics.fill(this.getZoneColor(tile.zone));
		graphics.position.set(x, y);
		
		return graphics;
	}
	
	/**
	 * Обновить слой событий (battles/upgrades)
	 */
	private updateEventLayer(
		events: any[],
		tiles: ApiTile[],
		mines: any[],
		clientFactionId?: string | null,
		factions?: any[]
	): void {
		this.eventsContainer.removeChildren();
		
		if (!events || events.length === 0) {
			return;
		}
		
		// Создаем Map для быстрого поиска тайлов по ID
		const tileMap = new Map(tiles.map(t => [t.id, t]));
		
		// Создаем Map для шахт (используем mine.id как ключ)
		const mineMap = new Map(mines.map(m => [m.id, m]));
		
		// Обрабатываем каждое событие
		events.forEach(event => {
			let tile: ApiTile | undefined;
			
			// Для MINE_UPGRADE событий ищем шахту и создаем псевдо-тайл
			if (event.type === 'MINE_UPGRADE') {
				const mine = mineMap.get(event.tile_id);
				if (mine) {
					// Создаем псевдо-тайл для шахты с координатами из события
					tile = {
						id: `mine-${mine.id}`,
						x: event.x,
						y: event.y,
						level: 1,
						hp: 1000,
						faction_id: mine.faction_id
					} as ApiTile;
				}
			} else {
				// Для обычных событий ищем тайл по ID
				tile = tileMap.get(event.tile_id);
			}
			
			if (!tile) return;
			
			// Получаем экранные координаты тайла
			const { x, y } = this.apiCoordsToScreen(tile.x, tile.y);
			
			// Создаем контейнер для события
			const eventContainer = new PIXI.Container();
			eventContainer.position.set(x, y);
			
		if (event.type === 'BATTLE') {
			this.renderBattleEvent(
				eventContainer,
				event,
				tile,
				clientFactionId,
				factions
			);
		} else if (event.type === 'TILE_UPGRADE' || event.type === 'MINE_UPGRADE') {
			this.renderUpgradeEvent(
				eventContainer,
				event,
				tile,
				clientFactionId
			);
		}
			
			this.eventsContainer.addChild(eventContainer);
		});
		
		console.log(`✅ [PixiHexGrid] Rendered ${events.length} events`);
	}
	
	/**
	 * Отрисовать событие сражения (BATTLE)
	 */
	private renderBattleEvent(
		container: PIXI.Container,
		event: any,
		tile: ApiTile,
		clientFactionId?: string | null,
		factions?: any[]
	): void {
		// Определяем тип взаимодействия
		let battleType: 'our_attack' | 'enemy_attack_our_tile' | 'other_battle' | null = null;
		
		if (clientFactionId && factions) {
			if (event.initiator_faction_id === clientFactionId) {
				battleType = 'our_attack';
			} else if (tile.faction_id === clientFactionId) {
				battleType = 'enemy_attack_our_tile';
			} else {
				battleType = 'other_battle';
			}
		}
		
		// Вычисляем прогресс атаки (оставшееся HP)
		// В tileDamage теперь хранится current_hp (оставшееся HP)
		const tileId = event.tile_id;
		const currentHp = this.tileDamage[tileId] || event.goal;
		const hpPercent = currentHp / event.goal; // 0.0 - 1.0, где 1.0 = полное HP, 0.0 = нет HP
		
		// Определяем цвета
		let hpColor = 0xFC2F27; // Красный по умолчанию
		const borderColor = 0xFC2F27; // Красная граница
		
		if (battleType) {
			switch (battleType) {
				case 'our_attack':
					hpColor = 0xFC2F27; // Красный HP бар для наших атак
					break;
				case 'enemy_attack_our_tile':
					hpColor = 0xB3FD09; // Зеленый HP бар для защиты
					break;
				case 'other_battle':
					hpColor = 0xFC2F27; // Красный HP бар
					break;
			}
		}
		
		// 1. Красная граница вокруг тайла
		const border = createHexBorder(this.tileWidth, this.tileHeight, borderColor);
		border.y = 6.5; // Опускаем границу еще ниже
		container.addChild(border);
		
		// 2. HP бар
		const hpBar = createHPBar(
			this.tileWidth,
			this.tileHeight,
			hpPercent,
			hpColor,
			this.tileHeight
		);
		container.addChild(hpBar);
		
		// 3. Таймер (только при высоком zoom)
		if (this.viewScale > 0.5) { // Показываем таймер только при приближении
			const remainingTime = this.getBattleTimeRemaining(event);
			const timeText = formatTime(remainingTime);
			
			const timer = createTextWithShadow(timeText, 14, 'Bowlby One SC'); // Увеличен размер с 8 до 14
			timer.position.set(0, -this.tileHeight * 0.2);
			container.addChild(timer);
		}
	}
	
	/**
	 * Отрисовать событие апгрейда (UPGRADE)
	 */
	private renderUpgradeEvent(
		container: PIXI.Container,
		event: any,
		_tile: ApiTile,
		clientFactionId?: string | null
	): void {
		// Рисуем ТОЛЬКО если апгрейд происходит у нашей фракции
		if (!clientFactionId || event.initiator_faction_id !== clientFactionId) {
			return;
		}
		
		// Вычисляем прогресс апгрейда
		const upgradePercent = event.progress / event.goal; // 0.0 - 1.0
		
		// Зелёные цвета для апгрейда
		const borderColor = 0xB3FD09; // Зелёная граница
		const progressColor = 0xB3FD09; // Зелёный прогресс-бар
		
		// 1. Зелёная граница вокруг тайла
		const border = createHexBorder(this.tileWidth, this.tileHeight, borderColor);
		border.y = 10; // Опускаем границу еще ниже
		container.addChild(border);
		
		// 2. Зелёный прогресс-бар
		const progressBar = createHPBar(
			this.tileWidth,
			this.tileHeight,
			upgradePercent,
			progressColor,
			this.tileHeight
		);
		container.addChild(progressBar);
		
		// 3. Таймер (только при высоком zoom)
		if (this.viewScale > 0.5) {
			const remainingTime = this.getBattleTimeRemaining(event);
			const timeText = formatTime(remainingTime);
			
			const timer = createTextWithShadow(timeText, 14, 'Bowlby One SC'); // Увеличен размер с 8 до 14
			timer.position.set(0, -this.tileHeight * 0.2);
			container.addChild(timer);
		}
	}
	
	/**
	 * Вычислить оставшееся время события (в секундах)
	 */
	private getBattleTimeRemaining(event: any): number {
		const now = Date.now();
		
		// Проверяем формат end_time (секунды или миллисекунды)
		// Если end_time < 10000000000, то это секунды (Unix timestamp до 2286 года)
		// Если end_time > 10000000000, то это миллисекунды
		const endTime = event.end_time < 10000000000 
			? event.end_time * 1000  // Секунды -> миллисекунды
			: event.end_time;        // Уже миллисекунды
		
		const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
		
		// Логирование для отладки (можно убрать потом)
		if (remaining > 86400) { // Если больше суток - что-то не так
			console.warn('⚠️ [Timer] Suspicious time:', {
				event_end_time: event.end_time,
				now_ms: now,
				endTime_ms: endTime,
				remaining_sec: remaining,
				remaining_min: Math.floor(remaining / 60)
			});
		}
		
		return remaining;
	}
	
	/**
	 * Конвертировать API координаты в экранные (hex grid трансформация)
	 */
	private apiCoordsToScreen(apiX: number, apiY: number): { x: number; y: number } {
		// Hex grid константы (из Canvas2DRenderer)
		const DIAG_DX = 79.06;
		const DIAG_DY = 12.19;
		const LINE_DX = 22.61;
		const LINE_DY = 67.0;
		const ROW_SHIFT_X = -this.tileWidth * 1.35;
		const ROW_SHIFT_Y = -this.tileHeight / 1.5;
		const ORIGIN_X = (this._rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (this._rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Формула hex grid трансформации
		// Убрали Math.round() для устранения накопления ошибки округления
		// PixiJS отлично работает с субпиксельными координатами
		const x = ORIGIN_X + apiX * DIAG_DX + apiY * LINE_DX + apiY * ROW_SHIFT_X;
		const y = ORIGIN_Y + apiX * DIAG_DY + apiY * LINE_DY + apiY * ROW_SHIFT_Y;
		
		return { x, y };
	}
	
	/**
	 * Получить тайл по экранным координатам
	 */
	getTileAtScreenPosition(screenX: number, screenY: number): { x: number; y: number } | null {
		// Конвертируем screen → world координаты
		const worldX = (screenX + this.viewX) / this.viewScale;
		const worldY = (screenY + this.viewY) / this.viewScale;
		
		// Hex grid константы (ДОЛЖНЫ ТОЧНО СОВПАДАТЬ с apiCoordsToScreen!)
		const hexWidth = this.tileWidth;
		const hexHeight = this.tileHeight;
		const DIAG_DX = 79.06;  // ← ИСПРАВЛЕНО! Было 78.96
		const DIAG_DY = 12.19;  // ← ИСПРАВЛЕНО! Было 7.69
		const LINE_DX = 22.61;  // ← ИСПРАВЛЕНО! Было 23.61
		const LINE_DY = 67.0;   // ← ИСПРАВЛЕНО! Было 65.0
		const ROW_SHIFT_X = -hexWidth * 1.35;
		const ROW_SHIFT_Y = -hexHeight / 1.5;
		const ORIGIN_X = (this._rows - 1) * Math.abs(ROW_SHIFT_X);
		const ORIGIN_Y = (this._rows - 1) * Math.abs(ROW_SHIFT_Y);
		
		// Обратная трансформация (учитываем ROW_SHIFT)
		// x_screen = ORIGIN_X + apiX * DIAG_DX + apiY * (LINE_DX + ROW_SHIFT_X)
		// y_screen = ORIGIN_Y + apiX * DIAG_DY + apiY * (LINE_DY + ROW_SHIFT_Y)
		
		// Эффективные коэффициенты для apiY
		const LINE_DX_EFF = LINE_DX + ROW_SHIFT_X;
		const LINE_DY_EFF = LINE_DY + ROW_SHIFT_Y;
		
		// Решаем систему уравнений для apiX и apiY:
		const dx = worldX - ORIGIN_X;
		const dy = worldY - ORIGIN_Y;
		
		// Используем метод обратной матрицы для изометрической проекции
		const det = DIAG_DX * LINE_DY_EFF - LINE_DX_EFF * DIAG_DY;
		
		if (Math.abs(det) < 0.001) {
			console.warn('⚠️ [PixiHexGrid] Determinant too small for inverse transform');
			return null;
		}
		
		const apiX = (LINE_DY_EFF * dx - LINE_DX_EFF * dy) / det;
		const apiY = (-DIAG_DY * dx + DIAG_DX * dy) / det;
		
		// Округляем до ближайшего целого тайла
		const tileX = Math.round(apiX);
		const tileY = Math.round(apiY);
		
		console.log(`🔍 [PixiHexGrid] Screen (${screenX}, ${screenY}) → World (${worldX.toFixed(1)}, ${worldY.toFixed(1)}) → Float (${apiX.toFixed(2)}, ${apiY.toFixed(2)}) → Tile (${tileX}, ${tileY})`);
		
		return { x: tileX, y: tileY };
	}
	
	/**
	 * Перезагрузить текстуры (после context restore)
	 */
	reloadTextures(): void {
		console.log('🔄 [PixiHexGrid] Reloading textures...');
		// TODO: Реализовать перезагрузку текстур
		this.textures.clear();
	}
	
	/**
	 * Запустить таймер обновления событий
	 */
	private startEventTimer(): void {
		// Если таймер уже запущен, ничего не делаем
		if (this.timerUpdateInterval !== undefined) {
			return;
		}
		
	// Обновляем события каждую секунду
	this.timerUpdateInterval = window.setInterval(() => {
		if (this.currentEvents.length > 0) {
			this.updateEventLayer(
				this.currentEvents,
				this.currentTiles,
				this.currentMines,
				this.currentClientFactionId,
				this.currentFactions
			);
				
				// Принудительно перерисовываем stage
				if (this.renderCallback) {
					this.renderCallback();
				}
			}
		}, 1000); // Обновляем каждую секунду
		
		console.log('⏰ [PixiHexGrid] Event timer started');
	}
	
	/**
	 * Остановить таймер обновления событий
	 */
	private stopEventTimer(): void {
		if (this.timerUpdateInterval !== undefined) {
			clearInterval(this.timerUpdateInterval);
			this.timerUpdateInterval = undefined;
			console.log('⏰ [PixiHexGrid] Event timer stopped');
		}
	}
	
	/**
	 * Очистить ресурсы
	 */
	destroy(): void {
		// Останавливаем таймер
		this.stopEventTimer();
		
		this.tilesContainer.destroy({ children: true });
		this.eventsContainer.destroy({ children: true });
		
		this.textures.clear();
		this.tileSprites.clear();
		
		console.log('🧹 [PixiHexGrid] Hex grid destroyed');
	}
	
	/**
	 * Получить цвет зоны
	 */
	private getZoneColor(zone: string): number {
		const colors: Record<string, number> = {
			NORTH: 0x5AA09E,
			EAST: 0x84CB41,
			SOUTH: 0xEB7B32,
			WEST: 0xF1C943,
		};
		return colors[zone] || 0xffffff;
	}
	
	/**
	 * Получить цвет фракции
	 */
	private getFactionColor(faction: any): number {
		// TODO: Реализовать HSL генератор как в getFactionIcon
		// Пока простой хэш
		const hash = faction.id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
		const hue = hash % 360;
		return this.hslToRgb(hue / 360, 0.6, 0.5);
	}
	
	/**
	 * Конвертировать HSL в RGB hex
	 */
	private hslToRgb(h: number, s: number, l: number): number {
		let r, g, b;
		
		if (s === 0) {
			r = g = b = l;
		} else {
			const hue2rgb = (p: number, q: number, t: number) => {
				if (t < 0) t += 1;
				if (t > 1) t -= 1;
				if (t < 1/6) return p + (q - p) * 6 * t;
				if (t < 1/2) return q;
				if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
				return p;
			};
			
			const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
			const p = 2 * l - q;
			r = hue2rgb(p, q, h + 1/3);
			g = hue2rgb(p, q, h);
			b = hue2rgb(p, q, h - 1/3);
		}
		
		return (Math.round(r * 255) << 16) + (Math.round(g * 255) << 8) + Math.round(b * 255);
	}
}

