export type Archetype = 'founder' | 'engineer' | 'corporate' | null;

export interface QuizData {
    archetype: Archetype;
    frame: string;
    weight: string[];
    vector: string;
    filter: string;
    anchor: string;
}

export interface Generation {
    id: string;
    text: string;
    style: 'legend' | 'pitch' | 'networker';
}

export type QuizStep = 'archetype' | 'frame' | 'weight' | 'vector' | 'filter' | 'anchor' | 'generation';
