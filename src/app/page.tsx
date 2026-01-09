'use client';

import { useQuizStore } from "@/store/useQuizStore";
import { ArchetypeSelector } from "@/components/ArchetypeSelector";
import { QuestionScreen } from "@/components/QuestionScreen";
import { ResultScreen } from "@/components/ResultScreen";
import { Progress } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";
import { QuizStep } from "@/types";
import { useChat } from '@ai-sdk/react';
import { useEffect, useState } from "react";

const STEP_CONFIG: Record<Exclude<QuizStep, 'archetype' | 'generation'>, any> = {
  frame: {
    title: 'The Frame (Какую игру вы играете?)',
    description: 'Если убрать должности и титулы — в какую игру вы реально играете? Оптика, а не самооценка.',
    placeholder: 'Примеры: Строю системы под нагрузкой, Делаю идеи исполнимыми, Ломаю устаревшие правила...',
  },
  weight: {
    title: 'The Weight (Вес: Факт & Цена)',
    description: 'Ваши твердые результаты и цена, которую вы за них заплатили. Цена создает доверие.',
    placeholder: 'Fact (Факт): Проверяемый результат (50+ клиентов, Вывод в топ-5, Команда 12 человек)',
    secondaryPlaceholder: 'Price (Цена): Чем это стоило? (Ошибки в стратегии, Медленный рост, Конфликты, Потерянное время)',
    secondaryTitle: 'Price (Цена)',
  },
  vector: {
    title: 'The Vector (Настоящее & Отказ)',
    description: 'Куда направлено 80% внимания сейчас и от чего вы отказываетесь ради фокуса.',
    placeholder: 'Focus (Фокус): Что получает 80% внимания? (Строю систему продаж, Готовлю продукт к масштабированию)',
    secondaryPlaceholder: 'Constraints (Отказ): Что я сознательно НЕ делаю? (Не беру новые проекты, Не работаю с корпорациями)',
    secondaryTitle: 'Constraints (Отказ)',
  },
  filter: {
    title: 'The Filter (С кем вам по пути)',
    description: 'С какими людьми или подходами вам комфортно работать и почему. (Агент сам поймет, кого отсечь)',
    placeholder: 'Примеры: Ориентированы на практику, Берут ответственность, Ценят прозрачность, Думают системно...',
  },
  anchor: {
    title: 'The Anchor (Человеческая трещина)',
    description: 'Какая деталь в вас ломает ожидание? Не просто хобби, а то, что выбивается из образа.',
    placeholder: 'Примеры: Бегаю ультрамарафоны, Рисую граффити, Люблю одиночество, Медитирую каждый день...',
  },
};

