import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

const openrouter = createOpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || '',
    baseURL: 'https://openrouter.ai/api/v1',
    headers: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'IntroAi',
    },
});

export const runtime = 'edge';

export async function POST(req: Request) {
    try {
        const { step, description, context } = await req.json();

        const systemPrompt = `Ты — креативный ассистент для генерации примеров ответов.
Твоя задача — придумать 4 коротких, ярких и профессиональных примера ответа на вопрос пользователя.

Контекст:
- Шаг квиза: ${step}
- Вопрос: ${description}
- Архетип пользователя: ${context?.archetype || 'Professional'}

ВАЖНО ДЛЯ ШАГА FILTER:
Если шаг "filter", предлагай ПОЗИТИВНЫЕ качества людей/команд (с кем комфортно).
Например: "Ценят скорость", "Думают цифрами", "Не боятся правды".

ПРАВИЛА:
- Верни ровно 4 короткие фразы, разделенные запятой.
- Язык: строго русский.
- Тон: уверенный, современный.
- Никаких нумераций. Только текст.
`;

        const { text } = await generateText({
            // @ts-ignore
            model: openrouter('openai/gpt-4o-mini') as any,
            system: systemPrompt,
            prompt: "Сгенерируй 4 примера.",
        });

        const suggestions = text.split(',').map(s => s.trim()).slice(0, 4);

        return new Response(JSON.stringify({ suggestions }), {
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('Suggestions API Error:', error);
        return new Response(JSON.stringify({ suggestions: [] }), { status: 500 });
    }
}
