'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { CHORD_SHORTCUTS } from '@/lib/shortcuts';
import {
  X,
  Keyboard,
  Sparkles,
  ExternalLink,
  Command,
  CornerDownLeft,
} from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectChord?: (chord: string) => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  isOpen,
  onClose,
  onSelectChord,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                Hızlı Akor Kısayolları
                <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full">
                  Pratik Rehber
                </span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Yazı yazarken parantez açıp kapatmadan tek tuşla akor ekleyin
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          {/* Pro-Tip Box */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3 text-amber-900 dark:text-amber-200">
            <Sparkles className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-bold text-amber-600 dark:text-amber-400 mb-0.5">
                Nasıl Kullanılır?
              </p>
              <p>
                Şarkı sözü yazarken imleciniz kelimenin neresindeyse <kbd className="px-1.5 py-0.5 bg-amber-500/20 rounded font-mono font-bold">Alt + Sayı</kbd> veya <kbd className="px-1.5 py-0.5 bg-amber-500/20 rounded font-mono font-bold">Alt + Harf</kbd> kombinasyonuna basarak anında hazır akor ekleyebilirsiniz!
              </p>
            </div>
          </div>

          {/* Grid of Chord Hotkeys */}
          <div>
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2.5">
              Hazır Akor Kısayol Tuşları
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CHORD_SHORTCUTS.map((sc) => (
                <div
                  key={sc.chord}
                  onClick={() => {
                    if (onSelectChord) {
                      onSelectChord(sc.chord);
                      onClose();
                    }
                  }}
                  className={`p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/40 hover:border-amber-500/50 hover:bg-amber-500/5 transition-all flex items-center justify-between group ${
                    onSelectChord ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-zinc-900 dark:text-zinc-100 group-hover:text-amber-500 transition-colors">
                      {sc.chord}
                    </span>
                    <span className="text-[11px] text-zinc-400 hidden sm:inline">
                      ({sc.name})
                    </span>
                  </div>

                  <div className="flex items-center gap-1 font-mono text-xs">
                    <kbd className="px-1.5 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md shadow-xs font-bold text-zinc-700 dark:text-zinc-300 group-hover:border-amber-500/50">
                      {sc.numLabel}
                    </kbd>
                    {sc.letterLabel && (
                      <kbd className="px-1.5 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md shadow-xs font-bold text-zinc-500 dark:text-zinc-400 hidden xs:inline">
                        {sc.letterLabel}
                      </kbd>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Smart Bracket Helpers */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/20 space-y-3">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Özel Akorlar & Otomatik Parantez Kolaylıkları
            </h4>

            <div className="space-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
              <div className="flex items-start gap-2">
                <kbd className="px-2 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded font-mono font-bold text-zinc-800 dark:text-zinc-200 shrink-0">
                  [
                </kbd>
                <span>
                  <strong>Otomatik Parantez:</strong> Yazı alanındayken sadece <kbd className="px-1 bg-zinc-200 dark:bg-zinc-700 rounded font-mono">[</kbd> tuşuna bastığınızda <code className="text-amber-500 font-bold">[]</code> otomatik açılır ve imleç tam arasına konumlanır!
                </span>
              </div>

              <div className="flex items-start gap-2">
                <kbd className="px-2 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded font-mono font-bold text-zinc-800 dark:text-zinc-200 shrink-0">
                  Seç + [
                </kbd>
                <span>
                  <strong>Seçili Metni Sarma:</strong> Herhangi bir akor adını (örn: <code className="text-amber-500">F#m</code>) seçip <kbd className="px-1 bg-zinc-200 dark:bg-zinc-700 rounded font-mono">[</kbd> tuşuna basarsanız doğrudan <code className="text-amber-500 font-bold">[F#m]</code> içine sarılır.
                </span>
              </div>

              <div className="flex items-start gap-2">
                <kbd className="px-2 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded font-mono font-bold text-zinc-800 dark:text-zinc-200 shrink-0">
                  [Am][Em]
                </kbd>
                <span>
                  <strong>Yan Yana Akorlar:</strong> İki akoru yan yana koyduğunuzda artık kelimelerin arası açılmaz! Akorlar sözlerin üzerinde derli toplu yan yana görünür.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <Link
            href="/shortcuts"
            onClick={onClose}
            className="text-xs font-bold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1.5 transition-colors"
          >
            <span>Tüm Rehber ve Detaylı Kısayollar Sayfasına Git</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-800 dark:text-zinc-200 font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
