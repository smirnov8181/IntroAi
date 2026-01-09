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
    secondaryPlaceholder?: string;
    secondaryTitle?: string;
    onNext: (value: any) => void;
    onBack: () => void;
}

export const QuestionScreen = ({
    step,
    title,
    description,
    placeholder,
    secondaryPlaceholder,
    secondaryTitle,
    onNext,
    onBack,
}: QuestionScreenProps) => {
    const data = useQuizStore((state) => state.data);

    // State for primary input
    const [value, setValue] = useState('');
    // State for secondary input (used for Weight and Vector)
    const [secondaryValue, setSecondaryValue] = useState('');
    // Track which field was last focused to insert suggestions there
    const [activeField, setActiveField] = useState<'primary' | 'secondary'>('primary');

    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isSuggestionsLoading, setIsSuggestionsLoading] = useState(true);

    const isDouble = !!secondaryPlaceholder;

    // Load initial values
    useEffect(() => {
        const currentData = data[step as keyof typeof data];

        if (step === 'weight' && typeof currentData === 'object' && currentData !== null && 'fact' in currentData) {
            setValue((currentData as any).fact || '');
            setSecondaryValue((currentData as any).price || '');
        } else if (step === 'vector' && typeof currentData === 'object' && currentData !== null && 'focus' in currentData) {
            setValue((currentData as any).focus || '');
            setSecondaryValue((currentData as any).constraints || '');
        } else if (typeof currentData === 'string') {
            setValue(currentData);
            setSecondaryValue('');
        }
        // Reset active field to primary on step change
        setActiveField('primary');
    }, [step, data]);

    // Fetch suggestions (remains similar, maybe we want specific suggestions for the active field later?)
    // For now, suggestions apply to the primary context or general step context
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
    const [isSecondaryHintLoading, setIsSecondaryHintLoading] = useState(false);

    const getAiHint = async (isSecondary = false) => {
        const targetValue = isSecondary ? secondaryValue : value;
        if (!targetValue.trim() || (isSecondary ? isSecondaryHintLoading : isHintLoading)) return;

        if (isSecondary) setIsSecondaryHintLoading(true);
        else setIsHintLoading(true);

        try {
            const res = await fetch('/api/hint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: targetValue,
                    context: { archetype: data.archetype },
                    step // Pass step to let AI know context (e.g. constraints vs focus)
                }),
            });
            const json = await res.json();
            if (json.hint) {
                if (isSecondary) setSecondaryValue(json.hint);
                else setValue(json.hint);
            }
        } catch (error) {
            console.error('Failed to get hint:', error);
        } finally {
            if (isSecondary) setIsSecondaryHintLoading(false);
            else setIsHintLoading(false);
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        if (activeField === 'secondary') {
            if (secondaryValue.includes(suggestion)) return;
            setSecondaryValue(prev => prev ? `${prev}, ${suggestion}` : suggestion);
        } else {
            if (value.includes(suggestion)) return;
            setValue(prev => prev ? `${prev}, ${suggestion}` : suggestion);
        }
    };

    const handleContinue = () => {
        if (isDouble) {
            onNext({ primary: value, secondary: secondaryValue });
        } else {
            onNext(value);
        }
    };

    return (
        <div className="flex flex-col gap-8 w-full max-w-4xl px-4 py-8">
            <div className="flex flex-col gap-2">
                <h2 className="text-3xl font-bold text-white">{title}</h2>
                <p className="text-white/50">{description}</p>
            </div>

            <div className={`grid grid-cols-1 ${isDouble ? 'md:grid-cols-2' : ''} gap-6`}>
                {/* Primary Input */}
                <div className="flex flex-col gap-2 relative">
                    {secondaryTitle && <span className="text-sm text-white/40 uppercase tracking-widest pl-1">{isDouble && step === 'weight' ? 'Fact (Факт)' : 'Focus (Фокус)'}</span>}
                    <div className={`relative transition-all duration-300 ${activeField === 'primary' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                        <Textarea
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onFocus={() => setActiveField('primary')}
                            placeholder={placeholder}
                            variant="bordered"
                            className="glass-card rounded-2xl"
                            classNames={{
                                input: "text-lg py-4",
                                inputWrapper: `border-white/10 hover:border-white/20 ${activeField === 'primary' ? '!border-primary' : ''}`,
                            }}
                            minRows={4}
                        />
                        <Button
                            isIconOnly
                            size="sm"
                            variant="flat"
                            className="absolute right-3 bottom-3 text-primary bg-primary/10 hover:bg-primary/20"
                            aria-label="AI Hint"
                            onPress={() => getAiHint(false)}
                            isLoading={isHintLoading}
                        >
                            <Sparkles className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Secondary Input */}
                {isDouble && (
                    <div className="flex flex-col gap-2 relative">
                        <span className="text-sm text-white/40 uppercase tracking-widest pl-1">{secondaryTitle || (step === 'weight' ? 'Price (Цена)' : 'Constraints (Отказ)')}</span>
                        <div className={`relative transition-all duration-300 ${activeField === 'secondary' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
                            <Textarea
                                value={secondaryValue}
                                onChange={(e) => setSecondaryValue(e.target.value)}
                                onFocus={() => setActiveField('secondary')}
                                placeholder={secondaryPlaceholder}
                                variant="bordered"
                                className="glass-card rounded-2xl"
                                classNames={{
                                    input: "text-lg py-4",
                                    inputWrapper: `border-white/10 hover:border-white/20 ${activeField === 'secondary' ? '!border-primary' : ''}`,
                                }}
                                minRows={4}
                            />
                            <Button
                                isIconOnly
                                size="sm"
                                variant="flat"
                                className="absolute right-3 bottom-3 text-primary bg-primary/10 hover:bg-primary/20"
                                aria-label="AI Hint"
                                onPress={() => getAiHint(true)}
                                isLoading={isSecondaryHintLoading}
                            >
                                <Sparkles className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                )}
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
                    onPress={handleContinue}
                    isDisabled={!value.trim() || (isDouble && !secondaryValue.trim())}
                    endContent={<ArrowRight className="w-4 h-4" />}
                    className="px-8 font-bold shadow-lg shadow-primary/20"
                >
                    Продолжить
                </Button>
            </div>
        </div>
    );
};
