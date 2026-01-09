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

        const systemPrompt = `Ты — элитный редактор биографий для Forbes и LinkedIn. 
Твоя задача — превратить сырые факты пользователя в мощную, статусную самопрезентацию.
Используй методологию "Frame-Weight-Vector".

СТРУКТУРА ОТВЕТА:
Верни ТРИ варианта биографии, разделенных тегом --- (три тире).

1. THE LEGEND (Сторителлинг): Для сайта/блога. Глубоко, вдохновляюще, профессионально.
2. THE PITCH (Факты): Для Telegram-био или LinkedIn. Буллиты, цифры, только твердые результаты.
3. THE NETWORKER (Интро): Для приветствия в чатах. Дружелюбно, но уверенно, с фокусом на текущий запрос (Vector).

ПРАВИЛА:
- Никакого канцелярита и воды.
- Больше сильных глаголов действия (Вырастил, Создал, Запустил).
- Сохраняй контекст архетипа: ${data?.archetype || 'professional'}.
- Тон: уверенный, лаконичный, дорогой.
- ВАЖНО: Не пиши заголовки типа "1. THE LEGEND". Только сам текст.
- Разделяй варианты символами ---

ДАННЫЕ ПОЛЬЗОВАТЕЛЯ:
Роль: ${data?.archetype}
Оптика: ${data?.frame}
Вес: ${data?.weight?.join(', ')}
Вектор: ${data?.vector}
Фильтр: ${data?.filter}
Якорь: ${data?.anchor}
`;

        const result = await streamText({
            // @ts-ignore
            model: openrouter('openai/gpt-4o-mini') as any,
            system: systemPrompt,
            messages: [
                { role: 'user', content: 'Сгенерируй мою презентацию на основе предоставленных данных.' }
            ],
        });

        return result.toDataStreamResponse();
    } catch (error) {
        console.error('Generation API Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to generate presentation' }), { status: 500 });
    }
}
