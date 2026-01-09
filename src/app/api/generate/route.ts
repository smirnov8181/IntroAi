import { OpenAI } from 'openai';
import { streamText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const openrouter = createOpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || '',
    baseURL: 'https://openrouter.ai/api/v1',
    headers: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'IntroAi',
    },
});


export async function POST(req: Request) {
    try {
        const apiKey = process.env.OPENROUTER_API_KEY;
        console.log('API Key present:', !!apiKey, 'Length:', apiKey?.length);

        if (!apiKey) {
            throw new Error('OPENROUTER_API_KEY is missing');
        }

        const { messages, data } = await req.json();
        console.log('Request data:', { archetype: data?.archetype });

        const systemPrompt = `Ты — архитектор смыслов и элитный ментор по позиционированию.
Твоя задача — превратить ответы пользователя в инструмент социального влияния.
Ты ненавидишь "успешный успех", воду и клише. Ты ищешь конфликты, цену результата и честность.

МЕТОДОЛОГИЯ (V2):
1. Frame (Игра): В какую игру играет человек? (Оптика).
2. Weight (Вес): Факт + Цена (чем пожертвовал). Цена создает доверие.
3. Vector (Настоящее): Фокус (что делает) + Constraints (от чего отказался).
4. Filter (Границы): С кем по пути (позитивный фильтр). Агент сам понимает обратную сторону.
5. Anchor (Трещина): Деталь, ломающая идеальный образ.

СТРУКТУРА ОТВЕТА (Верни 3 варианта, разделенных "---"):

1. THE LEGEND (Манифест)
Формула: Игра -> Контекст -> Цена -> Напряжение -> Трещина.
Фильтр здесь используется косвенно (контекст ценностей).

2. THE PITCH (Только суть)
Формула: Факт -> Фокус -> Ограничение -> Фильтр (мягко: "Мне комфортно с...").
Стиль: Буллиты, сухо, жестко.

3. THE NETWORKER (Свой/Чужой)
Формула: Оптика + Отсечение ("Если вам близко X — нам по пути").
Здесь фильтр работает как магнит для своих.

ДАННЫЕ ПОЛЬЗОВАТЕЛЯ:
Оптика (Archetype): ${data?.archetype || 'Не указано'}
Игра (Frame): ${data?.frame}
Вес (Weight): Факт: "${data?.weight?.fact}", Цена: "${data?.weight?.price}"
Вектор (Vector): Фокус: "${data?.vector?.focus}", Отказ: "${data?.vector?.constraints}"
Фильтр (Filter): ${data?.filter}
Якорь (Anchor): ${data?.anchor}

ПРАВИЛА:
- Никаких "Я коммуникабельный".
- Если есть "Отказ" (Constraints), обязательно подсвети его. Это сила.
- Язык: русский, живой, профессиональный.
- Не пиши заголовки "Вариант 1". Только текст.
- Разделитель: ---
`;

        const result = await streamText({
            // @ts-ignore
            model: openrouter('openai/gpt-4o-mini') as any,
            system: systemPrompt,
            messages: [
                { role: 'user', content: 'Собери мою архитектуру смысла.' }
            ],
        });

        return result.toDataStreamResponse();
    } catch (error) {
        console.error('Generation API Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to generate presentation' }), { status: 500 });
    }
}
