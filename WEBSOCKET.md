# WebSocket Integration Documentation

## Overview
Приложение использует WebSocket для real-time обновлений игрового состояния. Подключение устанавливается автоматически при загрузке карты и поддерживает автоматическое переподключение.

## WebSocket URL
```
wss://api.1xpixelbattle.ru/api/game/ws?token={authToken}
```

## Реализованные события

### 🔥 1. TILE_CAPTURE_INITIATED
**Описание**: Начало атаки на тайл/шахту  
**Получатели**: Обе стороны (атакующая и защищающаяся фракция)  
**Когда**: При первой атаке на тайл/шахту

**Структура сообщения**:
```json
{
  "type": "TILE_CAPTURE_INITIATED",
  "user_id": null,
  "faction_id": "faction-uuid",
  "data": {
    "tile_id": "tile-uuid",
    "attacking_faction_id": "attacking-faction-uuid",
    "defending_faction_id": "defending-faction-uuid",
    "x": 0,
    "y": 0
  }
}
```

**Обработка**:
- Создается новое событие BATTLE в списке событий
- Событие отображается на карте с красной обводкой
- Для атакующей фракции: красный HP бар + таймер
- Для защищающейся фракции: зеленый HP бар + текст HP
- События сохраняются в `localStorage`

### ⚡ 2. TILE_ATTACKED
**Описание**: Тайл/шахта получил урон  
**Получатели**: Только защищающаяся фракция  
**Когда**: При каждой атаке на тайл/шахту

**Структура сообщения**:
```json
{
  "type": "TILE_ATTACKED",
  "user_id": null,
  "faction_id": "defending-faction-uuid",
  "data": {
    "tile_id": "tile-uuid",
    "attacking_faction_id": "attacking-faction-uuid",
    "defending_faction_id": "defending-faction-uuid",
    "damage": 25,
    "current_hp": 1500,
    "x": 0,
    "y": 0
  }
}
```

**Обработка**:
- Обновляется `current_hp` тайла/шахты
- Обновляется HP бар на карте
- Обновляется HP в открытых модальных окнах
- Изменения сохраняются в `localStorage`

### 🛡️ 3. TILE_DEFENDED
**Описание**: Тайл/шахта был защищен (восстановление HP)  
**Получатели**: Только защищающаяся фракция  
**Когда**: При использовании защиты

**Структура сообщения**:
```json
{
  "type": "TILE_DEFENDED",
  "user_id": null,
  "faction_id": "defending-faction-uuid",
  "data": {
    "tile_id": "tile-uuid",
    "attacking_faction_id": "attacking-faction-uuid",
    "defending_faction_id": "defending-faction-uuid",
    "heal_amount": 15,
    "current_hp": 1515,
    "x": 0,
    "y": 0
  }
}
```

**Обработка**:
- Увеличивается `current_hp` тайла/шахты
- Обновляется HP бар на карте (зеленый)
- Обновляется HP в открытых модальных окнах
- Изменения сохраняются в `localStorage`

### 🏆 4. TILE_CAPTURED
**Описание**: Тайл/шахта успешно захвачен  
**Получатели**: Победившая фракция  
**Когда**: Когда HP достигло 0

**Структура сообщения**:
```json
{
  "type": "TILE_CAPTURED",
  "user_id": null,
  "faction_id": "winning-faction-uuid",
  "data": {
    "tile_id": "tile-uuid",
    "x": 0,
    "y": 0
  }
}
```

**Обработка**:
- Удаляется событие битвы
- Обновляется `faction_id` на вашу фракцию
- Восстанавливается HP до максимума (1000)
- Убирается красная обводка
- Отрисовывается иконка вашей фракции
- Закрывается модальное окно если открыто
- Изменения сохраняются в `localStorage`

### 💔 5. TILE_LOST
**Описание**: Тайл/шахта потерян  
**Получатели**: Проигравшая фракция  
**Когда**: Когда противник захватил ваш тайл/шахту

