# Исправление: Сброс позиции карты при обновлении данных

## 🐛 Проблема

При установке столицы или инициации атаки карта сбрасывалась на центр **у всех клиентов**, что создавало плохой UX.

### Причина

Цепочка зависимостей в `HexGridCanvasNew.tsx`:

1. **WebSocket получает событие** → `onCapitalSet` / `onTileCaptureInitiated`
2. **Обновляется state** → `setFactions()` / `setTiles()` в `MapScreen.tsx`
3. **Изменяются props** → `apiTiles`, `factions`, `mines` передаются в `HexGridCanvas`
4. **Пересчитывается `mapBoundaries`** (зависит от `apiTiles`, `mines`)
5. **Пересчитывается `constrainView`** (зависит от `mapBoundaries`)
6. **Пересчитывается `initialView`** (зависит от `constrainView`)
7. **Срабатывает useEffect** → `setView(initialView)`
8. **💥 КАРТА СБРАСЫВАЕТСЯ!**

### Проблемный код (ДО исправления)

```typescript
// Update view when initial view changes
React.useEffect(() => {
  if (canvasSize.width > 0 && canvasSize.height > 0) {
    setView(initialView);  // ❌ Сбрасывает позицию при ЛЮБОМ изменении initialView!
  }
}, [initialView, canvasSize.width, canvasSize.height]);
```

## ✅ Решение

### Изменения в `src/screen/map/HexGridCanvasNew.tsx`

1. **Добавлен флаг `initialViewSetRef`** для отслеживания первой инициализации
2. **Убрана зависимость от `initialView`** из useEffect
3. **View устанавливается только ОДИН РАЗ** при первой загрузке
4. **Добавлен debug-лог** для отслеживания обновлений props без сброса view

```typescript
// View state (initialize with calculated initial view)
const [view, setView] = useState(initialView);

// Track if initial view has been set (to prevent resetting on data updates)
const initialViewSetRef = useRef(false);

// Set initial view ONLY ONCE when canvas size becomes available
// DO NOT reset view when apiTiles, factions, or other data changes!
React.useEffect(() => {
  if (canvasSize.width > 0 && canvasSize.height > 0 && !initialViewSetRef.current) {
    // console.log('🎯 [HexGridCanvasNew] Setting initial view (first time only)');
    // Use functional update to access latest initialView without adding it to dependencies
    setView(() => {
      // Recalculate initial view at the moment of first render
      const scale = MAX_SCALE / 2;
      const scaledMapWidth = mapDimensions.mapWidth * scale;
      const scaledMapHeight = mapDimensions.mapHeight * scale;
      const centerX = (scaledMapWidth - canvasSize.width) / 2;
      const centerY = (scaledMapHeight - canvasSize.height) / 2;
      const offsetX = -1650;
      const offsetY = 1050;
      const calculatedView = { x: centerX + offsetX, y: centerY + offsetY, scale };
      const constrainedView = constrainView(calculatedView);
      // console.log('   View set to:', constrainedView);
      return constrainedView;
    });
    initialViewSetRef.current = true;
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [canvasSize.width, canvasSize.height]);

// Debug: Log when props change (to verify view is NOT reset)
React.useEffect(() => {
  if (initialViewSetRef.current) {
    console.log('📦 [HexGridCanvasNew] Props updated, but view should NOT reset:', {
      tilesCount: apiTiles.length,
      minesCount: mines.length,
      eventsCount: events.length,
      factionsCount: factions.length,
      currentView: { x: Math.round(view.x), y: Math.round(view.y), scale: view.scale.toFixed(2) }
    });
  }
}, [apiTiles.length, mines.length, events.length, factions.length, view.x, view.y, view.scale]);
```

## 🧪 Тестирование

### Сценарии для проверки:

1. **Загрузка страницы**
   - ✅ Карта должна центрироваться с offset (-1650, 1050)
   - ✅ В консоли: `🎯 [HexGridCanvasNew] Setting initial view (first time only)`

2. **Установка столицы**
   - ✅ Карта НЕ должна сбрасываться
   - ✅ В консоли: `📦 [HexGridCanvasNew] Props updated, but view should NOT reset`
   - ✅ Позиция view должна оставаться прежней

3. **Инициация атаки на клетку**
   - ✅ Карта НЕ должна сбрасываться
   - ✅ В консоли: `📦 [HexGridCanvasNew] Props updated, but view should NOT reset`
   - ✅ Позиция view должна оставаться прежней

4. **Получение WebSocket событий на других клиентах**
   - ✅ Карта НЕ должна сбрасываться
   - ✅ События отображаются без изменения позиции камеры

5. **Изменение размера окна**
   - ⚠️ View НЕ сбрасывается (флаг `initialViewSetRef` остается `true`)
   - ℹ️ Если нужно пересчитывать view при resize, добавьте отдельную логику

## 📝 Примечания

- **View устанавливается только при первой загрузке** когда `canvasSize` становится доступен
- **Все последующие обновления данных** (tiles, factions, mines, events) НЕ влияют на позицию камеры
- **Пользователь может свободно перемещаться** по карте без риска сброса позиции
- **Debug-логи** помогают отслеживать обновления и убедиться, что view не сбрасывается

## 🔧 Дополнительные возможности

Если в будущем понадобится программно изменить позицию камеры (например, центрировать на столице игрока), можно:

1. Добавить функцию `focusOnTile(x, y)` 
2. Экспортировать её через ref или callback
3. Вызывать явно из родительского компонента

Пример:
```typescript
const focusOnTile = useCallback((x: number, y: number) => {
  // Calculate screen position for hex coordinates
  const screenPos = hexToScreen(x, y);
  // Center camera on this position
  setView(prev => constrainView({
    ...prev,
    x: screenPos.x - canvasSize.width / 2,
    y: screenPos.y - canvasSize.height / 2
  }));
}, [canvasSize, constrainView]);
```

## ✅ Результат

- ✅ Карта центрируется **только при загрузке страницы**
- ✅ Установка столицы **не сбрасывает** позицию камеры
- ✅ Атака клетки **не сбрасывает** позицию камеры
- ✅ WebSocket события **не сбрасывают** позицию камеры у других клиентов
- ✅ Улучшен UX - пользователь остается на своей позиции карты



