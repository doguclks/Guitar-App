'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Song, PatternItem } from '@/lib/types';
import { CHORD_SHORTCUTS, getChordFromEvent } from '@/lib/shortcuts';
import {
  RHYTHM_PRESETS,
  ARPEGGIO_PRESETS,
  parseStrummingPatterns,
  serializeStrummingPatterns,
} from '@/lib/rhythm';
import { ChordSheet } from './ChordSheet';
import { StrummingPattern } from './StrummingPattern';
import { ShortcutsModal } from './ShortcutsModal';
import {
  Save,
  ArrowLeft,
  Eye,
  Edit,
  Sparkles,
  HelpCircle,
  Plus,
  Keyboard,
  Info,
  Disc3,
  Trash2,
  Layers,
} from 'lucide-react';

interface SongEditorProps {
  initialSong?: Partial<Song>;
  isNew?: boolean;
}

export const SongEditor: React.FC<SongEditorProps> = ({ initialSong, isNew = false }) => {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(initialSong?.title || '');
  const [artist, setArtist] = useState(initialSong?.artist || '');
  const [content, setContent] = useState(initialSong?.content || '');

  // Patterns list (multiple rhythms and/or arpeggios)
  const [patterns, setPatterns] = useState<PatternItem[]>(() => {
    const parsed = parseStrummingPatterns(initialSong?.strumming_pattern);
    return parsed.length > 0
      ? parsed
      : [{ id: 'pattern-1', name: 'Ana Ritim', type: 'strum', pattern: 'A-AY-YA-Y' }];
  });

  // Optional BPM (RPM) - defaults to empty unless already saved in song
  const [bpm, setBpm] = useState<number | ''>(
    initialSong?.bpm !== undefined && initialSong?.bpm !== null && initialSong.bpm > 0
      ? initialSong.bpm
      : ''
  );

  const [timeSignature, setTimeSignature] = useState(initialSong?.time_signature || '4/4');
  const [capo, setCapo] = useState<number>(initialSong?.capo || 0);

  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [customChord, setCustomChord] = useState('');
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // Pattern management functions
  const addPattern = (type: 'strum' | 'arpeggio') => {
    const isArpeggio = type === 'arpeggio';
    const count = patterns.filter((p) => p.type === type).length + 1;
    const newPattern: PatternItem = {
      id: `pattern-${Date.now()}`,
      name: isArpeggio ? `Arpej ${count}` : `Ritim ${count}`,
      type,
      pattern: isArpeggio ? 'P-I-M-A-M-I' : 'A-AY-YA-Y',
    };
    setPatterns([...patterns, newPattern]);
  };

  const removePattern = (id: string) => {
    if (patterns.length <= 1) return;
    setPatterns(patterns.filter((p) => p.id !== id));
  };

  const updatePattern = (id: string, updates: Partial<PatternItem>) => {
    setPatterns(
      patterns.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const appendToPattern = (id: string, symbol: string) => {
    setPatterns(
      patterns.map((p) => {
        if (p.id !== id) return p;
        const current = p.pattern || '';
        if (p.type === 'arpeggio') {
          if (symbol === '-') {
            return { ...p, pattern: current + '-' };
          }
          const separator = current.length > 0 && !current.endsWith('-') ? '-' : '';
          return { ...p, pattern: current + separator + symbol };
        }
        return { ...p, pattern: current + symbol };
      })
    );
  };

  // Insert chord tag [Am] at current textarea cursor position
  const insertChord = (chordName: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const chordTag = `[${chordName}]`;

    const newContent =
      content.substring(0, start) + chordTag + content.substring(end);

    setContent(newContent);

    // Reposition cursor right after the inserted chord tag
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + chordTag.length, start + chordTag.length);
    }, 10);
  };

  // Keyboard shortcut listener on textarea
  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // 1. Hotkey chords (Alt + 1..0 or Alt + Letter)
    const chord = getChordFromEvent(e);
    if (chord) {
      e.preventDefault();
      insertChord(chord);
      return;
    }

    // 2. Auto-bracket helper '['
    if (e.key === '[') {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;

      e.preventDefault();

      if (start !== end) {
        // Wrap selection
        const selected = content.substring(start, end);
        const wrapped = `[${selected}]`;
        const newContent =
          content.substring(0, start) + wrapped + content.substring(end);
        setContent(newContent);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + wrapped.length, start + wrapped.length);
        }, 10);
      } else {
        // Insert [] and put cursor inside
        const newContent =
          content.substring(0, start) + '[]' + content.substring(end);
        setContent(newContent);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + 1, start + 1);
        }, 10);
      }
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Lütfen şarkı başlığını girin.');
      return;
    }
    if (!content.trim()) {
      alert('Lütfen şarkı sözlerini ve akorlarını girin.');
      return;
    }

    setSaving(true);
    const serializedPatterns = serializeStrummingPatterns(patterns);
    const songData = {
      title: title.trim(),
      artist: artist.trim() || null,
      content,
      strumming_pattern: serializedPatterns,
      bpm: bpm !== '' && Number(bpm) > 0 ? Number(bpm) : null,
      time_signature: timeSignature || '4/4',
      capo,
      updated_at: new Date().toISOString(),
    };

    if (isNew) {
      const { data, error } = await supabase.from('songs').insert([songData]).select().single();
      if (error) {
        alert('Kaydetme hatası: ' + error.message);
        setSaving(false);
        return;
      }
      router.push(`/songs/${data.id}`);
    } else {
      const { error } = await supabase
        .from('songs')
        .update(songData)
        .eq('id', initialSong?.id);

      if (error) {
        alert('Güncelleme hatası: ' + error.message);
        setSaving(false);
        return;
      }
      router.push(`/songs/${initialSong?.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 -ml-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold truncate">
              {isNew ? 'Yeni Şarkı Ekle' : 'Şarkıyı Düzenle'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsShortcutsOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer"
            >
              <Keyboard className="w-3.5 h-3.5 text-amber-500" />
              <span>Kısayollar</span>
            </button>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-bold rounded-xl text-sm transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>{saving ? 'Kaydediliyor...' : 'Kaydet'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile-Only Dedicated Segmented Tab Bar */}
      <div className="lg:hidden sticky top-14 z-20 bg-white/95 dark:bg-zinc-900/95 border-b border-zinc-200 dark:border-zinc-800 px-4 py-2.5 backdrop-blur-md">
        <div className="grid grid-cols-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm font-semibold">
          <button
            onClick={() => setActiveTab('editor')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'editor'
                ? 'bg-white dark:bg-zinc-900 text-amber-500 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Edit className="w-4 h-4" />
            <span>Editör</span>
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-white dark:bg-zinc-900 text-amber-500 shadow-sm'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>Canlı Önizleme</span>
          </button>
        </div>
      </div>

      {/* Main Container - Split View on Desktop */}
      <div className="max-w-7xl mx-auto w-full px-4 py-6 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: Input Form & Editor */}
        <div
          className={`space-y-5 flex-col ${
            activeTab === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Metadata Cards */}
          <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">
                  Şarkı Adı *
                </label>
                <input
                  type="text"
                  placeholder="Örn: Akdeniz Akşamları"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">
                  Sanatçı
                </label>
                <input
                  type="text"
                  placeholder="Örn: Haluk Levent"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Rhythm, Capo & Optional BPM Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">
                  Kapo (Perde)
                </label>
                <select
                  value={capo}
                  onChange={(e) => setCapo(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value={0}>Kapo Yok</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                    <option key={num} value={num}>
                      {num}. Perde
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">
                  Ölçü
                </label>
                <input
                  type="text"
                  value={timeSignature}
                  onChange={(e) => setTimeSignature(e.target.value)}
                  placeholder="Örn: 4/4"
                  className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Optional BPM (RPM) Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-zinc-500">
                    Tempo (BPM)
                  </label>
                  <span className="text-[10px] text-zinc-400">İsteğe bağlı</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={bpm}
                    onChange={(e) => setBpm(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="Örn: 105 (Boş kalabilir)"
                    min={30}
                    max={260}
                    className="w-full px-2.5 py-1.5 bg-zinc-50 dark:bg-zinc-800/80 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 pr-7"
                  />
                  {bpm !== '' && (
                    <button
                      type="button"
                      onClick={() => setBpm('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-xs px-1"
                      title="Tempoyu Temizle (Boş Bırak)"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Multiple Rhythms & Arpeggios Section */}
          <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3.5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-zinc-100 dark:border-zinc-800">
              <div>
                <h3 className="font-bold text-sm flex items-center gap-2">
                  <Disc3 className="w-4 h-4 text-amber-500" />
                  <span>Ritimler & Arpejler</span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full">
                    {patterns.length} Adet
                  </span>
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Şarkının farklı bölümleri için (Giriş, Nakarat vb.) birden fazla ritim veya parmak arpeji ekleyin
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => addPattern('strum')}
                  className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-black text-emerald-600 dark:text-emerald-400 font-bold rounded-xl text-xs border border-emerald-500/20 transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Ritim Ekle</span>
                </button>

                <button
                  type="button"
                  onClick={() => addPattern('arpeggio')}
                  className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-black text-rose-600 dark:text-rose-400 font-bold rounded-xl text-xs border border-rose-500/20 transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Arpej Ekle</span>
                </button>
              </div>
            </div>

            {/* List of Pattern Cards */}
            <div className="space-y-3">
              {patterns.map((item) => (
                <div
                  key={item.id}
                  className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-200 dark:border-zinc-700/80 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      {/* Type Toggle Badge */}
                      <button
                        type="button"
                        onClick={() =>
                          updatePattern(item.id, {
                            type: item.type === 'arpeggio' ? 'strum' : 'arpeggio',
                            pattern: item.type === 'arpeggio' ? 'A-AY-YA-Y' : 'P-I-M-A-M-I',
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                          item.type === 'arpeggio'
                            ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                            : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        }`}
                        title="Türü Değiştir (Ritim / Arpej)"
                      >
                        {item.type === 'arpeggio' ? 'Arpej' : 'Ritim'}
                      </button>

                      {/* Pattern Name */}
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updatePattern(item.id, { name: e.target.value })}
                        placeholder="Kısım Adı (örn: Giriş, Nakarat)"
                        className="px-2.5 py-1 bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-bold max-w-[180px] focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>

                    {/* Delete button (if more than 1 pattern) */}
                    {patterns.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePattern(item.id)}
                        className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                        title="Bu kalıbı sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Pattern input and presets dropdown */}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={item.pattern}
                        onChange={(e) => updatePattern(item.id, { pattern: e.target.value })}
                        placeholder={
                          item.type === 'arpeggio'
                            ? 'Örn: P-I-M-A-M-I veya P-3-2-1'
                            : 'Örn: A-AY-YA-Y veya ↓ ↓↑ ↑↓↑'
                        }
                        className="flex-1 px-3 py-1.5 bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />

                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            updatePattern(item.id, { pattern: e.target.value });
                            e.target.value = '';
                          }
                        }}
                        defaultValue=""
                        className="px-2.5 py-1.5 bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-300 font-medium focus:outline-none"
                      >
                        <option value="" disabled>Hazır Şablon...</option>
                        {(item.type === 'arpeggio' ? ARPEGGIO_PRESETS : RHYTHM_PRESETS).map((p) => (
                          <option key={p.label} value={p.pattern}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quick symbol insertion helper */}
                    <div className="flex flex-wrap items-center gap-1 text-[11px] text-zinc-400 pt-0.5">
                      <span className="mr-1">Hızlı Tuş:</span>
                      {item.type === 'strum' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'A')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-emerald-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-emerald-600 dark:text-emerald-400 transition-colors"
                          >
                            +A (Aşağı)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'Y')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-sky-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-sky-600 dark:text-sky-400 transition-colors"
                          >
                            +Y (Yukarı)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'K')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-red-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-red-600 dark:text-red-400 transition-colors"
                          >
                            +K (Kapat)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, '-')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded border border-zinc-200 dark:border-zinc-700 font-bold text-zinc-600 dark:text-zinc-300 transition-colors"
                          >
                            +- (Bağ)
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'P')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-amber-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-amber-600 dark:text-amber-400 transition-colors"
                          >
                            +P (Bas)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'I')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-sky-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-sky-600 dark:text-sky-400 transition-colors"
                          >
                            +I (3.Tel)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'M')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-indigo-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-indigo-600 dark:text-indigo-400 transition-colors"
                          >
                            +M (2.Tel)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, 'A')}
                            className="px-2 py-0.5 bg-white dark:bg-zinc-800 hover:bg-rose-500 hover:text-black rounded border border-zinc-200 dark:border-zinc-700 font-bold text-rose-600 dark:text-rose-400 transition-colors"
                          >
                            +A (1.Tel)
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, '3')}
                            className="px-1.5 py-0.5 bg-white dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded border border-zinc-200 dark:border-zinc-700 font-bold text-zinc-600 dark:text-zinc-300 transition-colors"
                          >
                            +3
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, '2')}
                            className="px-1.5 py-0.5 bg-white dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded border border-zinc-200 dark:border-zinc-700 font-bold text-zinc-600 dark:text-zinc-300 transition-colors"
                          >
                            +2
                          </button>
                          <button
                            type="button"
                            onClick={() => appendToPattern(item.id, '1')}
                            className="px-1.5 py-0.5 bg-white dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded border border-zinc-200 dark:border-zinc-700 font-bold text-zinc-600 dark:text-zinc-300 transition-colors"
                          >
                            +1
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile-Only Live Preview Card (Right Above Editor) */}
          <div className="lg:hidden p-3.5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
              <span className="flex items-center gap-1.5 text-amber-500 font-bold">
                <Eye className="w-4 h-4" />
                Anlık Canlı Önizleme
              </span>
              <span className="text-[11px] text-zinc-400">
                Aşağıda yazdıkça burada canlanır
              </span>
            </div>

            <div className="p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl border border-zinc-100 dark:border-zinc-800/80 max-h-52 overflow-y-auto">
              {content.trim() ? (
                <ChordSheet content={content} fontSize="sm" />
              ) : (
                <p className="text-xs text-zinc-400 text-center py-4">
                  Aşağıdaki kutuya söz ve akor yazdıkça canlı hali burada belirecek.
                </p>
              )}
            </div>
          </div>

          {/* Quick Chord Insertion Bar with Badges */}
          <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span className="font-semibold flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Hızlı Akorlar & Kısayollar
              </span>
              <button
                type="button"
                onClick={() => setIsShortcutsOpen(true)}
                className="text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Keyboard className="w-3.5 h-3.5" />
                <span>Kısayol Tuşları</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 items-center">
              {CHORD_SHORTCUTS.map((sc) => (
                <button
                  key={sc.chord}
                  type="button"
                  onClick={() => insertChord(sc.chord)}
                  className="group flex flex-col items-center px-2 py-1 bg-amber-500/10 hover:bg-amber-500 hover:text-black text-amber-600 dark:text-amber-400 font-bold rounded-xl text-xs border border-amber-500/20 hover:border-amber-500 transition-all cursor-pointer shadow-xs active:scale-95 min-w-[38px]"
                  title={`Kısayol: ${sc.numLabel}${sc.letterLabel ? ` veya ${sc.letterLabel}` : ''}`}
                >
                  <span className="text-[9px] font-mono opacity-50 group-hover:opacity-90 group-hover:text-black leading-none">
                    {sc.numLabel.replace('Alt+', '')}
                  </span>
                  <span className="text-xs font-black leading-tight">
                    +{sc.chord}
                  </span>
                </button>
              ))}

              {/* Custom Chord input */}
              <div className="flex items-center gap-1 ml-auto">
                <input
                  type="text"
                  placeholder="Akor..."
                  value={customChord}
                  onChange={(e) => setCustomChord(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customChord.trim()) {
                      e.preventDefault();
                      insertChord(customChord.trim());
                      setCustomChord('');
                    }
                  }}
                  className="w-16 px-2 py-1 text-xs bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customChord) {
                      insertChord(customChord.trim());
                      setCustomChord('');
                    }
                  }}
                  className="p-1 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 rounded-lg text-xs cursor-pointer"
                  title="Özel akor ekle"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick helper tip banner */}
            <div className="flex items-center gap-2 pt-1.5 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px] text-zinc-500">
              <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                <strong>İpucu:</strong> İmleç yazı alanındayken <kbd className="px-1 py-0.2 bg-zinc-100 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 font-mono font-bold">Alt+1</kbd>..
                <kbd className="px-1 py-0.2 bg-zinc-100 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 font-mono font-bold">Alt+0</kbd> tuşlarına basarak doğrudan ekleyebilirsiniz.
              </span>
            </div>
          </div>

          {/* Lyrics + Chords Textarea */}
          <div className="flex-1 flex flex-col bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Şarkı Sözleri ve Akorlar (ChordPro Formatı)
              </label>
              <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                <HelpCircle className="w-3 h-3" />
                <span>Örn: [Am]Akdeniz ak[Em]şamları...</span>
              </div>
            </div>

            <textarea
              ref={textareaRef}
              rows={14}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Şarkı sözlerini buraya yazın veya yapıştırın. İmleci akor koymak istediğiniz yerin önüne getirip Alt+1..Alt+0 kısayollarını kullanabilirsiniz."
              className="w-full flex-1 p-3.5 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-700 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500 resize-y"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Live Interactive Preview */}
        <div
          className={`space-y-4 flex-col ${
            activeTab === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-amber-500" />
              Canlı Önizleme (Telefonda görünecek hal)
            </span>
            <span className="text-xs text-zinc-400">
              Masaüstünde yazdığın an burada canlanır
            </span>
          </div>

          {/* Strumming pattern preview */}
          <StrummingPattern
            patterns={patterns}
            bpm={bpm !== '' ? Number(bpm) : null}
            timeSignature={timeSignature}
            capo={capo}
          />

          {/* Live Chord Sheet Preview */}
          <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm min-h-[400px]">
            {title && (
              <div className="mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <h2 className="text-xl font-bold">{title}</h2>
                {artist && <p className="text-sm text-zinc-400">{artist}</p>}
              </div>
            )}

            {content.trim() ? (
              <ChordSheet content={content} />
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-400 text-sm">
                <span>Soldaki editöre söz ve akor girdikçe</span>
                <span>önizleme anında burada belirecek.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Shortcuts Quick Reference Modal */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
        onSelectChord={insertChord}
      />
    </div>
  );
};
