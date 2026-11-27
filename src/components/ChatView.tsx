import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Scenario } from '../types';
import {
  Send,
  Volume2,
  Sparkles,
  Coffee,
  UserCheck,
  ShoppingBag,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  BookMarked,
  Lightbulb,
  Mic,
  MicOff,
  CheckCircle2,
  VolumeX,
} from 'lucide-react';
import type { PronunciationReview } from '../types';

interface ChatViewProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, scenarioId: string) => Promise<void>;
  isLoading: boolean;
  onSpeak: (text: string) => void;
  onSpeakSpanish: (text: string) => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onReviewPronunciation: (expectedText: string, transcript: string, expectedRomanization?: string) => Promise<PronunciationReview>;
  onClearChat: () => void;
}

type SpeechRecognitionResultEvent = Event & {
  results: { [index: number]: { [index: number]: { transcript: string } } };
};

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const SCENARIOS: Scenario[] = [
  {
    id: 'general',
    name: 'Diálogo Libre',
    koreanName: '자유 대화',
    icon: 'chat',
    description: 'Conversación abierta para practicar cualquier tema cotidiano.',
    starterPrompt: '안녕하세요! 한국어 공부를 시작하고 싶어요.',
  },
  {
    id: 'cafe',
    name: 'Cafetería en Seúl',
    koreanName: '카페 주문',
    icon: 'coffee',
    description: 'Aprende a ordenar café, postres y pedir la cuenta.',
    starterPrompt: '안녕하세요! 아이스 아메리카노 한 잔 주세요.',
  },
  {
    id: 'presentacion',
    name: 'Presentación Personal',
    koreanName: '자기소개',
    icon: 'user',
    description: 'Preséntate, menciona tu país, profesión y pasatiempos.',
    starterPrompt: '안녕하세요! 처음 뵙겠습니다. 저는 학생이에요.',
  },
  {
    id: 'compras',
    name: 'Compras en Myeongdong',
    koreanName: '쇼핑하기',
    icon: 'shop',
    description: 'Pregunta precios, tallas y pide descuentos en tiendas.',
    starterPrompt: '이 옷 얼마예요? 다른 색상도 있어요?',
  },
];

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  onSendMessage,
  isLoading,
  onSpeak,
  onSpeakSpanish,
  voiceEnabled,
  onToggleVoice,
  onReviewPronunciation,
  onClearChat,
}) => {
  const [inputText, setInputText] = useState('');
  const [selectedScenario, setSelectedScenario] = useState<string>('general');
  const [expandedDetails, setExpandedDetails] = useState<Record<string, boolean>>({});
  const [recordingMessageId, setRecordingMessageId] = useState<string | null>(null);
  const [reviewingMessageId, setReviewingMessageId] = useState<string | null>(null);
  const [pronunciationReviews, setPronunciationReviews] = useState<Record<string, PronunciationReview>>({});
  const [isDictating, setIsDictating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const textToSend = inputText;
    setInputText('');
    await onSendMessage(textToSend, selectedScenario);
  };

  const toggleDetails = (msgId: string) => {
    setExpandedDetails((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  const handleQuickPrompt = (prompt: string) => {
    setInputText(prompt);
  };

  const handlePronunciation = (messageId: string, expectedText: string, expectedRomanization?: string) => {
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      alert('Tu navegador no permite reconocer voz. Puedes usar Chrome o Edge para practicar con el micrófono.');
      return;
    }

    const recognition = new Recognition();
    recognition.lang = 'ko-KR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setRecordingMessageId(messageId);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      setRecordingMessageId(null);
      setReviewingMessageId(messageId);
      void onReviewPronunciation(expectedText, transcript, expectedRomanization)
        .then((review) => setPronunciationReviews((prev) => ({ ...prev, [messageId]: review })))
        .catch(() => alert('No se pudo revisar la pronunciación. Intenta de nuevo.'))
        .finally(() => setReviewingMessageId(null));
    };
    recognition.onerror = () => setRecordingMessageId(null);
    recognition.onend = () => setRecordingMessageId(null);
    recognition.start();
  };

  const handleDictation = () => {
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      alert('Tu navegador no permite dictado por voz. Puedes usar Chrome o Edge.');
      return;
    }

    const recognition = new Recognition();
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setIsDictating(true);
    recognition.onresult = (event) => {
      setInputText(event.results[0][0].transcript.trim());
      setIsDictating(false);
    };
    recognition.onerror = () => setIsDictating(false);
    recognition.onend = () => setIsDictating(false);
    recognition.start();
  };

  const getScenarioIcon = (type: string) => {
    switch (type) {
      case 'coffee':
        return <Coffee className="w-3.5 h-3.5" />;
      case 'user':
        return <UserCheck className="w-3.5 h-3.5" />;
      case 'shop':
        return <ShoppingBag className="w-3.5 h-3.5" />;
      default:
        return <MessageCircle className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="chat-shell flex flex-col h-[calc(100vh-140px)] min-h-[560px] max-w-5xl mx-auto w-full rounded-3xl overflow-hidden shadow-xl">
      
      {/* Top Scenario Strip & Clear Button */}
      <div className="chat-toolbar p-3.5 sm:px-6 sm:py-4 border-b flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 shrink-0 mr-1 hidden sm:inline">
            Escenario:
          </span>
          {SCENARIOS.map((sc) => {
            const isSelected = selectedScenario === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => setSelectedScenario(sc.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                  isSelected
                    ? 'bg-[#214f59] border-[#214f59] text-white'
                    : 'bg-transparent border-[#d8cfc2] text-[#718096] hover:text-[#214f59] hover:border-[#214f59]'
                }`}
                title={sc.description}
              >
                {getScenarioIcon(sc.icon)}
                <span>{sc.name}</span>
                <span className="text-[10px] opacity-75 font-normal font-hangul">({sc.koreanName})</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={onClearChat}
          className="flex items-center gap-1 text-xs text-[#718096] hover:text-[#214f59] px-2.5 py-1 rounded-lg border border-[#d8cfc2] hover:bg-white transition-colors ml-auto"
          title="Reiniciar conversación"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden xs:inline">Reiniciar</span>
        </button>
        <button
          onClick={onToggleVoice}
          className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border transition-colors ml-auto ${
            voiceEnabled
              ? 'text-[#214f59] border-[#214f59]/30 bg-[#214f59]/10'
              : 'text-[#718096] border-[#d8cfc2]'
          }`}
          title={voiceEnabled ? 'Silenciar respuestas habladas del tutor' : 'Activar respuestas habladas del tutor'}
        >
          {voiceEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
          <span>{voiceEnabled ? 'Tutor habla' : 'Tutor silenciado'}</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="chat-messages flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isDetailsOpen = !!expandedDetails[msg.id];

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end items-end gap-2.5 group">
                <div className="flex flex-col items-end max-w-[85%] sm:max-w-[70%]">
                  <div className="px-4 py-3 rounded-2xl rounded-br-xs bg-[#214f59] text-white shadow-md text-sm sm:text-base leading-relaxed break-words font-medium">
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 mr-1">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            );
          }

          // AI Tutor message
          return (
            <div key={msg.id} className="flex justify-start items-start gap-3 group">
              {/* Tutor Avatar */}
              <div className="w-9 h-9 rounded-xl bg-[#d77a61] p-0.5 shrink-0 mt-0.5">
                <div className="w-full h-full bg-[#fffaf3] rounded-[10px] flex items-center justify-center font-hangul font-bold text-xs text-[#214f59]">
                  선생
                </div>
              </div>

              <div className="flex flex-col items-start max-w-[92%] sm:max-w-[78%] space-y-2.5">
                
                {/* 💡 DESTACADO: Caja de Corrección Gramatical en Amarillo/Verde */}
                {msg.correccion && (
                  <div className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-emerald-500/10 border-2 border-amber-500/50 shadow-glow-amber text-amber-200 text-xs sm:text-sm animate-fadeIn">
                    <div className="flex items-start gap-2">
                      <div className="p-1 rounded-lg bg-amber-500/20 text-amber-300 shrink-0 mt-0.5">
                        <Lightbulb className="w-4 h-4" />
                      </div>
                      <div className="flex-1 font-medium leading-relaxed">
                        {msg.correccion}
                      </div>
                    </div>
                  </div>
                )}

                {/* WhatsApp-style spoken conversation with optional Korean practice */}
                <div className="w-full space-y-2.5">
                  
                  {/* Top Bar with Speaker TTS */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-indigo-400" />
                      K-Study Tutor
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onSpeakSpanish(msg.traduccion_espanol || msg.text)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#d77a61]/10 hover:bg-[#d77a61] text-[#a95342] hover:text-white border border-[#d77a61]/40 text-xs font-semibold transition-all duration-200"
                        title="Escuchar la respuesta del tutor en español"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Hablar</span>
                      </button>
                      <button
                        onClick={() => onSpeak(msg.respuesta_coreano || msg.text)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#214f59]/10 hover:bg-[#214f59] text-[#214f59] hover:text-white border border-[#214f59]/30 text-xs font-semibold transition-all duration-200"
                        title="Escuchar pronunciación correcta"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Modelo</span>
                      </button>
                      <button
                        onClick={() => handlePronunciation(msg.id, msg.respuesta_coreano || msg.text, msg.romanizacion)}
                        disabled={recordingMessageId === msg.id || reviewingMessageId === msg.id}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#d77a61]/10 hover:bg-[#d77a61] text-[#a95342] hover:text-white border border-[#d77a61]/40 text-xs font-semibold transition-all duration-200 disabled:opacity-60"
                        title="Habla la frase para que el agente revise tu pronunciación"
                      >
                        {recordingMessageId === msg.id ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                        <span>{recordingMessageId === msg.id ? 'Escuchando...' : reviewingMessageId === msg.id ? 'Revisando...' : 'Practicar'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="px-4 py-3.5 rounded-2xl rounded-tl-xs bg-[#f7f2e9] border border-[#d8cfc2] text-[#243746] shadow-sm text-sm sm:text-base leading-relaxed">
                    {msg.traduccion_espanol || msg.text}
                  </div>

                  <div className="p-3 rounded-xl bg-[#214f59]/5 border border-[#214f59]/15 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#214f59]">Frase en coreano para practicar</div>
                    <div className="text-base sm:text-lg font-bold text-[#214f59] tracking-normal font-hangul leading-relaxed">
                      {msg.respuesta_coreano || msg.text}
                    </div>
                  </div>

                  {pronunciationReviews[msg.id] && (
                    <div className="p-3 rounded-xl bg-emerald-50/10 border border-emerald-400/40 space-y-1.5 text-xs animate-fadeIn">
                      <div className="flex items-center gap-1.5 text-emerald-300 font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Revisión de pronunciación</div>
                      <div className="text-slate-300">Detectado: <span className="font-hangul text-white">{pronunciationReviews[msg.id].transcripcion}</span></div>
                      <div className="text-slate-200">{pronunciationReviews[msg.id].evaluacion}</div>
                      <div className="text-emerald-200">Pronunciación correcta: <span className="italic">{pronunciationReviews[msg.id].pronunciacion_correcta}</span></div>
                    </div>
                  )}

                  {/* Highlighted Vocabulary Tags if provided */}
                  {msg.vocabulario_destacado && msg.vocabulario_destacado.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {msg.vocabulario_destacado.map((voc, idx) => (
                        <div
                          key={idx}
                          className="group/voc relative inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0b0f19] border border-indigo-500/30 text-indigo-300 text-xs font-hangul cursor-help"
                        >
                          <BookMarked className="w-3 h-3 text-indigo-400" />
                          <span className="font-bold">{voc.palabra}</span>
                          <span className="text-[10px] text-slate-400">({voc.romanizacion})</span>
                          <span className="text-slate-500">:</span>
                          <span className="text-slate-300 text-[11px]">{voc.significado}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Romanization and Spanish Translation Accordion */}
                  {(msg.romanizacion || msg.traduccion_espanol) && (
                    <div className="pt-2 border-t border-slate-800/80">
                      <button
                        onClick={() => toggleDetails(msg.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-300 transition-colors"
                      >
                        {isDetailsOpen ? (
                          <>
                            <ChevronUp className="w-3.5 h-3.5" />
                            <span>Ocultar romanización y traducción</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-3.5 h-3.5" />
                            <span>Ver pronunciación y traducción en español</span>
                          </>
                        )}
                      </button>

                      {isDetailsOpen && (
                        <div className="mt-2.5 p-3 rounded-xl bg-[#0b0f19] border border-slate-800 space-y-1.5 text-xs animate-fadeIn">
                          {msg.romanizacion && (
                            <div>
                              <span className="text-slate-500 font-semibold">Pronunciación: </span>
                              <span className="text-indigo-300 italic">{msg.romanizacion}</span>
                            </div>
                          )}
                          {msg.traduccion_espanol && (
                            <div>
                              <span className="text-slate-500 font-semibold">Traducción: </span>
                              <span className="text-slate-200">{msg.traduccion_espanol}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                </div>

                <span className="text-[10px] text-slate-500 ml-1">
                  {msg.timestamp}
                </span>

              </div>
            </div>
          );
        })}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-xs font-hangul text-indigo-300">
              선생
            </div>
            <div className="p-4 rounded-2xl bg-[#141b2c] border border-slate-800 flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]" />
              <span className="ml-1 font-medium">K-Study Agent analizando tu gramática...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Prompts */}
      <div className="px-4 py-2 bg-[#f7f2e9] border-t border-[#d8cfc2] flex items-center gap-2 overflow-x-auto scrollbar-none text-xs">
        <span className="text-[#718096] font-semibold shrink-0">Sugerencias:</span>
        <button
          onClick={() => handleQuickPrompt('안녕하세요! 오늘 날씨가 어때요?')}
          className="px-2.5 py-1 rounded-lg bg-[#fffaf3] hover:bg-[#214f59]/10 hover:text-[#214f59] text-[#526574] border border-[#d8cfc2] transition-colors whitespace-nowrap font-hangul"
        >
          안녕하세요! 오늘 날씨가 어때요?
        </button>
        <button
          onClick={() => handleQuickPrompt('나 사과 먹다')}
          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors whitespace-nowrap font-hangul"
          title="Prueba de error: verbo en infinitivo sin conjugar y sin partículas para ver la corrección"
        >
          ⚡ Probar error: "나 사과 먹다"
        </button>
        <button
          onClick={() => handleQuickPrompt('카페에 커피를 마셔요')}
          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors whitespace-nowrap font-hangul"
          title="Prueba de error: partícula 에 vs 에서 en lugar de acción"
        >
          ⚡ Probar error: "카페에 커피를 마셔요"
        </button>
        <button
          onClick={() => handleQuickPrompt('아이스 아메리카노 한 잔 주세요.')}
          className="px-2.5 py-1 rounded-lg bg-[#fffaf3] hover:bg-[#214f59]/10 hover:text-[#214f59] text-[#526574] border border-[#d8cfc2] transition-colors whitespace-nowrap font-hangul"
        >
          아이스 아메리카노 한 잔 주세요.
        </button>
      </div>

      {/* Input Message Form */}
      <form onSubmit={handleSubmit} className="p-3 sm:p-4 bg-[#f7f2e9] border-t border-[#d8cfc2] flex items-center gap-2 sm:gap-3">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Escribe en español o coreano; el tutor te acompaña..."
          disabled={isLoading}
          className="flex-1 bg-[#fffaf3] border border-[#d8cfc2] rounded-2xl px-4 py-3 text-sm text-[#243746] placeholder-[#8b98a5] focus:outline-none focus:border-[#214f59] focus:ring-1 focus:ring-[#214f59]/20 transition-all font-hangul"
        />

        <button
          type="button"
          onClick={handleDictation}
          disabled={isLoading || isDictating}
          className="p-3 rounded-2xl border border-[#d8cfc2] text-[#214f59] hover:bg-[#214f59]/10 transition-colors disabled:opacity-50 shrink-0"
          title={isDictating ? 'Escuchando tu mensaje en español' : 'Dictar mensaje en español'}
        >
          {isDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="px-5 py-3 rounded-2xl bg-[#d77a61] hover:bg-[#bd624f] text-white font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Enviar</span>
        </button>
      </form>

    </div>
  );
};
