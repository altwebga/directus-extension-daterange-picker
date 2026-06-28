# directus-extension-daterange-picker

Date range picker interface for Directus 12+ — select start/end by clicking over a calendar.

Built on [reka-ui](https://reka-ui.com/) `DateRangePickerRoot` — the same library Directus 12 uses internally for its own date picker.

## Features

- 📅 Two months side by side
- 🖱️ Click start date, click end date — range highlights as you hover
- ⌨️ Keyboard navigation по сегментам (дд / мм / гггг)
- 🌍 Локаль ru-RU, неделя с понедельника
- 🎨 Использует CSS-переменные Directus — автоматически подхватывает светлую/тёмную тему
- 💾 Хранит значение как JSON: `{ "start": "2024-06-01", "end": "2024-06-15" }`

## Совместимость

| Directus    | Статус                             |
| ----------- | ---------------------------------- |
| 12.x        | ✅ Поддерживается                  |
| 11.x        | ⚠️ Не тестировалось                |
| 10.x и ниже | ❌ Не поддерживается (нет reka-ui) |

## Установка

Скопируй папку с расширением в `extensions/.registry/`:

```
extensions/
└── .registry/
    └── daterange-picker/
        ├── dist/
        │   └── index.js
        └── package.json
```

## Настройка поля

- Тип поля: **JSON**
- Интерфейс: **Date Range Picker** (группа "Selection")

Сохраняемое значение:

```json
{ "start": "2024-06-01", "end": "2024-06-15" }
```

## Разработка

```bash
npm install
npm run dev   # пересборка при изменениях
npm run build # продакшн
```

## Фильтрация через API

```ts
const items = await directus.items("bookings").readByQuery({
  filter: {
    "period->start": { _lte: "2024-06-30" },
    "period->end": { _gte: "2024-06-01" },
  },
});
```
