'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CHORD_SHORTCUTS, getChordFromEvent } from '@/lib/shortcuts';
import { ChordSheet } from '@/components/ChordSheet';
import {
  ArrowLeft,
  Keyboard,
  Sparkles,
  Zap,
  Plus,
  HelpCircle,
  Check,
  Music,
  Maximize2,
  Info,
} from 'lucide-react';

export default function ShortcutsPage() {
  const router = useRouter();
  const testInputRef = useRef<HTMLTextAreaElement>(null);

  const [testContent, setTestContent] = useState<string>(
    '[Am]Akdeniz [Em]akşamları bir [F]başka olu[G]yor\n[Am][Em] güzel bir gün\n[Giriş]\n[Am] [Em] [F] [G]'
  );
  const [lastAction, setLastAction] = useState<string | null>(
    'Sayfaya hoş geldiniz! Aşağıdaki kutuda klavye kısayollarını hemen deneyebilirsiniz.'
  );

  const insertChordAtCursor = (chordName: string, source: string) => {
    const textarea = testInputRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const chordTag = `[${chordName}]`;

    const newContent =
      testContent.substring(0, start) + chordTag + testContent.substring(end);

    setTestContent(newContent);
    setLastAction(`🎉 ${source} -> [${chordName}] eklendi!`);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + chordTag.length, start + chordTag.length);
    }, 10);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 1. Hotkey match (Alt+1, Alt+A, etc.)
    const chord = getChordFromEvent(e);
    if (chord) {
      e.preventDefault();
      const shortcutLabel = e.altKey
        ? `Alt + ${e.key.toUpperCase()}`
        : e.key;
      insertChordAtCursor(chord, shortcutLabel);
      return;
    }

    // 2. Auto-bracket helper: '['
    if (e.key === '[') {
      const textarea = testInputRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      e.preventDefault();

      if (start !== end) {
        // Selection wrap
        const selected = testContent.substring(start, end);
        const wrapped = `[${selected}]`;
        const newContent =
          testContent.substring(0, start) + wrapped + testContent.substring(end);
        setTestContent(newContent);
        setLastAction(`✨ Seçili metin [${selected}] olarak sarıldı!`);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + wrapped.length, start + wrapped.length);
        }, 10);
      } else {
        // Empty brackets with cursor inside
        const newContent =
          testContent.substring(0, start) + '[]' + testContent.substring(end);
        setTestContent(newContent);
        setLastAction('⚡ Otomatik [] parantez açıldı, imleç içine yerleşti.');
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + 1, start + 1);
        }, 10);
      }
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col pb-20">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 -ml-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Keyboard className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                  Klavye Kısayolları ve Akor Rehberi
                </h1>
                <p className="text-xs text-zinc-500 hidden sm:block">
                  Akorları elle parantez açıp kapatmadan hızlıca yazma kılavuzu
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/songs/new"
            className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-bold rounded-xl text-xs sm:text-sm transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Yeni Şarkı Ekle</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto w-full px-4 py-8 space-y-8 flex-1">
        {/* Hero Section */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-amber-500/10 via-zinc-100/50 to-zinc-50 dark:from-amber-500/10 dark:via-zinc-900/50 dark:to-zinc-900 rounded-3xl border border-amber-500/20 shadow-sm relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold">
              <Zap className="w-3.5 h-3.5" />
              Yıldırım Hızında Akor Yazımı
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Akor Yazarken Yorulmaya Son!
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Her seferinde <code className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 rounded font-mono font-bold text-amber-600 dark:text-amber-400">[Am]</code> yazmak için köşeli parantez tuşlarını aramanıza gerek yok. Klavyeden sadece <kbd className="px-2 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md font-mono font-bold shadow-xs">Alt + 1</kbd> veya <kbd className="px-2 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-md font-mono font-bold shadow-xs">Alt + A</kbd> tuşlarına basarak anında ekleyin.
            </p>
          </div>
        </div>

        {/* Interactive Playground */}
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-base">
                Canlı Kısayol Deneme Alanı
              </h3>
            </div>
            <span className="text-xs text-zinc-400">
              Aşağıdaki kutuya tıklayıp klavyenizden kısayolları deneyin
            </span>
          </div>

          {/* Action notification toast */}
          {lastAction && (
            <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>{lastAction}</span>
            </div>
          )}

          {/* Quick Click Buttons Palette */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-zinc-500">
              Tıkla veya Alt + Kısayola Bas:
            </span>
            <div className="flex flex-wrap gap-2 items-center">
              {CHORD_SHORTCUTS.map((sc) => (
                <button
                  key={sc.chord}
                  type="button"
                  onClick={() => insertChordAtCursor(sc.chord, sc.numLabel)}
                  className="group flex flex-col items-center px-3 py-1.5 bg-zinc-50 dark:bg-zinc-800/80 hover:bg-amber-500 hover:text-black rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-amber-500 text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <span className="text-[10px] font-mono text-zinc-400 group-hover:text-black font-semibold">
                    {sc.numLabel}
                  </span>
                  <span className="font-black text-amber-600 dark:text-amber-400 group-hover:text-black">
                    +{sc.chord}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Split Tester Layout: Textarea & Live Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                Yazı Alanı (İçine tıklayın ve Alt+1 veya [ tuşuna basın):
              </label>
              <textarea
                ref={testInputRef}
                rows={7}
                value={testContent}
                onChange={(e) => setTestContent(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full p-3.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-200 dark:border-zinc-700 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="Buraya yazın..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500 mb-1.5">
                Canlı Görünüm (Aralıklar ve Yerleşim):
              </label>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/40 rounded-2xl border border-zinc-200 dark:border-zinc-800 min-h-[178px] overflow-x-auto">
                <ChordSheet content={testContent} />
              </div>
            </div>
          </div>
        </div>

        {/* Full Shortcuts Reference Table */}
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Keyboard className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-base">
                Tüm Akor Kısayol Tuşları Listesi
              </h3>
            </div>
            <span className="text-xs text-zinc-400">
              Editörde doğrudan geçerlidir
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {CHORD_SHORTCUTS.map((sc) => (
              <div
                key={sc.chord}
                className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-800/30 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black text-base flex items-center justify-center border border-amber-500/20">
                    {sc.chord}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {sc.name}
                    </h4>
                    <p className="text-[11px] text-zinc-400 font-mono">
                      [{sc.chord}]
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 font-mono">
                  <div className="flex items-center gap-1">
                    <kbd className="px-2 py-1 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg shadow-xs font-bold text-xs text-zinc-800 dark:text-zinc-200">
                      {sc.numLabel}
                    </kbd>
                  </div>
                  {sc.letterLabel && (
                    <span className="text-[10px] text-zinc-400 font-sans">
                      veya <kbd className="px-1.5 py-0.5 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded font-mono font-bold text-zinc-600 dark:text-zinc-400">{sc.letterLabel}</kbd>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Spacing & Placement Guide */}
        <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <Info className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base">
              Akor Yerleşimi ve Kelime Aralıkları Rehberi
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            {/* Rule 1 */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4" />
                Yan Yana İki Akor
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                İki akoru yan yana yazmak istediğinizde <code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">[Am][Em]</code> veya <code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">[Am] [Em]</code> şeklinde yazabilirsiniz. Sistem bunları akıllıca gruplar ve altındaki sözlerin arasını yapay olarak açmaz.
              </p>
            </div>

            {/* Rule 2 */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4" />
                Akoru Sona / Araya Koyma
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Akoru kelimenin sonuna veya iki kelime arasına koyduğunuzda (<code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">akşamları[Am] bir</code>), sözler arasındaki doğal tek boşluk korunur. Akor doğrudan ilgili kelimenin üzerine hizalanır.
              </p>
            </div>

            {/* Rule 3 */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4" />
                Giriş ve Solo Akor Çubukları
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Şarkı başında veya solosunda söz olmadan sadece akor yazıldığında (<code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">[Am] [Em] [F] [G]</code>), alt kısımda boşluk bırakılmaz, şık bir akor dizisi bloğu olarak görüntülenir.
              </p>
            </div>

            {/* Rule 4 */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4" />
                Bölüm Başlıkları
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Satıra <code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">[Giriş]</code>, <code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">[Nakarat]</code> veya <code className="px-1.5 py-0.5 bg-amber-500/10 text-amber-500 rounded font-mono font-bold">[Solo]</code> yazdığınızda sistem bunu akor sanmaz; otomatik olarak bölüm başlığı rozeti olarak biçimlendirir.
              </p>
            </div>

            {/* Rule 5 */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4" />
                Çoklu Ritim & Parmak Arpejleri
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Şarkıya birden fazla kalıp ekleyebilirsiniz. Örneğin girişe <code className="px-1.5 py-0.5 bg-rose-500/10 text-rose-500 rounded font-mono font-bold">P-I-M-A-M-I</code> arpeji, nakarata ise <code className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 rounded font-mono font-bold">A-AY-YA-Y</code> ritmi ekleyerek şarkı çalarken sekmelerle geçiş yapabilirsiniz.
              </p>
            </div>

            {/* Rule 6 */}
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider">
                <Check className="w-4 h-4" />
                İsteğe Bağlı BPM (Tempo)
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Şarkının temposunu belirlemek zorunlu değildir. BPM alanını boş bırakabilirsiniz; bu durumda şarkı kartlarında veya detayında gereksiz bir varsayılan hız görünmez.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
