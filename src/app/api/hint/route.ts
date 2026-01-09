import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

const openrouter = createOpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || '',
    baseURL: 'https://openrouter.ai/api/v1',
});

export const runtime = 'edge';

export async function POST(req: Request) {
    const { prompt, context } = await req.json();

    const systemPrompt = `Ты — ассистент по написанию профессиональных биографий. 
Твоя задача — предложить более статусную и "дорогую" формулировку для факта, который ввел пользователь.

ПРАВИЛА:
- Ответ должен быть ОДНОЙ короткой фразой (до 10 слов).
- Используй сильные глаголы действия.
- Форматирование: только текст, без кавычек.
- Контекст роли: ${context?.archetype}.
- Язык: строго русский.
`;

    const { text } = await generateText({
        model: openrouter('openai/gpt-4o-mini') as any,
        system: systemPrompt,
        prompt: `Преврати эту фразу в профессиональную: "${prompt}"`,
    });

    return new Response(JSON.stringify({ hint: text }), {
        headers: { 'Content-Type': 'application/json' },
    });
}
