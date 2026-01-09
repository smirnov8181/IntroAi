'use client';

import { Card, CardBody, Button, Snippet, Skeleton } from "@heroui/react";
import { Copy, RefreshCw, Check, Home, Sparkles, Settings2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

interface ResultScreenProps {
    results: {
        legend: string;
        pitch: string;
        networker: string;
    };
    isLoading: boolean;
    onReset: () => void;
    onRegenerate: () => void;
    onRewrite: (tone: string) => void;
    isRewriting: boolean;
}

const TONES = [
    { id: 'neutral', emoji: '🧊', label: 'Холодный' },
    { id: 'rational', emoji: '🧠', label: 'Рациональный' },
    { id: 'hard', emoji: '🔥', label: 'Жёсткий' },
    { id: 'cutting', emoji: '🚫', label: 'Отсекающий' },
    { id: 'ironic', emoji: '🎭', label: 'Ироничный' },
];

export const ResultScreen = ({ results, isLoading, onReset, onRegenerate, onRewrite, isRewriting }: ResultScreenProps) => {
    const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
    const [activeTone, setActiveTone] = useState('neutral');
    const [isToneOpen, setIsToneOpen] = useState(false);

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(id);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const handleToneChange = (toneId: string) => {
        if (toneId === activeTone) return;
        setActiveTone(toneId);
        onRewrite(toneId);
    };

    const variants = [
        { id: 'legend', title: 'Легенда (The Legend)', description: 'Сторителлинг для блога или сайта', content: results.legend },
        { id: 'pitch', title: 'Питч (The Pitch)', description: 'Кратко и емко для Telegram / LinkedIn', content: results.pitch },
        { id: 'networker', title: 'Нетворкер (The Networker)', description: 'Для интро в рабочих чатах', content: results.networker },
    ];

    if (isLoading && !isRewriting) { // Show skeleton only on initial full generation
        return (
            <div className="flex flex-col gap-6 w-full max-w-4xl px-4">
                {[1, 2, 3].map((i) => (
                    <Card key={i} className="glass-card">
                        <CardBody className="p-6">
                            <Skeleton className="rounded-lg h-6 w-1/4 mb-4" />
                            <Skeleton className="rounded-lg h-24 w-full" />
                        </CardBody>
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-8 w-full max-w-4xl px-4 py-8">
            <div className="text-center mb-4">
                <h2 className="text-3xl font-bold text-white mb-2">Ваша самопрезентация готова</h2>
                <div className="flex flex-col items-center gap-4 mt-6">
                    {/* Tone selection moved to popover */}
                </div>
                {isRewriting && <p className="text-xs text-primary animate-pulse mt-2">Переписываем тон...</p>}
            </div>

            <div className={`grid grid-cols-1 gap-6 transition-all duration-300 ${isRewriting ? 'opacity-50 blur-[1px]' : ''}`}>
                {variants.map((variant, index) => (
                    <motion.div
                        key={variant.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <Card className="glass-card overflow-hidden">
                            <CardBody className="p-6 flex flex-col gap-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold text-white">{variant.title}</h3>
                                        <p className="text-xs text-white/30 uppercase tracking-widest">{variant.description}</p>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="flat"
                                        className="bg-primary/10 text-primary"
                                        onPress={() => handleCopy(variant.content, variant.id)}
                                    >
                                        {copiedIndex === variant.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        {copiedIndex === variant.id ? 'Скопировано' : 'Копировать'}
                                    </Button>
                                </div>

                                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-white/80 whitespace-pre-wrap leading-relaxed min-h-[100px]">
                                    {variant.content}
                                </div>
                            </CardBody>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8 relative">
                <Button
                    variant="flat"
                    size="lg"
                    onPress={onReset}
                    startContent={<Home className="w-4 h-4" />}
                    className="bg-white/5 text-white/60 hover:text-white"
                >
                    Начать сначала
                </Button>

                <div className="relative">
                    <Button
                        color="primary"
                        size="lg"
                        onPress={() => setIsToneOpen(!isToneOpen)}
                        startContent={<Settings2 className="w-4 h-4" />} // Using Settings2 as placeholder for specialized icon if needed
                        className="font-bold shadow-lg shadow-primary/20"
                        isDisabled={isRewriting}
                    >
                        Сменить тон
                    </Button>

                    {isToneOpen && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 p-2 bg-[#1A1A1A] border border-white/10 rounded-2xl shadow-xl flex flex-col gap-1 w-48 z-50 animate-in fade-in zoom-in duration-200">
                            <div className="text-xs text-white/40 px-2 py-1 uppercase tracking-widest">Выберите подачу</div>
                            {TONES.map((tone) => (
                                <button
                                    key={tone.id}
                                    onClick={() => handleToneChange(tone.id)}
                                    className={`flex items-center gap-3 w-full px-3 py-2 rounded-xl text-left transition-all ${activeTone === tone.id ? 'bg-primary text-white' : 'hover:bg-white/5 text-white/70'}`}
                                >
                                    <span className="text-lg">{tone.emoji}</span>
                                    <span className="text-sm font-medium">{tone.label}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