export default function Home() {
  const { step, setStep, updateData, data, reset } = useQuizStore();
  const [parsedResults, setParsedResults] = useState({ legend: '', pitch: '', networker: '' });

  const { messages, append, isLoading, reload, error } = useChat({
    api: '/api/generate',
    body: { data },
    onFinish: (message: any) => {
      console.log('Generation finished:', message.content);
      const parts = message.content.split('---').map((p: string) => p.trim());
      setParsedResults({
        legend: parts[0] || '',
        pitch: parts[1] || '',
        networker: parts[2] || '',
      });
    },
    onError: (err) => {
      console.error('Generation error:', err);
    }
  });

  // Логирование ошибок для UI
  useEffect(() => {
    if (error) {
      console.error('Chat error observed:', error);
    }
  }, [error]);

  // Парсинг стриминга в реальном времени для плавности
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant') {
      const parts = lastMessage.content.split('---').map((p: string) => p.trim());
      setParsedResults({
        legend: parts[0] || '',
        pitch: parts[1] || '',
        networker: parts[2] || '',
      });
    }
  }, [messages]);

  const handleNext = async (value: string | { primary: string; secondary: string }) => {
    const steps: QuizStep[] = ['archetype', 'frame', 'weight', 'vector', 'filter', 'anchor', 'generation'];
    const currentIndex = steps.indexOf(step);

    // Сохраняем данные
    if (typeof value === 'object') {
      if (step === 'weight') {
        updateData('weight', { fact: value.primary, price: value.secondary });
      } else if (step === 'vector') {
        updateData('vector', { focus: value.primary, constraints: value.secondary });
      }
    } else {
      // Handle "frame", "filter", "anchor"
      // Also handle legacy strings if any
      if (step !== 'archetype' && step !== 'generation' && step !== 'weight' && step !== 'vector') {
        updateData(step as any, value);
      }
    }

    if (currentIndex < steps.length - 1) {
      const nextStep = steps[currentIndex + 1];
      setStep(nextStep);

      if (nextStep === 'generation') {
        append({ role: 'user', content: 'Сгенерируй мою презентацию' });
      }
    }
  };

  const handleBack = () => {
    const steps: QuizStep[] = ['archetype', 'frame', 'weight', 'vector', 'filter', 'anchor', 'generation'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  // Separate hook for rewriting to isolate state
  const { messages: rewriteMessages, append: appendRewrite, isLoading: isRewriting, setMessages: setRewriteMessages } = useChat({
    api: '/api/rewrite',
    body: { context: { archetype: data.archetype } }, // Pass minimal context, tone & text passed in append
    onFinish: (message: any) => {
      console.log('Rewrite finished');
    }
  });

  // Effect to parse rewrite results
  useEffect(() => {
    const lastMessage = rewriteMessages[rewriteMessages.length - 1];
    if (lastMessage && lastMessage.role === 'assistant') {
      const parts = lastMessage.content.split('---').map((p: string) => {
        // Remove potential prefixes like "Legend:", "Pitch:", "Networker:" and trim
        return p.replace(/^(Legend|Pitch|Networker|1\.|2\.|3\.)\s*[:.-]?\s*/i, '').trim();
      });
      setParsedResults({
        legend: parts[0] || '',
        pitch: parts[1] || '',
        networker: parts[2] || '',
      });
    }
  }, [rewriteMessages]);

  const handleRewrite = (tone: string) => {
    // Clear previous rewrite messages to avoid confusion or just append new request
    // Ideally we want fresh start, but append works.
    // We need to pass current text and desired tone.
    // The useChat 'body' is static for the session usually, but we can pass extra data in 'data' field of append?
    // actually Vercel AI SDK 'append' takes a message.
    // Better way: pass data via custom headers or stick to body if it was dynamic.
    // Actually, simplest is to use 'body' prop in useChat but it is static.
    // Wait, 'body' in useChat is not dynamic? It is. but triggers on reload() usually?
    // Let's us 'reload' with new body? No, 'append' adds a user message.
    // We will encode JSON in the user message content OR use a separate fetch if we don't need chat history?
    // But we want streaming.
    // Let's use the standard 'data' payload of append if supported, or just put JSON in content for custom backend to parse?
    // Backend expects: { currentResults, tone, context }
    // The standard useChat sends 'messages'.
    // Creating a specialized rewrite fetch might be cleaners BUT we want streaming.
    // Solution: Pass params in the 'body' of reload? No.
    // Solution: Pass data as a hidden part of the prompt sent to backend, but backend ignores prompt text?
    // Let's try: append({ role: 'user', content: 'Rewrite', data: { ... } }) -> experimental property?

    // Let's re-use the standard way for this specific "task":
    // We will perform a new 'append' but we need to pass dynamic body.
    // useChat body is reactive! So we update state then append. 
    // But we need to be sure state is updated.

    // ALTERNATIVE: Use `reload` with `body` option (available in recent SDK?)
    // Check docs: reload({ data, body }) - yes.
    // But we are not reloading the main chat. We are using a separate useChat.

    // Let's try setting body state and calling append.
  };

  // Re-thinking: useChat is great for specific conversation.
  // Rewrite is single-turn req-res.
  // We can just use `reload` on the SECOND useChat instance with new body params?
  // But reload repeats last message. We don't have messages yet.

  // Cleanest implementation for Vercel AI SDK custom streaming payload:
  // Update body definition to use a state reference, then call prompt.
  const [rewriteBody, setRewriteBody] = useState<any>({});

  const triggerRewrite = (tone: string) => {
    setRewriteBody({
      currentResults: parsedResults, // Use current state of results (could be already rewritten, that's fine/good)
      tone,
      context: { archetype: data.archetype }
    });
    // We need to wait for state update? 
    // In React 18 auto-batching might handle it, but safer to use useEffect or a ref?
    // Actually, useChat body is read on request start.
    // Let's force a render cycle or use a Ref for stable access if needed, but state is usually fine if we wait.
    // Better: set body in useChat options directly if possible? No.

    // WORKAROUND: Just use `isLoading` to block UI, and in useEffect if body changed, trigger? No, loops.

    // Let's use the `body` property of `append` if it existed.. it doesnt.
    // Let's use `handleSubmit`? 

    // REAL SOLUTION: The `useChat` hook body property is reactive.
    // We setRewriteBody(...) -> Render -> Component updates hook config -> We call append().
  };

  useEffect(() => {
    if (rewriteBody.tone) {
      appendRewrite({ role: 'user', content: 'Перепиши' });
      setRewriteBody({}); // Reset trigger? No, keep it for the request duration? 
      // Actually if we reset immediately, the request might pick up empty body.
      // Let's keep it until next rewrite.
    }
  }, [rewriteBody]); // Watch out for infinite loops if parsedResults changes!
  // This is risky. 

  // ROBUST APPROACH:
  // Dont use useChat `body`. Use `headers` or encode in message?
  // Or just use a simple `fetch` and handle the stream manually?
  // The user wants streaming. Manual stream handling is verbose.

  // Let's use the `data` prop of `append`?
  // `append(message, { data: ... })` - SDK documentation says options allow `data`.
  // Let's try that.

  const onRewriteTone = (tone: string) => {
    // Send data as JSON in content to bypass Body limitations and ensure backend gets it
    const payload = {
      currentResults: parsedResults,
      tone,
      context: { archetype: data.archetype }
    };

    appendRewrite({
      role: 'user',
      content: JSON.stringify(payload),
    });
  };

  const renderStep = () => {
    if (step === 'archetype') return <ArchetypeSelector />;
    if (step === 'generation') {
      return (
        <ResultScreen
          results={parsedResults}
          isLoading={isLoading && !parsedResults.legend}
          isRewriting={isRewriting}
          onReset={reset}
          onRegenerate={() => reload()} // Reload main chat
          onRewrite={onRewriteTone}
        />
      );
    }
    // ... rest of steps
    const config = STEP_CONFIG[step as keyof typeof STEP_CONFIG];
    return (
      <QuestionScreen
        step={step}
        {...config}
        onNext={handleNext}
        onBack={handleBack}
      />
    );
  };

  const getProgressValue = () => {
    const steps: QuizStep[] = ['archetype', 'frame', 'weight', 'vector', 'filter', 'anchor', 'generation'];
    return (steps.indexOf(step) / (steps.length - 1)) * 100;
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 md:p-24 overflow-hidden bg-black relative">
      <div className="absolute top-8 left-8 z-50 flex flex-col items-start">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
          IntroAi
        </h1>
      </div>
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[130px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[130px] rounded-full" />
      </div>

      <div className="relative z-10 w-full flex flex-col items-center gap-8">
        {step !== 'archetype' && step !== 'generation' && (
          <div className="w-full max-w-xl mb-4 px-4">
            <Progress
              value={getProgressValue()}
              className="h-1"
              color="primary"
              aria-label="Quiz Progress"
              classNames={{
                indicator: "bg-gradient-to-r from-blue-500 to-purple-600"
              }}
            />
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.02, y: -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full flex justify-center"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
