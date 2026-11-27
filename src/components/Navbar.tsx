import React from 'react';
import type { AppView, UserLevel } from '../types';
import { MessageSquare, Layers, BookOpen, Sparkles, GraduationCap } from 'lucide-react';

interface NavbarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  userLevel: UserLevel;
  onSelectLevel: (level: UserLevel) => void;
  flashcardsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onSelectView,
  userLevel,
  onSelectLevel,
  flashcardsCount,
}) => {
  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-[#d77a61] p-0.5 flex items-center justify-center">
              <div className="w-full h-full bg-[#fffaf3] rounded-[14px] flex items-center justify-center">
                <span className="text-lg font-black text-[#214f59] font-hangul">한</span>
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-[#243746] font-sans">
                  K-Study <span className="text-[#a95342]">Agent</span>
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#d77a61]/10 text-[#a95342] border border-[#d77a61]/30">
                  <Sparkles className="w-3 h-3 mr-1 text-[#d77a61]" />
                  AI Tutor
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">
                Aprendizaje Autónomo de Coreano
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5 bg-[#f7f2e9] p-1.5 rounded-2xl border border-[#d8cfc2]">
            <button
              onClick={() => onSelectView('chat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                activeView === 'chat'
                  ? 'bg-[#214f59] text-white'
                  : 'text-[#718096] hover:text-[#214f59] hover:bg-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat con Corrección</span>
            </button>

            <button
              onClick={() => onSelectView('flashcards')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 relative ${
                activeView === 'flashcards'
                  ? 'bg-[#214f59] text-white'
                  : 'text-[#718096] hover:text-[#214f59] hover:bg-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Flashcards</span>
              {flashcardsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-500/30 text-purple-200 border border-purple-400/30 font-bold">
                  {flashcardsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectView('readings')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                activeView === 'readings'
                  ? 'bg-[#214f59] text-white'
                  : 'text-[#718096] hover:text-[#214f59] hover:bg-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Lecturas Adaptativas</span>
            </button>
          </nav>

          {/* Level Selector */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#f7f2e9] border border-[#d8cfc2] rounded-xl px-2.5 py-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#214f59]" />
              <select
                value={userLevel}
                onChange={(e) => onSelectLevel(e.target.value as UserLevel)}
                className="bg-transparent text-xs font-bold text-[#243746] focus:outline-none cursor-pointer"
                title="Selecciona tu nivel de aprendizaje"
              >
                <option value="Principiante" className="bg-[#121826] text-slate-200">
                  Principiante (TOPIK I)
                </option>
                <option value="Intermedio" className="bg-[#121826] text-slate-200">
                  Intermedio (TOPIK II)
                </option>
                <option value="Avanzado" className="bg-[#121826] text-slate-200">
                  Avanzado
                </option>
              </select>
            </div>
          </div>

        </div>

        {/* Mobile View Switcher */}
        <div className="md:hidden flex items-center justify-around py-2.5 border-t border-slate-800/80 gap-1">
          <button
            onClick={() => onSelectView('chat')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 ${
              activeView === 'chat'
                ? 'bg-[#214f59] text-white'
                : 'text-[#718096] hover:text-[#214f59]'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Chat</span>
          </button>
          <button
            onClick={() => onSelectView('flashcards')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 ${
              activeView === 'flashcards'
                ? 'bg-[#214f59] text-white'
                : 'text-[#718096] hover:text-[#214f59]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Flashcards ({flashcardsCount})</span>
          </button>
          <button
            onClick={() => onSelectView('readings')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg text-center flex items-center justify-center gap-1.5 ${
              activeView === 'readings'
                ? 'bg-[#214f59] text-white'
                : 'text-[#718096] hover:text-[#214f59]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Lecturas</span>
          </button>
        </div>

      </div>
    </header>
  );
};
