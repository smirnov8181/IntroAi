import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QuizData, QuizStep, Archetype } from '../types';

interface QuizState {
    step: QuizStep;
    data: QuizData;
    setStep: (step: QuizStep) => void;
    setArchetype: (archetype: Archetype) => void;
    updateData: (field: keyof QuizData, value: any) => void;
    reset: () => void;
}

const initialData: QuizData = {
    archetype: null,
    frame: '',
    weight: { fact: '', price: '' },
    vector: { focus: '', constraints: '' },
    filter: '',
    anchor: '',
};

export const useQuizStore = create<QuizState>()(
    persist(
        (set) => ({
            step: 'archetype',
            data: initialData,
            setStep: (step) => set({ step }),
            setArchetype: (archetype) => set((state) => ({
                data: { ...state.data, archetype },
                step: 'frame'
            })),
            updateData: (field, value) => set((state) => ({
                data: { ...state.data, [field]: value }
            })),
            reset: () => set({ step: 'archetype', data: initialData }),
        }),
        {
            name: 'intro-ai-quiz-storage',
        }
    )
);