**Структура сообщения**:
```json
{
  "type": "TILE_LOST",
  "user_id": null,
  "faction_id": "losing-faction-uuid",
  "data": {
    "tile_id": "tile-uuid",
    "x": 0,
    "y": 0,
    "new_owner_faction_id": "winning-faction-uuid"
  }
}
```

**Обработка**:
- Удаляется событие битвы
- Обновляется `faction_id` на новую фракцию
- Восстанавливается HP до максимума (1000)
- Убирается красная обводка
- Отрисовывается иконка новой фракции
- Закрывается модальное окно если открыто
- Изменения сохраняются в `localStorage`

## Поддержка шахт (Mines)

WebSocket поддерживает как обычные тайлы, так и шахты. Система автоматически определяет тип по `tile_id`:
- Если `tile_id` начинается с `mine-` → это шахта
- Иначе → это обычный тайл

Обработка идентична для обоих типов.

## Архитектура

### Файлы
- **`src/api/websocket.ts`** - WebSocket сервис (singleton)
- **`src/screen/map/MapScreen.tsx`** - Интеграция и обработчики событий

### Ключевые особенности

1. **Singleton паттерн**: Одно WebSocket подключение на всё приложение
2. **Автоматическое переподключение**: До 5 попыток с экспоненциальной задержкой
3. **localStorage синхронизация**: Все изменения сохраняются локально
4. **Type-safe**: Полная типизация TypeScript для всех событий
5. **Clean up**: Автоматическое отключение при unmount компонента

### Использование

```typescript
import { getWebSocket } from '../../api/websocket';

// Получить singleton instance
const ws = getWebSocket();

// Установить обработчики
ws.setHandlers({
  onTileCaptureInitiated: (data) => { /* ... */ },
  onTileAttacked: (data) => { /* ... */ },
  onTileDefended: (data) => { /* ... */ },
  onTileCaptured: (data) => { /* ... */ },
  onTileLost: (data) => { /* ... */ },
  onConnected: () => console.log('Connected'),
  onDisconnected: () => console.log('Disconnected'),
});

// Подключиться
ws.connect();

// Отключиться
ws.disconnect();
```

## Отладка

### Проверка подключения
Откройте консоль браузера:
```
✅ WebSocket connected successfully
✅ WebSocket connected in MapScreen
```

### Логи событий
Все WebSocket сообщения логируются с эмодзи:
```
🔥 TILE_CAPTURE_INITIATED received: { tile_id: "...", ... }
⚡ TILE_ATTACKED received: { current_hp: 1500, ... }
🛡️ TILE_DEFENDED received: { heal_amount: 15, ... }
🏆 TILE_CAPTURED received: { tile_id: "..." }
💔 TILE_LOST received: { new_owner_faction_id: "..." }
```

### Chrome DevTools
Network → WS → выберите подключение → Messages

## Состояния подключения

- **CONNECTING (0)**: Подключение устанавливается
- **OPEN (1)**: Подключение активно ✅
- **CLOSING (2)**: Подключение закрывается
- **CLOSED (3)**: Подключение закрыто

## Обработка ошибок

1. **Нет токена**: Подключение не устанавливается, логируется ошибка
2. **Ошибка подключения**: Автоматическое переподключение (макс 5 попыток)
3. **Неизвестное событие**: Логируется предупреждение, но не ломает работу
4. **Некорректный JSON**: Логируется ошибка парсинга

## localStorage Keys

- **`pxl_events_data`**: События (battles, upgrades)
- **`pxl_map_data`**: Карта (tiles, mines)
- **`authToken`**: Токен авторизации для WebSocket

## Будущие улучшения

- [ ] Heartbeat/ping-pong для keep-alive
- [ ] Метрики задержки (latency tracking)
- [ ] Буферизация сообщений при разрыве соединения
- [ ] Анимации для урона/лечения
- [ ] Звуковые уведомления
- [ ] Toast notifications для важных событий

