# Локализация / Localization

## 📋 Описание

Система локализации использует CSV файл для хранения переводов. Это позволяет легко редактировать тексты без необходимости пересборки проекта.

## 📁 Структура файлов

```
public/localization/
  └── texts.csv         # Основной файл с переводами

src/localization/
  ├── localizator.ts    # Класс для работы с переводами
  ├── context.tsx       # React Context для управления языком
  ├── hooks.ts          # Хуки для использования в компонентах
  ├── utils.ts          # Утилиты
  ├── types.ts          # TypeScript типы
  └── constants.ts      # Константы (языки, настройки)
```

## 📝 Формат CSV файла

```csv
locale,ru,en
section/subsection/key,Русский текст,English text
section/subsection/key_with_param,Текст с {param},Text with {param}
```

**Важно:**
- Первая строка всегда: `locale,ru,en`
- Первая колонка - ключи переводов
- Следующие колонки - языки (ru, en)
- Поддерживаются параметры: `{param}` или `{0}`, `{1}`

## ✏️ Редактирование переводов

### Вариант 1: Текстовый редактор
Откройте `public/localization/texts.csv` в любом редакторе и измените нужные строки.

### Вариант 2: Excel / Google Sheets
1. Откройте CSV файл в Excel/Sheets
2. Измените нужные ячейки
3. Сохраните как CSV (разделитель - запятая)

### После изменения
Просто обновите страницу в браузере (Ctrl+R или F5) - изменения применятся автоматически!

## 🔧 Как добавить новый перевод

1. Откройте `public/localization/texts.csv`
2. Добавьте новую строку:
   ```csv
   new_section/new_key,Новый текст,New text
   ```
3. Добавьте тип ключа в `src/localization/types.ts`:
   ```typescript
   export type TranslationKey =
     | 'existing_key'
     | 'new_section/new_key'  // <- добавьте эту строку
   ```
4. Используйте в коде:
   ```tsx
   const { t } = useTranslation();
   <div>{t('new_section/new_key')}</div>
   ```

## 💻 Использование в коде

### Базовое использование
```tsx
import { useTranslation } from '@/localization';

function MyComponent() {
  const { t } = useTranslation();
  
  return <h1>{t('player_header/title')}</h1>;
}
```

### С параметрами
```tsx
const { t } = useTranslation();

// Именованные параметры
t('player_header/referral/progress/current_rate', { rate: 15 })
// Результат: "Ваша текущая ставка: 15%."

// Позиционные параметры
t('some/key', 'value1', 'value2')
```

### Переключение языка
```tsx
import { useLanguage } from '@/localization';

function LanguageSwitcher() {
  const { language, setLanguage, availableLanguages } = useLanguage();
  
  return (
    <button onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}>
      Current: {language}
    </button>
  );
}
```

## 🔍 Отличия от предыдущей версии

### Было (texts.ts):
- ❌ CSV контент встроен в TypeScript файл
- ❌ Требовалась пересборка при изменении текстов
- ❌ Неудобно редактировать большие тексты

### Стало (texts.csv):
- ✅ Отдельный CSV файл
- ✅ Изменения применяются сразу (нужно только обновить страницу)
- ✅ Можно редактировать в Excel/Sheets
- ✅ Проще делать массовые изменения

## 🚀 Производительность

- **Время загрузки**: ~50-200ms (зависит от размера файла)
- **Кэширование**: Браузер кэширует CSV файл
- **Оптимизация**: Используйте `isLoading` для показа загрузки

```tsx
function App() {
  const { t, isLoading, error } = useTranslation();
  
  if (isLoading) return <div>Loading translations...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return <div>{t('player_header/title')}</div>;
}
```

## 📦 Развертывание

При сборке проекта убедитесь, что папка `public/localization/` включена в финальную сборку.

### Vite (по умолчанию)
Файлы из `public/` автоматически копируются в корень `dist/`.

### Проверка после сборки
```bash
npm run build
# Проверьте наличие файла:
# dist/localization/texts.csv
```

## 🐛 Troubleshooting

### Переводы не загружаются
1. Проверьте консоль браузера на ошибки
2. Убедитесь, что файл `public/localization/texts.csv` существует
3. Проверьте путь: `/localization/texts.csv`

### Переводы не обновляются
1. Очистите кэш браузера (Ctrl+Shift+R)
2. Проверьте, что CSV файл сохранен корректно
3. Убедитесь, что формат CSV правильный

### Ошибка при парсинге CSV
1. Проверьте, что первая строка: `locale,ru,en`
2. Убедитесь, что все строки имеют одинаковое количество колонок
3. Экранируйте кавычки внутри текста: `""` вместо `"`

## 📚 Пример CSV файла

```csv
locale,ru,en
app/welcome,Добро пожаловать,Welcome
app/greeting,"Привет, {name}!","Hello, {name}!"
app/multiline_text,"Текст
со строками","Text
with lines"
app/with_quotes,"Он сказал ""Привет""","He said ""Hello"""
```







