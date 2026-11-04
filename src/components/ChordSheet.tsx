'use client';

import React from 'react';
import { parseChordPro } from '@/lib/chordpro';

interface ChordSheetProps {
  content: string;
  onChordClick?: (chord: string) => void;
  fontSize?: 'sm' | 'base' | 'lg' | 'xl';
}

export const ChordSheet: React.FC<ChordSheetProps> = ({
  content,
  onChordClick,
  fontSize = 'base',
}) => {
  const lines = parseChordPro(content);

  const fontSizes = {
    sm: { chord: 'text-xs', text: 'text-xs sm:text-sm' },
    base: { chord: 'text-xs sm:text-sm', text: 'text-sm sm:text-base' },
    lg: { chord: 'text-sm sm:text-base', text: 'text-base sm:text-lg' },
    xl: { chord: 'text-base sm:text-lg', text: 'text-lg sm:text-xl' },
  };

  const currentSize = fontSizes[fontSize] || fontSizes.base;

  return (
    <div className="flex flex-col space-y-3.5 font-sans leading-relaxed select-text max-w-full overflow-hidden">
      {lines.map((line, lineIdx) => {
        // Section Header (e.g. [Giriş], [Nakarat], [Solo])
        if (line.sectionHeader) {
          return (
            <div key={`section-${lineIdx}`} className="pt-2 pb-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-xs">
                {line.sectionHeader}
              </span>
            </div>
          );
        }

        // If line is empty, render a spacer line
        const isBlank =
          line.segments.length === 1 &&
          !line.segments[0].chord &&
          (!line.segments[0].chords || line.segments[0].chords.length === 0) &&
          line.segments[0].text.trim() === '';

        if (isBlank) {
          return <div key={`line-${lineIdx}`} className="h-4" />;
        }

        // Chord-only line (e.g. [Am] [Em] [F] [G] intro / solo / interlude)
        if (line.isChordOnly) {
          const allChords = line.segments.flatMap((seg) =>
            seg.chords && seg.chords.length > 0 ? seg.chords : (seg.chord ? [seg.chord] : [])
          );

          return (
            <div
              key={`line-${lineIdx}`}
              className="flex flex-wrap items-center gap-2 py-1.5 px-3 bg-zinc-100/70 dark:bg-zinc-800/50 rounded-xl border border-zinc-200/50 dark:border-zinc-800/60 max-w-full"
            >
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mr-1 select-none">
                Akorlar:
              </span>
              {allChords.map((chord, cIdx) => (
                <button
                  key={`chordonly-${lineIdx}-${cIdx}`}
                  type="button"
                  onClick={() => onChordClick && onChordClick(chord)}
                  className="font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors cursor-pointer select-none px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-800 hover:bg-amber-500/10 border border-zinc-200 dark:border-zinc-700 shadow-xs text-xs sm:text-sm active:scale-95"
                >
                  {chord}
                </button>
              ))}
            </div>
          );
        }

        // Standard lyric + chord line
        return (
          <div
            key={`line-${lineIdx}`}
            className="flex flex-wrap items-start max-w-full leading-normal"
          >
            {line.segments.map((segment, segIdx) => {
              const chords =
                segment.chords && segment.chords.length > 0
                  ? segment.chords
                  : (segment.chord ? [segment.chord] : []);

              return (
                <div
                  key={`seg-${lineIdx}-${segIdx}`}
                  className="inline-flex flex-col items-start min-w-0"
                >
                  {/* Chord Container - strictly aligned to top */}
                  <div className={`h-6 flex items-center gap-1 ${currentSize.chord}`}>
                    {chords.length > 0 ? (
                      chords.map((chord, cIdx) => (
                        <button
                          key={`chord-${lineIdx}-${segIdx}-${cIdx}`}
                          type="button"
                          onClick={() => onChordClick && onChordClick(chord)}
                          className="font-bold text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 transition-colors cursor-pointer select-none px-1.5 py-0.5 rounded bg-amber-500/10 hover:bg-amber-500/20 mr-0.5 active:scale-95 leading-none"
                        >
                          {chord}
                        </button>
                      ))
                    ) : (
                      <span className="invisible select-none leading-none">&nbsp;</span>
                    )}
                  </div>

                  {/* Lyric text - ensures uniform baseline, even for end-of-line chords */}
                  <span
                    className={`text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap break-words min-h-[1.5rem] flex items-center ${currentSize.text}`}
                  >
                    {segment.text.length > 0 ? (
                      segment.text
                    ) : (
                      <span className="invisible select-none">&nbsp;</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
