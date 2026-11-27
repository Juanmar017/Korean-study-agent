import React, { useState } from 'react';
import type { Flashcard } from '../types';
import {
  Volume2,
  RotateCw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  LayoutGrid,
  Maximize2,
} from 'lucide-react';

interface FlashcardsViewProps {
  flashcards: Flashcard[];
  onUpdateMastery: (cardId: string, mastery: 'learning' | 'reviewing' | 'mastered') => void;
  onGenerateFromMistakes: () => Promise<void>;
  isGenerating: boolean;
  onSpeak: (text: string) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  flashcards,
  onUpdateMastery,
  onGenerateFromMistakes,
  isGenerating,
  onSpeak,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [viewMode, setViewMode] = useState<'study' | 'grid'>('study');

  const categories = ['Todas', 'Saludos', 'Restaurante', 'Verbos', 'Cotidiano', 'Gramática'];

  const filteredCards = flashcards.filter((card) => {
    if (selectedCategory === 'Todas') return true;
    return card.category === selectedCategory;
  });

  const currentCard = filteredCards[currentIndex] || filteredCards[0];

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    const randomIdx = Math.floor(Math.random() * filteredCards.length);
    setCurrentIndex(randomIdx);
  };

  // Stats
  const masteredCount = flashcards.filter((c) => c.mastery === 'mastered').length;
  const reviewingCount = flashcards.filter((c) => c.mastery === 'reviewing').length;
  const learningCount = flashcards.filter((c) => c.mastery === 'learning').length;

  return (
    <div className="max-w-4xl mx-auto w-full space-y-6">
      
      {/* Top Banner: Auto-Generate Flashcards via AI */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-slate-900 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-indigo-400 font-extrabold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Generador Adaptativo Inteligente</span>
          </div>
          <h3 className="text-lg font-black text-white font-sans">
            ¿Quieres tarjetas de tus temas más difíciles?
          </h3>
          <p className="text-xs text-slate-300 max-w-lg">
            El agente analiza los errores y partículas del chat para generar automáticamente flashcards de refuerzo personalizadas.
          </p>
        </div>

        <button
          onClick={onGenerateFromMistakes}
          disabled={isGenerating}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs sm:text-sm shadow-glow-indigo transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isGenerating ? 'Generando tarjetas con IA...' : 'Generar Flashcards con IA'}</span>
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#141b2c] border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="text-xs text-slate-400 font-semibold">Por Aprender</span>
          </div>
          <span className="text-base font-black text-white">{learningCount}</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141b2c] border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-xs text-slate-400 font-semibold">En Repaso</span>
          </div>
          <span className="text-base font-black text-white">{reviewingCount}</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#141b2c] border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-xs text-slate-400 font-semibold">Dominadas</span>
          </div>
          <span className="text-base font-black text-white">{masteredCount}</span>
        </div>
      </div>

      {/* Filter and Mode Toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none max-w-full py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentIndex(0);
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border ${
                selectedCategory === cat
                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-glow-indigo'
                  : 'bg-[#141b2c] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 bg-[#141b2c] p-1 rounded-xl border border-slate-800 shrink-0">
          <button
            onClick={() => setViewMode('study')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
              viewMode === 'study'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Modo Estudio 3D"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span className="text-[11px]">Estudio</span>
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${
              viewMode === 'grid'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Ver Todas en Cuadrícula"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="text-[11px]">Todas</span>
          </button>
        </div>
      </div>

      {/* Main Flashcard Practice View */}
      {viewMode === 'study' ? (
        currentCard ? (
          <div className="flex flex-col items-center space-y-5">
            
            {/* Progress indicator */}
            <div className="text-xs font-bold text-slate-400">
              Tarjeta {currentIndex + 1} de {filteredCards.length}
            </div>

            {/* 3D Flip Card Container */}
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className="w-full max-w-lg aspect-[16/10] sm:aspect-[16/9] perspective-1000 cursor-pointer select-none"
            >
              <div
                className={`relative w-full h-full duration-500 preserve-3d transition-transform ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                
                {/* FRONT SIDE */}
                <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#121826] via-[#141b2c] to-[#0f1420] border-2 border-indigo-500/30 shadow-2xl flex flex-col justify-between items-center text-center">
                  
                  {/* Card Header */}
                  <div className="w-full flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {currentCard.category}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(currentCard.hangul);
                      }}
                      className="p-2 rounded-full bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 transition-colors"
                      title="Escuchar pronunciación nativa"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Central Hangul Word */}
                  <div className="space-y-2">
                    <div className="text-3xl sm:text-5xl font-black text-white tracking-normal font-hangul drop-shadow-md">
                      {currentCard.hangul}
                    </div>
                    <div className="text-sm font-semibold text-indigo-300/80 italic">
                      {currentCard.romanization}
                    </div>
                  </div>

                  {/* Card Footer Hint */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Toca la tarjeta para ver significado y ejemplo</span>
                  </div>

                </div>

                {/* BACK SIDE */}
                <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#141b2c] via-[#121826] to-[#0f1420] border-2 border-purple-500/40 shadow-2xl flex flex-col justify-between text-left">
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-400">
                        {currentCard.hangul} ({currentCard.romanization})
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeak(currentCard.exampleKorean);
                        }}
                        className="p-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white transition-colors"
                        title="Escuchar oración de ejemplo"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Spanish Translation */}
                    <div className="text-xl sm:text-2xl font-black text-white">
                      {currentCard.spanish}
                    </div>

                    {/* Example Sentence */}
                    <div className="p-3 rounded-xl bg-[#0b0f19] border border-slate-800 space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-slate-200 font-hangul">
                        {currentCard.exampleKorean}
                      </div>
                      <div className="text-xs text-slate-400">
                        {currentCard.exampleSpanish}
                      </div>
                    </div>

                    {currentCard.notes && (
                      <p className="text-[11px] text-amber-300/90 italic">
                        💡 {currentCard.notes}
                      </p>
                    )}
                  </div>

                  {/* Mastery Actions */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2"
                  >
                    <button
                      onClick={() => onUpdateMastery(currentCard.id, 'learning')}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        currentCard.mastery === 'learning'
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300'
                      }`}
                    >
                      Por aprender
                    </button>
                    <button
                      onClick={() => onUpdateMastery(currentCard.id, 'reviewing')}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        currentCard.mastery === 'reviewing'
                          ? 'bg-amber-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-amber-500/20 hover:text-amber-300'
                      }`}
                    >
                      Repasando
                    </button>
                    <button
                      onClick={() => onUpdateMastery(currentCard.id, 'mastered')}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        currentCard.mastery === 'mastered'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-emerald-500/20 hover:text-emerald-300'
                      }`}
                    >
                      ¡Dominada!
                    </button>
                  </div>

                </div>

              </div>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handlePrev}
                className="p-3 rounded-2xl bg-[#141b2c] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                title="Anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={handleShuffle}
                className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#141b2c] border border-slate-800 text-xs font-bold text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                title="Tarjeta aleatoria"
              >
                <Shuffle className="w-4 h-4" />
                <span>Aleatorio</span>
              </button>

              <button
                onClick={handleNext}
                className="p-3 rounded-2xl bg-[#141b2c] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                title="Siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

          </div>
        ) : (
          <div className="p-12 text-center text-slate-400 bg-[#121826] rounded-3xl border border-slate-800">
            No hay tarjetas en esta categoría.
          </div>
        )
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((card) => (
            <div
              key={card.id}
              className="p-4 rounded-2xl bg-[#141b2c] border border-slate-800 hover:border-indigo-500/50 transition-all space-y-2 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {card.category}
                  </span>
                  <button
                    onClick={() => onSpeak(card.hangul)}
                    className="text-slate-400 hover:text-indigo-300"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h4 className="text-xl font-black text-white font-hangul">
                  {card.hangul}
                </h4>
                <p className="text-xs text-indigo-300 italic">{card.romanization}</p>
                <p className="text-sm font-bold text-slate-200 mt-1">{card.spanish}</p>
              </div>

              <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span className="truncate font-hangul">{card.exampleKorean}</span>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    card.mastery === 'mastered'
                      ? 'bg-emerald-500'
                      : card.mastery === 'reviewing'
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
