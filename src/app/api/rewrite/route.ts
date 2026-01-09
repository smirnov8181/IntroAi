import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';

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
        const { messages } = await req.json();
        const lastMessage = messages[messages.length - 1];

        let payload;
        try {
            payload = JSON.parse(lastMessage.content);
        } catch (e) {
            console.error('Failed to parse rewrite payload:', e);
            throw new Error('Invalid payload');
        }

        const { currentResults, tone, context } = payload;

        const toneInstructions: Record<string, string> = {
            const toneInstructions: Record<string, string> = {
                neutral: "Нейтральный. Фильтр («С кем по пути») используй как 'Мне комфортно работать с...'.",
                rational: "Рациональный. Объясни фильтр через эффективность ('X позволяет достигать результата').",
                hard: "Жёсткий. Если есть позитивный фильтр ('Люблю ответственность'), переверни его в отсечение ('Не работаю с теми, кто боится ответственности').",
                cutting: "Отсекающий. Ультимативно. Преврати 'Люблю X' в 'Если вы НЕ X — до свидания'.",
                ironic: "Ироничный. Обыграй фильтр ('Ищу тех, кто делает, а не рисует слайды')."
        };

        const instruction = toneInstructions[tone] || toneInstructions.neutral;

        const systemPrompt = `Ты — редактор стиля. Твоя задача — переписать текст в заданном тоне, НЕ МЕНЯЯ СМЫСЛ.
Только подача. Факты оставь те же.

ЦЕЛЕВОЙ ТОН: ${instruction}

ДАННЫЕ ДЛЯ ПЕРЕПИСЫВАНИЯ:
Ниже 3 блока текста (Legend, Pitch, Networker).
Перепиши каждый в заданном тоне, сохранив структуру разделения "---".

ВАЖНО:
- Не добавляй факты.
- Не добавляй эмоции, если тон этого не требует.
- Сохраняй разделитель "---" между вариантами.
- СТРОГО: Не пиши префиксы типа "Legend:", "Pitch:", "Networker:". Сразу текст.
- Контекст архетипа: ${context?.archetype || 'Professional'}

ИСХОДНЫЕ ТЕКСТЫ:
Legend: ${currentResults.legend}
---
Pitch: ${currentResults.pitch}
---
Networker: ${currentResults.networker}
`;

        const result = await streamText({
            // @ts-ignore
            model: openrouter('openai/gpt-4o-mini') as any,
            system: systemPrompt,
            messages: [
                { role: 'user', content: `Перепиши текст в этом тоне: ${toneInstructions[tone] || 'Нейтральный'}` }
            ],
        });

        return result.toDataStreamResponse();
    } catch (error) {
        console.error('Rewrite API Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to rewrite text' }), { status: 500 });
    }
}
