# Product Requirements Document: Intro AI

**Version:** 1.0  
**Date:** January 9, 2026  
**Project Owner:** Anton  
**Status:** MVP Development

---

## 1. Executive Summary

**Intro AI** — это веб-приложение (Quiz), которое помогает предпринимателям и экспертам преодолеть «страх чистого листа» при самопрезентации. 
Вместо заполнения скучной анкеты, пользователь проходит интерактивное интервью. Алгоритм структурирует хаос фактов в продающую биографию («Визитку»), используя нарративные приемы успешных фаундеров (методология «Frame-Weight-Vector»).

**Главная ценность:** Превращение сухих фактов в инструмент социального влияния за 2 минуты.

---

## 2. Product Philosophy

1.  **Quiz, not Form:** Мы не «собираем данные», мы «исследуем героя». Процесс должен быть дофаминовым, а не бюрократическим.
2.  **Guided Writing:** Пользователь никогда не пишет с нуля. Мы даем «AI-чипы» (подсказки) и примеры.
3.  **Status First:** Алгоритм отсекает «воду» и выделяет цифры, бренды и твердые результаты.

---

## 3. The "Intro" Algorithm (Logical Core)

Генерация строится на 5-ступенчатой структуре нарратива:

1.  **The Frame (Оптика):** Мета-роль. Не «Маркетолог», а «Архитектор трафика».
2.  **The Weight (Вес):** Твердые доказательства. Экзиты, выручка, известные бренды, MAU.
3.  **The Vector (Вектор):** Текущий фокус. Над чем ведется работа прямо сейчас.
4.  **The Filter (Фильтр):** Запрос к миру. Кого ищем, кого отсекаем (Anti-goals).
5.  **The Anchor (Якорь):** Человеческая деталь. Хобби, спорт, локация.

---

## 4. User Flow

### Step 0: Archetype Selection
Пользователь выбирает роль, чтобы настроить тональность вопросов:
* *Founder* (Метрики, Видение)
* *Engineer/Trader* (Стек, PnL, Алгоритмы)
* *Corporate* (Команды, Бюджеты)

### Step 1-5: The Quiz (Interactive Wizard)
Экран с одним активным вопросом.
* **UI:** `Textarea` + `Chips` (готовые варианты ответов).
* **Feature:** ✨ **AI Hint**. Кнопка возле инпута. Если пользователь написал "Делал стартап", AI предлагает заменить на "Вырастил стартап с 0 до $1M ARR".

### Step 6: Generation & Selection
Система генерирует 3 варианта визитки на выбор:
1.  **The Legend:** Сторителлинг, высокий слог (для сайта/блога).
2.  **The Pitch:** Буллиты, только факты (для Telegram-био).
3.  **The Networker:** Приветливый, focus-oriented (для интро в чатах).

---

## 5. Technical Architecture

### Tech Stack
* **Frontend Framework:** Next.js 14+ (App Router).
* **Language:** TypeScript.
* **UI Library:** **HeroUI (v2)** + Tailwind CSS.
    * *Why:* Glassmorphism, готовые компоненты (Cards, Progress, Chips), эстетика.
* **Animation:** Framer Motion (для плавных переходов между вопросами).
* **Database & Auth:** **Supabase** (PostgreSQL).
* **AI Engine:** **Vercel AI SDK**.
    * *Generator Model:** **Anthropic Claude 3.5 Sonnet** (лучшая литературность).
    * *Helper Model:** **GPT-4o-mini** (дешевые подсказки на лету).

### Data Schema (Draft)
```sql
users (
  id uuid primary key,
  email text,
  created_at timestamp
)

profiles (
  user_id uuid references users,
  archetype text, -- 'founder', 'engineer', etc.
  frame text,
  weight jsonb, -- array of strings
  vector text,
  filter text,
  anchor text
)

generations (
  id uuid primary key,
  user_id uuid references users,
  output_text text,
  style text, -- 'legend', 'pitch', 'networker'
  created_at timestamp
)

```

---

## 6. Functional Requirements (MVP)

| Feature | Priority | Description |
| --- | --- | --- |
| **Auth** | High | Вход через Google (Supabase Auth). Можно пропустить для демо, но нужно для сохранения. |
| **Quiz Engine** | Critical | Пошаговая форма с сохранением стейта (Zustand/React Hook Form). |
| **Smart Hints** | High | Статические чипы-подсказки под каждым полем. |
| **AI Generation** | Critical | Стриминг ответа от Claude 3.5 Sonnet. |
| **Copy to Clipboard** | Medium | Кнопка копирования результата с сохранением форматирования. |
| **History** | Low | Возможность посмотреть прошлые генерации. |

---

## 7. UI/UX Guidelines (HeroUI)

* **Theme:** Dark Mode по умолчанию.
* **Style:** Clean, Minimal, "Cyber-Corporate".
* **Key Components:**
* `Card` с `backdrop-blur` для основного контейнера.
* `Progress` с градиентом для индикации шагов.
* `Skeleton` для состояния загрузки AI-ответа.
* `Snippet` для отображения финального текста.



---

## 8. Prompt Engineering Strategy

**System Prompt Role:**
"Ты — редактор биографий для Forbes и опытный нетворкер. Твоя задача — взять сырые ответы пользователя и упаковать их в статусную самопрезентацию. Ты ненавидишь канцелярит, клише ('коммуникабельный', 'ответственный') и воду. Ты любишь глаголы действия, цифры и структуру."

**Temperature:** 0.7 (достаточно креативно, но структурировано).
