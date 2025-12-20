# 🐛 Почему UI атаки может не работать

## Проблемы и их решения

### ❌ Проблема 1: MOCK_MODE отключает WebSocket

**Симптом:** WebSocket события вообще не приходят

**Код:**
```typescript:572:577
if (MOCK_MODE) {
    console.log('🎮 MOCK_MODE: Skipping WebSocket connection');
    return;
}
```

**Решение:**
- Проверьте `src/config.ts` - убедитесь что `MOCK_MODE = false`
- В моковом режиме WebSocket полностью отключен

**Как проверить:**
```javascript
// В консоли браузера
console.log('MOCK_MODE:', MOCK_MODE);
```

---

### ❌ Проблема 2: Tile не найден по ID (ИСПРАВЛЕНО) ✅

**Симптом:** События приходят, но UI не рендерится

**Код (ДО исправления):**
```typescript
tile = tileMap.get(event.tile_id);
if (!tile) return; // ❌ СОБЫТИЕ МОЛЧА ПРОПУСКАЕТСЯ
```

**Причина:**
- `tile_id` из WebSocket может не совпадать с ID тайла в state
- Для шахт используется префикс `mine-123`, но в tileMap такого ID нет

**Решение (применено):**
```typescript
// Проверяем, является ли это событием на шахте
const isMineEvent = event.tile_id && event.tile_id.startsWith('mine-');

if (isMineEvent) {
    // Извлекаем mine_id и ищем шахту
    const mineId = event.tile_id.replace('mine-', '');
    const mine = mineMap.get(mineId);
    if (mine) {
        tile = { id: event.tile_id, x: event.x, y: event.y, ... };
    } else {
        // Создаем псевдо-тайл из координат события
        tile = { id: event.tile_id, x: event.x, y: event.y, ... };
    }
} else {
    // Для обычных тайлов ищем по ID
    tile = tileMap.get(event.tile_id);
    
    // FALLBACK: Ищем по координатам
    if (!tile && event.x !== undefined && event.y !== undefined) {
        tile = tiles.find(t => t.x === event.x && t.y === event.y);
    }
}

if (!tile) {
    console.error(`❌ [PixiHexGrid] Tile not found for event:`, event);
    return;
}
```

**Как проверить в консоли:**
```
❌ [PixiHexGrid] Tile not found for event: {...}
⚠️ [PixiHexGrid] Tile not found by ID "xxx", found by coords (x, y)
⚠️ [PixiHexGrid] Mine not found for ID "123", creating tile from event coords
```

---

### ❌ Проблема 3: clientFactionId не установлен

**Симптом:** UI атаки отображается с неправильным цветом (всегда красный)

**Код:**
```typescript:607:618
// Определяем тип взаимодействия
let battleType: 'our_attack' | 'enemy_attack_our_tile' | 'other_battle' | null = null;

if (clientFactionId && factions) {
    if (event.initiator_faction_id === clientFactionId) {
        battleType = 'our_attack'; // 🔴 Красный HP бар
    } else if (tile.faction_id === clientFactionId) {
        battleType = 'enemy_attack_our_tile'; // 🟢 Зеленый HP бар
    } else {
        battleType = 'other_battle'; // 🔴 Красный HP бар
    }
}
```

**Как проверить:**
```javascript
// В консоли браузера
console.log('clientFactionId:', clientFactionId);
console.log('localStorage fraction_id:', localStorage.getItem('fraction_id'));
```

**Решение:**
- Убедитесь что пользователь создал фракцию
- Проверьте что `localStorage.getItem('fraction_id')` не пустой

---

### ❌ Проблема 4: События не обновляются после изменения state

**Симптом:** После первого события новые события не появляются

**Причина:** Это может быть из-за проблемы с зависимостями useEffect

**Код (правильный):**
```typescript:361:393
useEffect(() => {
    if (rendererStatus !== 'ready') return;
    const renderer = rendererManagerRef.current?.getRenderer();
    if (!renderer) return;
    
    const renderData: RenderData = {
        events: events, // ✅ Events передаются
        // ...
    };
    
    renderer.render(renderData);
}, [rendererStatus, apiTiles, mines, events, factions, clientFactionId, tileDamage, ...]);
//                                  ^^^^^^ ✅ events в зависимостях
```

**Проверка:** `events` должен быть в зависимостях useEffect

---

### ❌ Проблема 5: View сбрасывается при получении события (ИСПРАВЛЕНО) ✅

**Симптом:** При получении события карта "прыгает" на центр

**Причина:** Была проблема в `HexGridCanvasNew.tsx` - view сбрасывался при изменении `initialView`

**Решение:** См. `MAP_VIEW_FIX.md` - добавлен флаг `initialViewSetRef`

---

### ❌ Проблема 6: Viewport Culling скрывает события

**Симптом:** UI атаки работает, но пользователь его не видит

**Причина:** События рендерятся БЕЗ culling, но если пользователь смотрит на другую часть карты, он просто не видит атакованный тайл

**Решение:** Это не баг - это нормально! Пользователь должен переместиться к месту атаки.

**Улучшение (опционально):**
- Добавьте уведомления "Your tile is under attack!"
- Добавьте кнопку "Jump to battle" для автоматического перемещения камеры

---

## 🔍 Диагностический чеклист

При отладке проверяйте консоль браузера в следующем порядке:

### 1. WebSocket подключен?
```
✅ 🟢 [WebSocket] Connection opened successfully
❌ 🎮 MOCK_MODE: Skipping WebSocket connection
```

