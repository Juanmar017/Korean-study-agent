import type { Flashcard, PronunciationReview, Reading } from '../types';

export interface ChatAPIResponse {
  correccion: string | null;
  respuesta_coreano: string;
  romanizacion?: string;
  traduccion_espanol?: string;
  vocabulario_destacado?: Array<{
    palabra: string;
    romanizacion: string;
    significado: string;
  }>;
  nivel_detectado?: string;
}

export async function sendChatMessage(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
  scenario: string = 'general'
): Promise<ChatAPIResponse> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, scenario }),
  });

  if (!response.ok) {
    throw new Error(`Error en el servicio de chat: ${response.status}`);
  }

  return response.json();
}

export async function reviewPronunciation(
  expectedText: string,
  transcript: string,
  expectedRomanization?: string
): Promise<PronunciationReview> {
  const response = await fetch('/api/pronunciation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expectedText, transcript, expectedRomanization }),
  });

  if (!response.ok) {
    throw new Error(`Error revisando la pronunciación: ${response.status}`);
  }

  return response.json();
}

export async function fetchFlashcards(): Promise<Flashcard[]> {
  const response = await fetch('/api/flashcards');
  if (!response.ok) {
    throw new Error(`Error obteniendo flashcards: ${response.status}`);
  }
  const data = await response.json();
  return data.flashcards || [];
}

export async function generateAdaptiveFlashcards(
  topic: string = 'conversación y errores recientes'
): Promise<Flashcard[]> {
  const response = await fetch('/api/flashcards/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic }),
  });

  if (!response.ok) {
    throw new Error(`Error generando flashcards: ${response.status}`);
  }

  const data = await response.json();
  return data.newCards || [];
}

export async function fetchAdaptiveReading(level: string = 'Principiante'): Promise<Reading> {
  const response = await fetch('/api/readings/adaptive', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level }),
  });

  if (!response.ok) {
    throw new Error(`Error cargando lectura: ${response.status}`);
  }

  return response.json();
}
