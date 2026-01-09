'use client';

import { Card, CardBody } from "@heroui/react";
import Image from "next/image";
import { useQuizStore } from "@/store/useQuizStore";
import { Archetype } from "@/types";
import { motion } from "framer-motion";

const archetypes = [
    {
        id: 'founder' as Archetype,
        title: 'Founder / CEO',
        description: 'Метрики, видение, стратегия и рост бизнеса.',
        image: '/founder-icon-v2.png',
        color: 'from-orange-500 to-red-600',
    },
    {
        id: 'engineer' as Archetype,
        title: 'Engineer / Tech',
        description: 'Стек технологий, алгоритмы, PnL и архитектура.',
        image: '/engineer-icon-v2.png',
        color: 'from-blue-500 to-indigo-600',
    },
    {
        id: 'corporate' as Archetype,
        title: 'Corporate / Manager',
        description: 'Управление командами, бюджеты и процессы.',
        image: '/corporate-icon-v2.png',
        color: 'from-emerald-500 to-teal-600',
    },
];

export const ArchetypeSelector = () => {
    const setArchetype = useQuizStore((state) => state.setArchetype);

    return (
        <div className="flex flex-col gap-6 w-full max-w-4xl px-4">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-4 mb-2 bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                    Кто вы сегодня?
                </h1>
                <p className="text-white/40">Выберите роль, чтобы мы настроили тональность интервью</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {archetypes.map((role, index) => (
                    <motion.div
                        key={role.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -10, transition: { duration: 0.3 } }}
                        transition={{ delay: index * 0.1 }}
                        className="h-full flex justify-center"
                    >
                        <Card
                            isPressable
                            onPress={() => setArchetype(role.id)}
                            className="glass-card hover:border-white/30 hover:bg-white/10 transition-all w-full max-w-[320px] h-[280px] group !overflow-visible shadow-lg hover:shadow-2xl"
                        >
                            <CardBody className="relative p-6 flex flex-col items-center justify-end text-center gap-0 pb-6 !overflow-visible">
                                <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-56 h-56 z-20 drop-shadow-2xl transition-transform group-hover:scale-105 duration-500">
                                    <div
                                        className={`absolute inset-10 opacity-60 blur-3xl rounded-full bg-gradient-to-br ${role.color}`}
                                    />
                                    <Image
                                        src={role.image}
                                        alt={role.title}
                                        fill
                                        className="object-contain relative z-10"
                                    />
                                </div>
                                <div className="relative z-10 mt-auto">
                                    <h3 className="text-xl font-bold text-white mb-4">{role.title}</h3>
                                    <p className="text-sm text-white/50 leading-tight">{role.description}</p>
                                </div>
                            </CardBody>
                        </Card>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};
