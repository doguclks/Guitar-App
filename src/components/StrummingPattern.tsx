'use client';

import React, { useState } from 'react';
import { PatternItem } from '@/lib/types';
import { parseStrummingPatterns } from '@/lib/rhythm';
import {
  ArrowDown,
  ArrowUp,
  X,
  Music,
  Disc3,
  Layers,
  ChevronRight,
} from 'lucide-react';

interface StrummingPatternProps {
  pattern?: string | null;
  patterns?: PatternItem[];
  bpm?: number | null;
  timeSignature?: string | null;
  capo?: number | null;
}

export const StrummingPattern: React.FC<StrummingPatternProps> = ({
  pattern,
  patterns: directPatterns,
  bpm,
  timeSignature,
  capo,
}) => {
  // Derive list of patterns
  const patternsList: PatternItem[] = directPatterns && directPatterns.length > 0
    ? directPatterns
    : parseStrummingPatterns(pattern);

  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);
  const [viewAll, setViewAll] = useState<boolean>(false);

  // If there are no patterns, no bpm, and no capo, render nothing
  const hasValidPatterns = patternsList.length > 0 && patternsList.some((p) => p.pattern.trim().length > 0);
  const hasBpm = bpm !== undefined && bpm !== null && Number(bpm) > 0;
  const hasCapo = capo !== undefined && capo !== null;
  const hasTimeSignature = Boolean(timeSignature && timeSignature.trim().length > 0);

  if (!hasValidPatterns && !hasBpm && !hasCapo && !hasTimeSignature) {
    return null;
  }

  // Render Strumming rhythm arrows (↓, ↑, ✕, A, Y, K)
  const renderStrumArrows = (text: string) => {
    const chars = text.split('');
    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {chars.map((char, index) => {
          if (char === '↓' || char.toUpperCase() === 'A') {
            return (
              <span
                key={index}
                className="flex flex-col items-center justify-center w-7 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-emerald-500 font-bold shadow-xs transition-transform hover:scale-105"
                title="Aşağı vuruş (Down)"
              >
                <ArrowDown className="w-4 h-4 stroke-[2.5]" />
              </span>
            );
          }
          if (char === '↑' || char.toUpperCase() === 'Y') {
            return (
              <span
                key={index}
                className="flex flex-col items-center justify-center w-7 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-sky-500 font-bold shadow-xs transition-transform hover:scale-105"
                title="Yukarı vuruş (Up)"
              >
                <ArrowUp className="w-4 h-4 stroke-[2.5]" />
              </span>
            );
          }
          if (char === '✕' || char.toUpperCase() === 'K') {
            return (
              <span
                key={index}
                className="flex flex-col items-center justify-center w-7 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-red-500 font-bold shadow-xs transition-transform hover:scale-105"
                title="Kapatma / Mute"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </span>
            );
          }
          if (char === ' ' || char === '-') {
            return (
              <span key={index} className="w-2 text-center text-zinc-400 font-mono select-none">
                •
              </span>
            );
          }
          return (
            <span
              key={index}
              className="flex items-center justify-center w-7 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-xs"
            >
              {char}
            </span>
          );
        })}
      </div>
    );
  };

  // Render Fingerpicking Arpeggio tokens (P, I, M, A, string numbers 1..6)
  const renderArpeggioTokens = (text: string) => {
    // Split by dash, space, or individual token
    // Example: "P-I-M-A-M-I" or "P - 3 - 2 - 1" or "PIMAMI"
    let tokens: string[] = [];
    if (text.includes('-')) {
      tokens = text.split('-').map((t) => t.trim()).filter(Boolean);
    } else if (text.includes(' ')) {
      tokens = text.split(/\s+/).map((t) => t.trim()).filter(Boolean);
    } else {
      tokens = text.split('');
    }

    const getFingerBadge = (token: string, idx: number) => {
      const upper = token.toUpperCase();
      if (upper === 'P') {
        return (
          <div
            key={idx}
            className="flex flex-col items-center justify-center px-2.5 h-8 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 rounded-lg font-bold text-xs shadow-xs"
            title="P (Pulgar): Başparmak / Bas Tel"
          >
            <span>P</span>
            <span className="text-[8px] font-normal opacity-80 leading-none">Bas</span>
          </div>
        );
      }
      if (upper === 'I') {
        return (
          <div
            key={idx}
            className="flex flex-col items-center justify-center px-2.5 h-8 bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/30 rounded-lg font-bold text-xs shadow-xs"
            title="I (İşaret Parmağı): 3. Tel (Sol / G)"
          >
            <span>I</span>
            <span className="text-[8px] font-normal opacity-80 leading-none">3.Tel</span>
          </div>
        );
      }
      if (upper === 'M') {
        return (
          <div
            key={idx}
            className="flex flex-col items-center justify-center px-2.5 h-8 bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 rounded-lg font-bold text-xs shadow-xs"
            title="M (Orta Parmak): 2. Tel (Si / B)"
          >
            <span>M</span>
            <span className="text-[8px] font-normal opacity-80 leading-none">2.Tel</span>
          </div>
        );
      }
      if (upper === 'A') {
        return (
          <div
            key={idx}
            className="flex flex-col items-center justify-center px-2.5 h-8 bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 rounded-lg font-bold text-xs shadow-xs"
            title="A (Yüzük Parmağı): 1. Tel (Mi / E)"
          >
            <span>A</span>
            <span className="text-[8px] font-normal opacity-80 leading-none">1.Tel</span>
          </div>
        );
      }
      if (['1', '2', '3', '4', '5', '6'].includes(upper)) {
        return (
          <div
            key={idx}
            className="flex flex-col items-center justify-center px-2.5 h-8 bg-purple-500/10 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 rounded-lg font-bold text-xs shadow-xs"
            title={`${upper}. Tel`}
          >
            <span>{upper}</span>
            <span className="text-[8px] font-normal opacity-80 leading-none">.Tel</span>
          </div>
        );
      }
      return (
        <span
          key={idx}
          className="flex items-center justify-center px-2 h-8 bg-zinc-100 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-semibold"
        >
          {token}
        </span>
      );
    };

    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        {tokens.map((token, idx) => (
          <React.Fragment key={idx}>
            {getFingerBadge(token, idx)}
            {idx < tokens.length - 1 && (
              <span className="text-zinc-300 dark:text-zinc-600 select-none text-xs">
                →
              </span>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderSinglePattern = (item: PatternItem) => {
    const isArpeggio = item.type === 'arpeggio';
    return (
      <div key={item.id} className="flex flex-col gap-1.5 min-w-[140px]">
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
              isArpeggio
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {isArpeggio ? 'Arpej' : 'Ritim'}
          </span>
          <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
            {item.name || (isArpeggio ? 'Arpej' : 'Ritim')}
          </span>
        </div>

        <div>
          {isArpeggio
            ? renderArpeggioTokens(item.pattern)
            : renderStrumArrows(item.pattern)}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3 p-3.5 bg-zinc-50 dark:bg-zinc-900/60 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-sm shadow-xs">
      {/* Pattern Header / Tabs if multiple patterns exist */}
      {patternsList.length > 1 && (
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-200/60 dark:border-zinc-800/80">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
            {patternsList.map((p, idx) => {
              const isActive = !viewAll && activeTabIdx === idx;
              return (
                <button
                  key={p.id || idx}
                  type="button"
                  onClick={() => {
                    setActiveTabIdx(idx);
                    setViewAll(false);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    isActive
                      ? 'bg-amber-500 text-black shadow-xs'
                      : 'bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  <span className="text-[10px] opacity-75">
                    {p.type === 'arpeggio' ? 'Arpej' : 'Ritim'}:
                  </span>
                  <span>{p.name}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setViewAll(!viewAll)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 ${
                viewAll
                  ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-black shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{viewAll ? 'Sekmeli Göster' : 'Tümünü Göster'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Pattern Content & Metadata Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Active Pattern or All Patterns */}
        <div className="flex flex-wrap items-center gap-6">
          {viewAll || patternsList.length <= 1 ? (
            patternsList.map((item) => renderSinglePattern(item))
          ) : (
            patternsList[activeTabIdx] && renderSinglePattern(patternsList[activeTabIdx])
          )}
        </div>

        {/* Extra Metadata Stats (BPM, Capo, Time Signature) */}
        <div className="flex items-center gap-3 shrink-0 ml-auto border-t sm:border-t-0 sm:border-l border-zinc-200 dark:border-zinc-800 pt-2 sm:pt-0 sm:pl-4">
          {/* Optional BPM (Rendered ONLY if defined and > 0) */}
          {hasBpm && (
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Tempo
              </span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm">
                {bpm} <span className="text-[10px] font-normal text-zinc-400">BPM</span>
              </span>
            </div>
          )}

          {/* Optional Time Signature */}
          {hasTimeSignature && (
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Ölçü
              </span>
              <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm">
                {timeSignature}
              </span>
            </div>
          )}

          {/* Capo */}
          {hasCapo && (
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                Kapo
              </span>
              <span className="font-bold text-amber-500 text-xs sm:text-sm">
                {capo === 0 ? 'Yok' : `${capo}. Perde`}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
