<p align="center">
  <img src="https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/SASS-CC6699?style=for-the-badge&logo=sass&logoColor=white" alt="SASS" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

<h1 align="center">🎵 Soma Client</h1>

<p align="center">
  <strong>Перенос музыки без границ</strong><br>
  Современное веб-приложение для трансфера плейлистов между музыкальными сервисами и визуализации статистики прослушивания
</p>

---

## ✨ Возможности

| Функция | Описание |
|---------|----------|
| 🔄 **Перенос плейлистов** | Мгновенный трансфер из Yandex Music в Spotify с умным поиском треков |
| 📊 **Музыкальная статистика** | Топ артистов, треков и жанров за разные периоды |
| 📜 **История переносов** | Полный лог всех операций с прогрессом |
| 🤖 **AI-ассистент** | Интеллектуальная помощь по навигации и вопросам |
| 👤 **Управление профилем** | Подключение сервисов, настройки аккаунта |
| ⭐ **Premium подписка** | Безлимитные переносы и расширенная аналитика |

---

## 🖼️ Скриншоты

### 🏠 Главная страница (Landing)

<p align="center">
  <img src="docs/screenshots/landing-hero.png" alt="Landing Page" width="800"/>
</p>

<p align="center">
  <em>Приветственный экран с описанием возможностей</em>
</p>

<p align="center">
  <img src="docs/screenshots/landing-features.png" alt="Features Section" width="800"/>
</p>

<p align="center">
  <em>Секция "Всё, что вам нужно" — Smart Transfer, Deep Analytics, AI Assistant</em>
</p>

---

### 🏡 Домашняя страница (Dashboard)

<p align="center">
  <img src="docs/screenshots/home-dashboard.png" alt="Home Dashboard" width="800"/>
</p>

<p align="center">
  <em>Персональное приветствие и быстрый доступ к функциям</em>
</p>

---

### 📊 Статистика прослушивания

<p align="center">
  <img src="docs/screenshots/statistics-overview.png" alt="Statistics Overview" width="800"/>
</p>

<p align="center">
  <em>Обзор: топ артистов, треков и жанров</em>
</p>

<p align="center">
  <img src="docs/screenshots/statistics-tracks.png" alt="Top Tracks" width="800"/>
</p>

<p align="center">
  <em>Детальный список топ-треков с обложками</em>
</p>

<p align="center">
  <img src="docs/screenshots/statistics-history.png" alt="Transfer History" width="800"/>
</p>

<p align="center">
  <em>История переносов со статусами и ссылками</em>
</p>

---

### 🔄 Перенос плейлистов

<p align="center">
  <img src="docs/screenshots/add-playlist.png" alt="Add Playlist" width="800"/>
</p>

<p align="center">
  <em>Форма создания нового плейлиста из Yandex Music</em>
</p>

<p align="center">
  <img src="docs/screenshots/transfer-complete.png" alt="Transfer Complete" width="400"/>
</p>

<p align="center">
  <em>Прогресс переноса и успешное завершение</em>
</p>

---

### 👤 Профиль пользователя

<p align="center">
  <img src="docs/screenshots/profile.png" alt="Profile Page" width="800"/>
</p>

<p align="center">
  <em>Управление аккаунтом, подключёнными сервисами и настройками</em>
</p>

---

### 🤖 AI-ассистент

<p align="center">
  <img src="docs/screenshots/ai-chat.png" alt="AI Assistant" width="400"/>
</p>

<p align="center">
  <em>Интеллектуальный помощник для навигации и ответов на вопросы</em>
</p>

---

### ⭐ Premium подписка

<p align="center">
  <img src="docs/screenshots/premium.png" alt="Premium Upgrade" width="600"/>
</p>

<p align="center">
  <em>Сравнение тарифов Free и Premium</em>
</p>

---

### 📱 Мобильная версия

<p align="center">
  <img src="docs/screenshots/mobile-menu.png" alt="Mobile Menu" width="300"/>
  <img src="docs/screenshots/mobile-home.png" alt="Mobile Home" width="300"/>
  <img src="docs/screenshots/mobile-profile.png" alt="Mobile Profile" width="300"/>
</p>

<p align="center">
  <em>Адаптивный интерфейс для мобильных устройств</em>
</p>

---

### 🔐 Авторизация

<p align="center">
  <img src="docs/screenshots/login.png" alt="Login" width="400"/>
  <img src="docs/screenshots/register.png" alt="Register" width="400"/>
</p>

<p align="center">
  <em>Формы входа и регистрации с поддержкой Spotify OAuth</em>
</p>

---

## 🚀 Быстрый старт

### Требования

- Node.js 18+
- npm или yarn
- Запущенный [soma_server](../soma_server) (backend)

### Установка

```bash
# Клонируйте репозиторий
git clone https://github.com/your-username/soma.git
cd soma/soma_client

# Установите зависимости
npm install

# Запустите dev-сервер
npm run dev
```

Приложение будет доступно на `http://localhost:5173`

---

## 📁 Структура проекта

```
soma_client/
├── docs/
│   └── screenshots/        # Скриншоты для документации
├── frontend/
│   ├── src/
│   │   ├── components/     # React компоненты
│   │   ├── pages/          # Страницы приложения
│   │   ├── styles/         # SASS стили
│   │   ├── services/       # API сервисы
│   │   └── utils/          # Утилиты
│   ├── public/             # Статические файлы
│   └── vite.config.js      # Конфигурация Vite
└── README.md
```

---

## ⚙️ Конфигурация

| Файл | Описание |
|------|----------|
| `vite.config.js` | Настройка proxy: `/api` → `/soma/api` |
| `.env` | Переменные окружения (опционально) |

---

## 🧪 Тестирование

```bash
# Запуск тестов
npm test

# Запуск с покрытием
npm run test:coverage
```

---

## 🛠️ Технологии

| Технология | Назначение |
|------------|------------|
| **React 18** | UI библиотека |
| **Vite** | Сборка и dev-сервер |
| **React Router** | Маршрутизация |
| **SASS** | Препроцессор стилей |
| **Vitest** | Тестирование |
| **Axios** | HTTP-клиент |

---

## 📱 Адаптивность

Приложение полностью адаптивно:
- 🖥️ Desktop (1200px+)
- 💻 Tablet (768px - 1199px)
- 📱 Mobile (до 768px)

На мобильных устройствах:
- Hamburger-меню с навигацией
- Оптимизированные карточки
- Touch-friendly интерфейс

---

## 🔗 Связанные проекты

- [soma_server](../soma_server) — Backend на Spring Boot
- [API Documentation](http://localhost:8081/api-docs) — Swagger UI

---

## 📄 Лицензия

MIT License © 2025 Soma Team

---

<p align="center">
  <sub>Сделано с ❤️ для любителей музыки</sub>
</p>
