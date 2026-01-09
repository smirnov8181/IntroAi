'use client';

import { Button, Textarea, Chip, Skeleton } from "@heroui/react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useQuizStore } from "@/store/useQuizStore";
import { QuizStep } from "@/types";
import { useState, useEffect } from "react";

interface QuestionScreenProps {
    step: QuizStep;
    title: string;
    description: string;
    placeholder: string;
    onNext: (value: string) => void;
    onBack: () => void;
}

export const QuestionScreen = ({
    step,
    title,
    description,
    placeholder,
    onNext,
    onBack,
}: QuestionScreenProps) => {
    const data = useQuizStore((state) => state.data);
    const [value, setValue] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(true);

    // Локальный стейт обновляется при смене шага
    useEffect(() => {
        const currentValue = data[step as keyof typeof data];
        if (typeof currentValue === 'string') {
            setValue(currentValue);
        } else if (Array.isArray(currentValue)) {
            setValue(currentValue.join(', '));
        }
    }, [step, data]);

    // Загрузка динамических подсказок
    useEffect(() => {
        const fetchSuggestions = async () => {
            setIsSuggestionsLoading(true);
            try {
                const res = await fetch('/api/suggestions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        step,
                        description,
                        context: { archetype: data.archetype }
                    }),
                });
                const json = await res.json();
                if (json.suggestions) {
                    setSuggestions(json.suggestions);
                }
            } catch (error) {
                console.error('Failed to load suggestions:', error);
                setSuggestions(['Ошибка загрузки...']);
            } finally {
                setIsSuggestionsLoading(false);
            }
        };

        fetchSuggestions();
    }, [step, description, data.archetype]);

    const [isHintLoading, setIsHintLoading] = useState(false);

    const getAiHint = async () => {
        if (!value.trim() || isHintLoading) return;
        setIsHintLoading(true);
        try {
            const res = await fetch('/api/hint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: value, context: { archetype: data.archetype } }),
            });
            const json = await res.json();
            if (json.hint) setValue(json.hint);
        } catch (error) {
            console.error('Failed to get hint:', error);
        } finally {
            setIsHintLoading(false);
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        if (value.includes(suggestion)) return;
        setValue(prev => prev ? `${prev}, ${suggestion}` : suggestion);
    };

    return (
        <div className="flex flex-col gap-8 w-full max-w-2xl px-4 py-8">
            <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-bold text-white">{title}</h2>
                <p className="text-white/50">{description}</p>
            </div>

            <div className="flex flex-col gap-4 relative">
                <Textarea
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={placeholder}
                    variant="bordered"
                    className="glass-card rounded-2xl"
                    classNames={{
                        input: "text-lg py-4",
                        inputWrapper: "border-white/10 hover:border-white/20 focus-within:!border-primary",
                    }}
                    minRows={4}
                />

                <Button
                    isIconOnly
                    size="sm"
                    variant="flat"
                    className="absolute right-3 bottom-3 text-primary bg-primary/10 hover:bg-primary/20"
                    aria-label="AI Hint"
                    onPress={getAiHint}
                    isLoading={isHintLoading}
                >
                    <Sparkles className="w-4 h-4" />
                </Button>
            </div>

            <div className="flex flex-wrap gap-2">
                {isSuggestionsLoading ? (
                    Array(4).fill(0).map((_, i) => (
                        <Skeleton key={i} className="rounded-full h-8 w-24 bg-white/5" />
                    ))
                ) : (
                    suggestions.map((suggestion) => (
                        <Chip
                            key={suggestion}
                            variant="flat"
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="cursor-pointer bg-white/5 hover:bg-white/10 text-white/70 border-white/5 transition-colors"
                        >
                            {suggestion}
                        </Chip>
                    ))
                )}
            </div>

            <div className="flex justify-between items-center mt-8">
                <Button
                    variant="light"
                    onPress={onBack}
                    startContent={<ArrowLeft className="w-4 h-4" />}
                    className="text-white/40 hover:text-white"
                >
                    Назад
                </Button>

                <Button
                    color="primary"
                    size="lg"
                    onPress={() => onNext(value)}
                    isDisabled={!value.trim()}
                    endContent={<ArrowRight className="w-4 h-4" />}
                    className="px-8 font-bold shadow-lg shadow-primary/20"
                >
                    Продолжить
                </Button>
            </div>
        </div>
    );
};
