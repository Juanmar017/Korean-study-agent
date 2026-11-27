import React, { useState, useEffect, useCallback } from 'react';
import type { AppView, UserLevel, ChatMessage, Flashcard, Reading } from './types';
import {
  sendChatMessage,
  reviewPronunciation,
  fetchFlashcards,
  generateAdaptiveFlashcards,
  fetchAdaptiveReading,
} from './services/api';
import { Navbar } from './components/Navbar';
import { ChatView } from './components/ChatView';
import { FlashcardsView } from './components/FlashcardsView';
import { ReadingsView } from './components/ReadingsView';

const STORAGE_FLASHCARDS_KEY = 'kstudy_flashcards_v1';
const STORAGE_CHAT_KEY = 'kstudy_chat_history_v1';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [userLevel, setUserLevel] = useState<UserLevel>('Principiante');

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CHAT_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error cargando historial de chat:', e);
    }

    return [
      {
        id: 'msg-welcome',
        sender: 'ai',
        text: 'Hola, soy tu tutor de K-Study. Practiquemos coreano con calma. ¿Cómo ha sido tu día?',
        respuesta_coreano: '안녕하세요! 저는 K-Study Agent예요. 한국어로 대화해 볼까요? 오늘 어떤 하루를 보내셨어요?',
        romanizacion: 'Annyeonghaseyo! Jeoneun K-Study Agentyeyo. Hangugeoro daehwahae bolkkayo? Oneul eotteon harureul bonaesyeosseoyo?',
        traduccion_espanol: '¡Hola! Soy K-Study Agent. ¿Conversamos en coreano? ¿Qué tal ha sido tu día hoy?',
        correccion: null,
        vocabulario_destacado: [
          { palabra: '대화하다', romanizacion: 'daehwahada', significado: 'conversar / dialogar' },
          { palabra: '보내다', romanizacion: 'bonaeda', significado: 'pasar (tiempo) / enviar' },
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];
  });

  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Flashcards State
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [isGeneratingCards, setIsGeneratingCards] = useState(false);

  // Readings State
  const [currentReading, setCurrentReading] = useState<Reading | null>(null);
  const [isLoadingReading, setIsLoadingReading] = useState(false);

  // Persist chat in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHAT_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error('Error guardando historial de chat:', e);
    }
  }, [messages]);

  // Load flashcards on mount
  useEffect(() => {
    const loadCards = async () => {
      try {
        const saved = localStorage.getItem(STORAGE_FLASHCARDS_KEY);
        if (saved) {
          setFlashcards(JSON.parse(saved));
          return;
        }
      } catch (e) {
        console.error('Error cargando flashcards guardadas:', e);
      }

      try {
        const initial = await fetchFlashcards();
        setFlashcards(initial);
        localStorage.setItem(STORAGE_FLASHCARDS_KEY, JSON.stringify(initial));
      } catch (e) {
        console.error('Error obteniendo flashcards del servidor:', e);
      }
    };

    loadCards();
  }, []);

  // Load adaptive reading when level changes or on mount
  const loadReading = useCallback(async (level: UserLevel) => {
    setIsLoadingReading(true);
    try {
      const readingData = await fetchAdaptiveReading(level);
      setCurrentReading(readingData);
    } catch (e) {
      console.error('Error cargando lectura:', e);
    } finally {
      setIsLoadingReading(false);
    }
  }, []);

  useEffect(() => {
    loadReading(userLevel);
  }, [userLevel, loadReading]);

  // Native Korean Speech Synthesis (Web Speech API)
  const speakKorean = (text: string) => {
    if (!('speechSynthesis' in window)) {
      alert('Tu navegador no soporta síntesis de voz Web Speech.');
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/💡.*?Consejo.*?:/gi, '').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9; // Slightly slower for language learners

    const voices = window.speechSynthesis.getVoices();
    const koreanVoice = voices.find((v) => v.lang.startsWith('ko') || v.lang.includes('KR'));
    if (koreanVoice) {
      utterance.voice = koreanVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const speakSpanish = (text: string) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = 'es-ES';
    utterance.rate = 1;
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice = voices.find((voice) => voice.lang.startsWith('es'));
    if (spanishVoice) utterance.voice = spanishVoice;
    window.speechSynthesis.speak(utterance);
  };

  // Chat message sender
  const handleSendMessage = async (userText: string, scenarioId: string) => {
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoadingChat(true);

    try {
      // Build history for API
      const history = messages.slice(-8).map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.sender === 'user' ? m.text : m.respuesta_coreano || m.text,
      }));

      const aiResponse = await sendChatMessage(userText, history, scenarioId);

      const aiMsg: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        sender: 'ai',
        text: aiResponse.traduccion_espanol || aiResponse.respuesta_coreano,
        respuesta_coreano: aiResponse.respuesta_coreano,
        correccion: aiResponse.correccion,
        romanizacion: aiResponse.romanizacion,
        traduccion_espanol: aiResponse.traduccion_espanol,
        vocabulario_destacado: aiResponse.vocabulario_destacado,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      if (voiceEnabled && aiResponse.traduccion_espanol) {
        speakSpanish(aiResponse.traduccion_espanol);
      }
    } catch (e) {
      console.error('Error al enviar mensaje:', e);
      const errorMsg: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        sender: 'ai',
        text: 'Disculpa, ocurrió un error temporal. Intenta enviar el mensaje de nuevo.',
        traduccion_espanol: 'Disculpa, ocurrió un error temporal. Intenta enviar el mensaje de nuevo.',
        correccion: null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleReviewPronunciation = (expectedText: string, transcript: string, expectedRomanization?: string) =>
    reviewPronunciation(expectedText, transcript, expectedRomanization);

  // Clear chat
  const handleClearChat = () => {
    localStorage.removeItem(STORAGE_CHAT_KEY);
    setMessages([
      {
        id: 'msg-welcome-reset',
        sender: 'ai',
        text: 'Hola, comenzamos una conversación nueva. ¿Qué te gustaría practicar?',
        respuesta_coreano: '안녕하세요! 대화를 새로 시작해요. 어떤 이야기를 나누고 싶으세요?',
        romanizacion: 'Annyeonghaseyo! Daehwareul saero sijakhaeyo. Eotteon iyagireul nanugo sipeuseyo?',
        traduccion_espanol: '¡Hola! Comencemos una nueva conversación. ¿De qué te gustaría hablar?',
        correccion: null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  // Flashcards mastery update
  const handleUpdateMastery = (cardId: string, mastery: 'learning' | 'reviewing' | 'mastered') => {
    setFlashcards((prev) => {
      const updated = prev.map((card) =>
        card.id === cardId ? { ...card, mastery } : card
      );
      localStorage.setItem(STORAGE_FLASHCARDS_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Generate flashcards from mistakes
  const handleGenerateFlashcards = async () => {
    setIsGeneratingCards(true);
    try {
      const newCards = await generateAdaptiveFlashcards('diálogo y correcciones recientes');
      setFlashcards((prev) => {
        const existingIds = new Set(prev.map((c) => c.id));
        const filteredNew = newCards.filter((c) => !existingIds.has(c.id));
        const updated = [...filteredNew, ...prev];
        localStorage.setItem(STORAGE_FLASHCARDS_KEY, JSON.stringify(updated));
        return updated;
      });
      alert(`¡Se han añadido ${newCards.length} nuevas flashcards adaptativas a tu mazo!`);
    } catch (e) {
      console.error('Error generando tarjetas:', e);
      alert('Hubo un problema al generar las flashcards.');
    } finally {
      setIsGeneratingCards(false);
    }
  };

  return (
    <div className="app-shell min-h-screen flex flex-col text-slate-800 selection:bg-[#d77a61] selection:text-white">
      {/* Top Header */}
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        userLevel={userLevel}
        onSelectLevel={setUserLevel}
        flashcardsCount={flashcards.length}
      />

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeView === 'chat' && (
          <ChatView
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoadingChat}
            onSpeak={speakKorean}
            onSpeakSpanish={speakSpanish}
            voiceEnabled={voiceEnabled}
            onToggleVoice={() => {
              setVoiceEnabled((enabled) => {
                if (enabled) window.speechSynthesis.cancel();
                return !enabled;
              });
            }}
            onReviewPronunciation={handleReviewPronunciation}
            onClearChat={handleClearChat}
          />
        )}

        {activeView === 'flashcards' && (
          <FlashcardsView
            flashcards={flashcards}
            onUpdateMastery={handleUpdateMastery}
            onGenerateFromMistakes={handleGenerateFlashcards}
            isGenerating={isGeneratingCards}
            onSpeak={speakKorean}
          />
        )}

        {activeView === 'readings' && (
          <ReadingsView
            userLevel={userLevel}
            reading={currentReading}
            isLoading={isLoadingReading}
            onSelectLevel={setUserLevel}
            onSpeak={speakKorean}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-[#d8cfc2] bg-[#f7f2e9] text-center text-xs text-[#718096]">
        <p>K-Study Agent © {new Date().getFullYear()} — Plataforma Autónoma de Coreano impulsada por IA.</p>
      </footer>
    </div>
  );
};

export default App;
