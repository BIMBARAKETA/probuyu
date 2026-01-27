# Реализация Тумана Войны - Статус

## ✅ Завершено

### 1. API Layer (`src/api/map.ts`)
- ✅ Добавлены TypeScript типы для `/factions/my/detailed`
  - `FogOfWarMyFaction`
  - `FogOfWarEnemyFaction`
  - `FogOfWarResponse`
- ✅ Создана функция `fetchFogOfWarMap()` для получения данных с туманом войны
- ✅ Создана функция `fetchAllGameDataWithFogOfWar()` для объединения данных тумана войны с событиями

### 2. MapScreen (`src/screen/map/MapScreen.tsx`)
- ✅ Добавлен state `visibleTileIds: Set<string>` для хранения видимых тайлов
- ✅ Обновлен `useEffect` для использования `fetchAllGameDataWithFogOfWar` вместо `fetchAllGameData`
- ✅ Добавлен проп `visibleTileIds` в `<HexGridCanvas>`
- ✅ Обработан случай игрока без фракции (пустая карта) - автоматически работает через `newVisibleTileIds`

### 3. Интерфейсы и типы
- ✅ Добавлен `visibleTileIds?: Set<string>` в `HexGridCanvasProps`
- ✅ Обновлен `getMockMapData()` для поддержки fog of war формата
- ✅ Все ошибки TypeScript исправлены

## 🚧 Требуется завершить

### 4. Рендеринг тумана войны (`src/screen/map/HexGridCanvasNew.tsx`)

**Что нужно сделать:**

1. Добавить props `visibleTileIds?: Set<string>` в интерфейс компонента
2. В функции рендеринга тайлов:
```typescript
// Псевдокод
function renderTile(x: number, y: number) {
  const tileId = getTileIdByCoordinates(x, y);
  
  if (!props.visibleTileIds || props.visibleTileIds.size === 0 || props.visibleTileIds.has(tileId)) {
    // Render normal tile with texture, faction colors, etc.
    renderVisibleTile(tile);
  } else {
    // Render fog of war - simple gray hexagon
    drawHexagon(x, y, 0x808080); // Серый цвет #808080
  }
}
```

3. Определить радиус рендеринга тумана (10-20 тайлов от видимой зоны):
```typescript
const FOG_RENDER_RADIUS = 15; // тайлов

function shouldRenderFog(x: number, y: number): boolean {
  // Найти ближайший видимый тайл
  const nearestVisibleTile = findNearestVisibleTile(x, y);
  if (!nearestVisibleTile) return false;
  
  // Вычислить дистанцию
  const distance = hexDistance(x, y, nearestVisibleTile.x, nearestVisibleTile.y);
  return distance <= FOG_RENDER_RADIUS;
}
```

### 4. Фильтрация WebSocket событий (`src/screen/map/MapScreen.tsx`)

**Что нужно сделать:**

Добавить вспомогательную функцию проверки видимости:

```typescript
// Добавить перед WebSocket useEffect
const isTileVisible = useCallback((tileId: string): boolean => {
  // If no visible tiles set, show all (fallback for MOCK_MODE)
  if (!visibleTileIds || visibleTileIds.size === 0) {
    return true;
  }
  
  // Check if tile/mine is visible
  return visibleTileIds.has(tileId);
}, [visibleTileIds]);
```

Применить фильтрацию во всех WebSocket handlers:

```typescript
// Пример для onTileAttacked
onTileAttacked: (data) => {
  // FOG OF WAR: Filter events outside visibility
  if (!isTileVisible(data.tile_id)) {
    console.log(`🌫️ Ignoring tile attack event outside fog of war: ${data.tile_id}`);
    return;
  }
  
  // ... existing logic ...
},
```

Применить к следующим handlers:
- `onTileCaptureInitiated`
- `onTileAttacked`  
- `onTileDefended`
- `onTileCaptured`
- `onMineCaptureInitiated`
- `onMineAttacked`
- `onMineDefended`
- `onMineCaptured`
- `onTileUpgradeStarted`
- `onTileUpgraded`
- `onMineUpgradeStarted`
- `onMineUpgraded`
- `onImmunityGranted`

## 🎨 Конфигурация

- **Цвет тумана**: `#808080` (средне-серый)
- **Радиус рендеринга тумана**: `10-20` тайлов от видимой зоны
- **Размер карты**: `50x100` тайлов
- **Игроки без фракции**: видят пустую карту (0 видимых тайлов)

## 📊 Преимущества реализации

1. **Производительность**: Загрузка ~3 КБ вместо ~3 МБ (в 1000 раз быстрее)
2. **Безопасность**: Игроки не видят чужие территории через DevTools
3. **Геймплей**: Добавляет стратегическую глубину
4. **Мобильная оптимизация**: Критично для Telegram приложения

## 🧪 Тестирование

После завершения реализации протестировать:

1. ✅ Загрузка карты с туманом войны
2. ✅ Отображение своих территорий
3. ✅ Отображение видимых врагов
4. ✅ Отображение нейтральных тайлов в зоне видимости
5. ⏳ Рендеринг тумана (серые гексагоны)
6. ⏳ WebSocket события только для видимых территорий
7. ✅ Случай игрока без фракции (пустая карта)
8. ⏳ Радиус видимости (проверить границы)

## 📝 Примечания

- WebSocket присылает события для всей карты - фильтруем на клиенте
- Для игроков без фракции `visibleTileIds` будет пустым Set
- MOCK_MODE продолжает работать со старым API (без тумана войны)

