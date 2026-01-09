import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';

const openrouter = createOpenAI({
    apiKey: process.env.OPENROUTER_API_KEY || '',
    baseURL: 'https://openrouter.ai/api/v1',
});

export const runtime = 'edge';

export async function POST(req: Request) {
    const { prompt, context, step } = await req.json();

    const systemPrompt = `Ты — редактор, который делает текст "дорогим" и жестким.
Твоя задача — убрать воду и добавить конкретику, цену или конфликт.

ЕСЛИ ЭТО "ВЕС" (Facts/Price):
Преврати "запустил стартап" в "вырастил компанию до $1M без инвестиций".
Преврати "было сложно" в "потерял год на неверную гипотезу".

ЕСЛИ ЭТО "ВЕКТОР" (Focus/Constraints):
Преврати "развиваю продукт" в "готовлю продукт к масштабированию".
Преврати "не распыляюсь" в "отказываюсь от проектов с чеком ниже $50k".

ПРАВИЛА:
- Ответ — ОДНА фраза.
- Без кавычек.
- Сделай это более конкретным и "взрослым".
- Контекст оптики пользователя: ${context?.archetype}.
`;

    const { text } = await generateText({
        model: openrouter('openai/gpt-4o-mini') as any,
        system: systemPrompt,
        prompt: `Улучши и сделай жестче эту фразу: "${prompt}" (Это шаг: ${step || 'general'})`,
    });

    return new Response(JSON.stringify({ hint: text }), {
        headers: { 'Content-Type': 'application/json' },
    });
}
