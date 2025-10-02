# 📱 Мобильные жесты для карты

## 🎯 Поддерживаемые жесты

### **👆 Одиночное касание**
- **Тап**: Выбор гекса (открытие модального окна)
- **Перетаскивание**: Панорамирование карты

### **✌️ Двойное касание (Pinch-to-Zoom)**
- **Сведение пальцев**: Отдаление карты
- **Разведение пальцев**: Приближение карты
- **Центр зума**: Точка между пальцами

### **🔄 Комбинированные жесты**
- **2 пальца → 1 палец**: Плавный переход от зума к панорамированию
- **1 палец → 2 пальца**: Плавный переход от пана к зуму

## 🛠️ Технические особенности

### **Обработка событий:**
- `touchstart` - Начало касания
- `touchmove` - Движение пальцев  
- `touchend` - Окончание касания
- `touchcancel` - Отмена касания

### **Предотвращение конфликтов:**
- `touchAction: 'none'` - Отключение нативных жестов браузера
- `preventDefault()` - Блокировка скролла страницы
- `passive: false` - Разрешение preventDefault

### **Мобильные оптимизации:**
- Динамическая высота viewport (iOS Safari fix)
- Отключение выделения текста
- Убрана подсветка касаний
- Предотвращение зума на двойной тап

## 📐 Алгоритм Pinch-to-Zoom

```typescript
// 1. Вычисляем расстояние между пальцами
const distance = Math.sqrt(dx² + dy²);

// 2. Вычисляем центр между пальцами  
const center = { x: (touch1.x + touch2.x) / 2, y: (touch1.y + touch2.y) / 2 };

// 3. Вычисляем изменение масштаба
const scaleChange = currentDistance / initialDistance;
const newScale = initialScale * scaleChange;

// 4. Сохраняем мировую точку под центром пинча
const worldPoint = (center + initialView) / initialScale;
const newView = worldPoint * newScale - center;
```

## 🎮 Состояния касаний

### **Single Touch State:**
```typescript
panState = {
  isPanning: boolean,
  startPos: { x, y },
  startView: { x, y }
}
```

### **Multi Touch State:**
```typescript
touchState = {
  touches: [{ id, x, y }],
  initialDistance: number,
  initialScale: number,
  initialCenter: { x, y },
  initialView: { x, y, scale }
}
```

## 📱 Поддерживаемые устройства

- ✅ **iOS Safari** (iPhone/iPad)
- ✅ **Android Chrome** 
- ✅ **Samsung Internet**
- ✅ **Firefox Mobile**
- ✅ **Telegram WebApp** (все платформы)

## 🐛 Известные ограничения

- На старых Android (<7.0) может быть задержка в обработке multi-touch
- В некоторых браузерах максимум 2 одновременных касания
- iOS Safari может показывать адресную строку при быстром скролле

## 🔧 Тестирование

### **На эмуляторе:**
1. Chrome DevTools → Device Mode
2. Включить "Touch" режим
3. Тестировать жесты мышью

### **На реальном устройстве:**
1. Открыть `http://[IP]:5176` в мобильном браузере
2. Тестировать все жесты
3. Проверить плавность анимаций
