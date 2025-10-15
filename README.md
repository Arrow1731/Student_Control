# Student Attendance Management System

Система управления посещаемостью студентов с поддержкой трех языков (Русский, Узбекский, Английский).

## Возможности

### Аутентификация
- Вход для учителей с email и паролем через Firebase Authentication
- Защищенные маршруты для авторизованных пользователей

### Управление группами
- Создание групп студентов
- Просмотр списка всех групп
- Отображение количества студентов в каждой группе

### Управление студентами
- Добавление студентов с полными данными:
  - Ф.И.О
  - Год рождения
  - Номер телефона
- Просмотр списка всех студентов в группе

### Система посещаемости
- Выбор даты для отметки посещаемости
- Четыре статуса для каждого студента:
  - Пришел (Present)
  - Не пришел (Absent)
  - Урок не был (No Lesson)
  - Ученик очищен (Excused)
- Цветовая индикация статусов
- Автоматическое сохранение в Firebase

### Система оплаты
- Добавление платежей для каждого студента
- Ручной ввод суммы оплаты
- Выбор месяца оплаты
- Калькулятор общей суммы по каждому студенту
- Калькулятор месячных итогов
- История всех платежей

### Многоязычность
- Поддержка трех языков:
  - Русский (ru)
  - Узбекский (uz)
  - Английский (en)
- Переключение языка через select dropdown
- Сохранение выбранного языка в localStorage

### Темы оформления
- Светлая тема
- Темная тема
- Переключатель темы на всех страницах
- Сохранение выбранной темы в localStorage

### Адаптивный дизайн
- Полностью адаптивный интерфейс
- Оптимизация для мобильных устройств, планшетов и десктопов
- Responsive grid layouts
- Мобильное меню и навигация

## Технологии

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui
- **Backend**: Firebase (Authentication, Firestore)
- **State Management**: React Context API
- **Date Handling**: date-fns
- **Icons**: Lucide React

## Структура базы данных Firebase

### Collections:

1. **groups**
   - id: string
   - name: string
   - teacherId: string
   - createdAt: timestamp

2. **students**
   - id: string
   - groupId: string
   - fullName: string
   - birthYear: number
   - phoneNumber: string
   - createdAt: timestamp

3. **attendance**
   - id: string
   - studentId: string
   - groupId: string
   - date: string (YYYY-MM-DD)
   - status: "present" | "absent" | "noLesson" | "excused"

4. **payments**
   - id: string
   - studentId: string
   - groupId: string
   - amount: number
   - date: string (ISO)
   - month: string (YYYY-MM)

## Установка и запуск

1. Клонируйте репозиторий
2. Установите зависимости: `npm install`
3. Настройте Firebase в `lib/firebase.ts`
4. Запустите проект: `npm run dev`
5. Откройте браузер: `http://localhost:3000`

## Использование

1. Войдите в систему с учетными данными учителя
2. Создайте группу на главной странице
3. Добавьте студентов в группу
4. Используйте вкладки для:
   - Просмотра списка студентов
   - Отметки посещаемости
   - Управления оплатой

## Безопасность

- Все данные защищены Firebase Authentication
- Учителя видят только свои группы
- Данные хранятся в защищенной базе данных Firestore
