'use client';

import { Card, CardBody, Button, Snippet, Skeleton } from "@heroui/react";
import { Copy, RefreshCw, Check, Home, Sparkles } from "lucide-react";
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
}

export const ResultScreen = ({ results, isLoading, onReset, onRegenerate }: ResultScreenProps) => {
    const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

    const handleCopy = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(id);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const variants = [
        { id: 'legend', title: 'Легенда (The Legend)', description: 'Сторителлинг для блога или сайта', content: results.legend },
        { id: 'pitch', title: 'Питч (The Pitch)', description: 'Кратко и емко для Telegram / LinkedIn', content: results.pitch },
        { id: 'networker', title: 'Нетворкер (The Networker)', description: 'Для интро в рабочих чатах', content: results.networker },
    ];

    if (isLoading) {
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
                <p className="text-white/40">Мы создали 3 варианта под разные задачи</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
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

                                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-white/80 whitespace-pre-wrap leading-relaxed">
                                    {variant.content}
                                </div>
                            </CardBody>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                <Button
                    variant="flat"
                    size="lg"
                    onPress={onReset}
                    startContent={<Home className="w-4 h-4" />}
                    className="bg-white/5 text-white/60 hover:text-white"
                >
                    Начать сначала
                </Button>
                <Button
                    color="primary"
                    size="lg"
                    onPress={onRegenerate}
                    startContent={<RefreshCw className="w-4 h-4" />}
                    className="font-bold shadow-lg shadow-primary/20"
                >
                    Генерировать еще раз
                </Button>
            </div>
        </div>
    );
};
