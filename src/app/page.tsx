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
    title: 'The Frame (Оптика)',
    description: 'Как бы вы назвали свою роль одним звучным словосочетанием? Избегайте скучных названий.',
    placeholder: 'Например: Архитектор трафика, Проводник в мир Web3...',
  },
  weight: {
    title: 'The Weight (Вес)',
    description: 'Ваши самые твердые достижения. Цифры, бренды, экзиты, выручка.',
    placeholder: 'Например: Вывел стартап на $1M ARR, Работал с Google, 10 лет в нише...',
  },
  vector: {
    title: 'The Vector (Вектор)',
    description: 'На чем сфокусировано ваше внимание прямо сейчас? Ваша главная цель.',
    placeholder: 'Например: Строю SaaS для маркетологов, Ищу партнеров в ОАЭ...',
  },
  filter: {
    title: 'The Filter (Фильтр)',
    description: 'Кого вы ищете и кого хотите отсечь? Ваши Anti-goals.',
    placeholder: 'Например: Ищу инвесторов раунда А, Не работаю с инфобизнесом...',
  },
  anchor: {
    title: 'The Anchor (Якорь)',
    description: 'Ваша человеческая деталь. Хобби, странность или увлечение.',
    placeholder: 'Например: Пробежал 5 марафонов, Коллекционирую старые винилы...',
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

  const handleNext = async (value: string) => {
    const steps: QuizStep[] = ['archetype', 'frame', 'weight', 'vector', 'filter', 'anchor', 'generation'];
    const currentIndex = steps.indexOf(step);

    // Сохраняем данные
    if (step === 'weight') {
      updateData('weight', value.split(',').map(s => s.trim()).filter(Boolean));
    } else if (step !== 'archetype' && step !== 'generation') {
      updateData(step as any, value);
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

  const renderStep = () => {
    if (step === 'archetype') return <ArchetypeSelector />;
    if (step === 'generation') {
      return (
        <ResultScreen
          results={parsedResults}
          isLoading={isLoading && !parsedResults.legend}
          onReset={reset}
          onRegenerate={() => append({ role: 'user', content: 'Перегенерируй мою презентацию' })}
        />
      );
    }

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
