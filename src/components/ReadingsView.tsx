import React, { useState } from 'react';
import type { Reading, UserLevel } from '../types';
import {
  Volume2,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

interface ReadingsViewProps {
  userLevel: UserLevel;
  reading: Reading | null;
  isLoading: boolean;
  onSelectLevel: (level: UserLevel) => void;
  onSpeak: (text: string) => void;
}

export const ReadingsView: React.FC<ReadingsViewProps> = ({
  userLevel,
  reading,
  isLoading,
  onSelectLevel,
  onSpeak,
}) => {
  const [showTranslation, setShowTranslation] = useState(false);
  const [showRomanization, setShowRomanization] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  const handleSelectAnswer = (qIndex: number, optIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIndex]: optIndex,
    }));
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      
      {/* Level Selection Bar */}
      <div className="p-4 rounded-2xl bg-[#141b2c] border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <span className="text-sm font-bold text-white">Nivel de Lectura Adaptativo:</span>
        </div>

        <div className="flex items-center gap-2">
          {(['Principiante', 'Intermedio', 'Avanzado'] as UserLevel[]).map((lvl) => (
            <button
              key={lvl}
              onClick={() => {
                onSelectLevel(lvl);
                setSelectedAnswers({});
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                userLevel === lvl
                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-glow-indigo'
                  : 'bg-[#0b0f19] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {isLoading || !reading ? (
        <div className="p-16 text-center text-slate-400 bg-[#121826] rounded-3xl border border-slate-800">
          <Sparkles className="w-8 h-8 mx-auto mb-2 text-indigo-400 animate-spin" />
          <span>Adaptando lectura para nivel {userLevel}...</span>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Main Reading Card */}
          <article className="p-6 sm:p-8 rounded-3xl bg-[#121826] border border-slate-800 shadow-2xl space-y-6">
            
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block mb-1">
                  {reading.level}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white font-hangul">
                  {reading.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSpeak(reading.hangulText)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-bold transition-colors"
                  title="Escuchar narración completa en coreano"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Escuchar Lectura</span>
                </button>
              </div>
            </div>

            {/* Korean Text in High Legibility */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0b0f19] border border-slate-800/80 leading-loose text-base sm:text-lg font-medium text-slate-100 font-hangul tracking-normal">
              {reading.hangulText}
            </div>

            {/* Toggle Buttons for Assistance */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setShowRomanization(!showRomanization)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                {showRomanization ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showRomanization ? 'Ocultar Romanización' : 'Ver Romanización'}</span>
              </button>

              <button
                onClick={() => setShowTranslation(!showTranslation)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showTranslation ? 'Ocultar Traducción' : 'Ver Traducción al Español'}</span>
              </button>
            </div>

            {/* Collapsible Romanization Box */}
            {showRomanization && (
              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 text-xs text-indigo-300 italic leading-relaxed animate-fadeIn">
                <strong>Romanización:</strong> {reading.romanization}
              </div>
            )}

            {/* Collapsible Spanish Translation Box */}
            {showTranslation && (
              <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed animate-fadeIn">
                <strong>Traducción:</strong> {reading.spanishTranslation}
              </div>
            )}

            {/* Vocabulary Highlight Section */}
            <div className="pt-4 border-t border-slate-800">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <span>Vocabulario Clave de la Lectura</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {reading.vocabulary.map((voc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-[#141b2c] border border-slate-800/80 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-sm text-white font-hangul mr-1.5">
                        {voc.word}
                      </span>
                      <span className="text-[11px] text-indigo-400 italic">
                        ({voc.romanization})
                      </span>
                      <div className="text-xs text-slate-300 mt-0.5">{voc.meaning}</div>
                    </div>
                    <button
                      onClick={() => onSpeak(voc.word)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-slate-800"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </article>

          {/* Interactive Comprehension Quiz */}
          <div className="p-6 sm:p-8 rounded-3xl bg-[#121826] border border-slate-800 shadow-2xl space-y-6">
            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-400" />
              <span>Preguntas de Comprensión Lectora</span>
            </h3>

            <div className="space-y-6">
              {reading.questions.map((q, qIdx) => {
                const userChoice = selectedAnswers[qIdx];
                const hasAnswered = userChoice !== undefined;
                const isCorrect = userChoice === q.correctIndex;

                return (
                  <div
                    key={qIdx}
                    className="p-4 sm:p-5 rounded-2xl bg-[#141b2c] border border-slate-800/90 space-y-3"
                  >
                    <div className="font-bold text-sm sm:text-base text-slate-200">
                      {qIdx + 1}. {q.question}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        let btnStyle =
                          'bg-[#0b0f19] border-slate-700/80 text-slate-300 hover:border-indigo-500';

                        if (hasAnswered) {
                          if (optIdx === q.correctIndex) {
                            btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold';
                          } else if (optIdx === userChoice) {
                            btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 font-bold';
                          } else {
                            btnStyle = 'bg-[#0b0f19] border-slate-800 text-slate-500 opacity-60';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={hasAnswered}
                            onClick={() => handleSelectAnswer(qIdx, optIdx)}
                            className={`p-3 rounded-xl text-xs sm:text-sm text-left border transition-all flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {hasAnswered && optIdx === q.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />
                            )}
                            {hasAnswered && optIdx === userChoice && !isCorrect && (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0 ml-2" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {hasAnswered && (
                      <div
                        className={`p-3 rounded-xl text-xs leading-relaxed animate-fadeIn ${
                          isCorrect
                            ? 'bg-emerald-950/30 border border-emerald-500/40 text-emerald-300'
                            : 'bg-rose-950/30 border border-rose-500/40 text-rose-300'
                        }`}
                      >
                        <strong>{isCorrect ? '¡Correcto!' : 'Incorrecto.'}</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