### 2. Событие получено через WebSocket?
```
✅ ⚔️ [WebSocket] TILE_CAPTURE_INITIATED
   - Tile ID: xxx
   - Position: (x, y)
   - Attacker: faction-123
   - 🎬 Action: Calling handler onTileCaptureInitiated
   - ✅ Handler executed
```

### 3. Событие обработано в MapScreen?
```
✅ 🎮 [MapScreen] Handling TILE_CAPTURE_INITIATED
   - Full HP: 1000
   - Current HP: 950
   - Adding event: BATTLE at (25, 30), goal: 1000, progress: 50
```

### 4. Events state обновлен?
```
✅ 📦 [HexGridCanvasNew] Props updated, but view should NOT reset:
   tilesCount: 150
   minesCount: 20
   eventsCount: 1  // ← Должно быть > 0!
```

### 5. Событие передано в рендерер?
```javascript
// В консоли выполните:
events.length  // Должно быть > 0
events[0]      // Должно показать объект события
```

### 6. Tile найден в PixiHexGrid?
```
✅ ✅ [PixiHexGrid] Rendered 1 events
❌ ❌ [PixiHexGrid] Tile not found for event: {...}
⚠️ ⚠️ [PixiHexGrid] Tile not found by ID "xxx", found by coords (x, y)
```

### 7. UI отрисован на canvas?
- Откройте DevTools → Elements
- Найдите `<canvas>` элемент
- Используйте zoom и переместитесь к атакованному тайлу
- Должна быть **красная граница** и **HP бар**

---

## 📊 Таблица: Кто видит UI атаки

| Условие | Красная граница | HP бар цвет |
|---------|----------------|-------------|
| WebSocket не подключен (MOCK_MODE) | ❌ Не видит | ❌ Не видит |
| Tile не найден | ❌ Не видит | ❌ Не видит |
| `clientFactionId = null` | ✅ Видит | 🔴 Красный (по умолчанию) |
| Атакующий (`initiator_faction_id === clientFactionId`) | ✅ Видит | 🔴 Красный |
| Защищающийся (`tile.faction_id === clientFactionId`) | ✅ Видит | 🟢 Зеленый |
| Наблюдатель (другая фракция) | ✅ Видит | 🔴 Красный |
| Tile вне viewport | ✅ Рендерится, но не видно | ✅ Рендерится, но не видно |

---

## 🛠️ Примененные исправления

### 1. Добавлен fallback для поиска tile по координатам
**Файл:** `src/screen/map/webGL/PixiHexGrid.ts`

**Было:**
```typescript
tile = tileMap.get(event.tile_id);
if (!tile) return; // Молча пропускаем
```

**Стало:**
```typescript
tile = tileMap.get(event.tile_id);
if (!tile && event.x !== undefined && event.y !== undefined) {
    tile = tiles.find(t => t.x === event.x && t.y === event.y);
    if (tile) {
        console.warn(`⚠️ Tile found by coords`);
    }
}
if (!tile) {
    console.error(`❌ Tile not found for event:`, event);
    return;
}
```

### 2. Добавлена обработка событий на шахтах (tile_id = "mine-123")
**Файл:** `src/screen/map/webGL/PixiHexGrid.ts`

**Было:**
```typescript
if (event.type === 'MINE_UPGRADE') {
    // Только для UPGRADE
}
```

**Стало:**
```typescript
const isMineEvent = event.tile_id && event.tile_id.startsWith('mine-');
if (isMineEvent) {
    // Для ВСЕХ событий на шахтах (BATTLE, UPGRADE)
    const mineId = event.tile_id.replace('mine-', '');
    const mine = mineMap.get(mineId);
    tile = { id: event.tile_id, x: event.x, y: event.y, ... };
}
```

### 3. Исправлен сброс view при получении событий (см. MAP_VIEW_FIX.md)

---

## 💡 Рекомендации для будущего

### 1. Добавьте push-уведомления
```typescript
if (battleType === 'enemy_attack_our_tile') {
    showNotification('⚔️ Your tile is under attack!', { 
        action: 'Jump to battle',
        onClick: () => focusOnTile(tile.x, tile.y)
    });
}
```

### 2. Добавьте звуковые эффекты
```typescript
if (battleType === 'our_attack') {
    playSound('attack.mp3');
} else if (battleType === 'enemy_attack_our_tile') {
    playSound('alarm.mp3');
}
```

### 3. Добавьте миникарту с маркерами атак
```typescript
<MiniMap>
    {events.filter(e => e.type === 'BATTLE').map(event => (
        <BattleMarker key={event.tile_id} x={event.x} y={event.y} />
    ))}
</MiniMap>
```

### 4. Добавьте список активных битв
```typescript
<BattlesList>
    {events.filter(e => e.type === 'BATTLE').map(event => (
        <BattleItem 
            key={event.tile_id}
            position={`(${event.x}, ${event.y})`}
            timeLeft={formatTime(event.time_remaining)}
            onClick={() => focusOnTile(event.x, event.y)}
        />
    ))}
</BattlesList>
```

---

## ✅ Итог

После применения исправлений:
- ✅ События на тайлах отображаются даже если tile_id не совпадает
- ✅ События на шахтах (mine-123) правильно обрабатываются
- ✅ Добавлены полезные логи для отладки
- ✅ View больше не сбрасывается при получении событий
- ✅ Все клиенты видят UI атаки (с правильными цветами)

**Тестирование:**
1. Откройте два браузера
2. В первом - атакуйте тайл
3. Во втором - должна появиться красная граница и HP бар
4. Проверьте консоль - не должно быть ошибок "Tile not found"



