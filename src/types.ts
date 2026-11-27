export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  correccion?: string | null;
  respuesta_coreano?: string;
  romanizacion?: string;
  traduccion_espanol?: string;
  vocabulario_destacado?: Array<{
    palabra: string;
    romanizacion: string;
    significado: string;
  }>;
  timestamp: string;
}

export interface PronunciationReview {
  transcripcion: string;
  evaluacion: string;
  pronunciacion_correcta: string;
  frase_correcta: string;
}

export interface Flashcard {
  id: string;
  hangul: string;
  romanization: string;
  spanish: string;
  category: 'Saludos' | 'Restaurante' | 'Verbos' | 'Cotidiano' | 'Gramática' | 'Emergencia';
  level: 'Principiante' | 'Intermedio' | 'Avanzado';
  exampleKorean: string;
  exampleSpanish: string;
  notes?: string;
  mastery: 'learning' | 'reviewing' | 'mastered';
}

export interface ReadingQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Reading {
  id: string;
  title: string;
  level: string;
  hangulText: string;
  romanization: string;
  spanishTranslation: string;
  vocabulary: Array<{
    word: string;
    romanization: string;
    meaning: string;
  }>;
  questions: ReadingQuestion[];
}

export interface Scenario {
  id: string;
  name: string;
  koreanName: string;
  icon: string;
  description: string;
  starterPrompt: string;
}

export type AppView = 'chat' | 'flashcards' | 'readings';
export type UserLevel = 'Principiante' | 'Intermedio' | 'Avanzado';
