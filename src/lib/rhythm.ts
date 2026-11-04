import { PatternItem } from './types';

export const RHYTHM_PRESETS = [
  { label: '4/4 Pop (A-AY-YA-Y)', pattern: 'A-AY-YA-Y', name: 'Ana Ritim', type: 'strum' as const },
  { label: '4/4 Standart (↓ ↓↑ ↑↓↑)', pattern: '↓  ↓↑  ↑↓↑', name: 'Standart Ritim', type: 'strum' as const },
  { label: '3/4 Vals (A-Y-Y)', pattern: 'A-Y-Y', name: 'Vals Ritmi', type: 'strum' as const },
  { label: '2/4 Marş / Halay (A-AY)', pattern: 'A-AY', name: 'Marş / 2/4', type: 'strum' as const },
  { label: '4/4 Rock / 8\'lik (A-A-AY-YA-Y)', pattern: 'A-A-AY-YA-Y', name: 'Rock Ritmi', type: 'strum' as const },
  { label: 'Reggae / Ska (K-Y-K-Y)', pattern: 'K-Y-K-Y', name: 'Reggae / Ska', type: 'strum' as const },
];

export const ARPEGGIO_PRESETS = [
  { label: 'Klasik 6/8 (P-I-M-A-M-I)', pattern: 'P-I-M-A-M-I', name: 'Giriş Arpeji', type: 'arpeggio' as const },
  { label: '4 Zamanlı Hızlı (P-I-M-A)', pattern: 'P-I-M-A', name: 'Hızlı Arpej', type: 'arpeggio' as const },
  { label: 'Tel Numaralı (P-3-2-1-2-3)', pattern: 'P-3-2-1-2-3', name: 'Tel Arpeji', type: 'arpeggio' as const },
  { label: 'Vals / Ballad (P-3-2-3-1-3-2-3)', pattern: 'P-3-2-3-1-3-2-3', name: 'Ballad Arpej', type: 'arpeggio' as const },
  { label: 'Akdeniz Arpeji (P-I-M-A-I-M)', pattern: 'P-I-M-A-I-M', name: 'Akdeniz Arpeji', type: 'arpeggio' as const },
];

/**
 * Detects whether a pattern string represents an arpeggio or a strumming rhythm.
 */
export function detectPatternType(pattern: string): 'strum' | 'arpeggio' {
  if (!pattern) return 'strum';
  const clean = pattern.toUpperCase();
  // Arpeggios usually have P, I, M, or digits 1-6 representing strings
  if (clean.includes('P') || clean.includes('I') || clean.includes('M') || /[1-6]/.test(clean)) {
    return 'arpeggio';
  }
  return 'strum';
}

/**
 * Parses raw strumming_pattern string (which can be a single string or a JSON array of PatternItem)
 * into a structured list of PatternItem.
 */
export function parseStrummingPatterns(raw?: string | null): PatternItem[] {
  if (!raw || !raw.trim()) return [];

  const trimmed = raw.trim();

  // Try JSON parsing
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, idx) => ({
          id: item.id || `pattern-${idx}-${Date.now()}`,
          name: item.name || (item.type === 'arpeggio' ? `Arpej ${idx + 1}` : `Ritim ${idx + 1}`),
          type: item.type === 'arpeggio' ? 'arpeggio' : 'strum',
          pattern: item.pattern || '',
          bpm: item.bpm ? Number(item.bpm) : null,
          timeSignature: item.timeSignature || undefined,
        }));
      }
    } catch {
      // Ignore JSON error and fallback
    }
  }

  // Single plain pattern
  return [
    {
      id: 'default-1',
      name: detectPatternType(trimmed) === 'arpeggio' ? 'Arpej' : 'Ana Ritim',
      type: detectPatternType(trimmed),
      pattern: trimmed,
    },
  ];
}

/**
 * Serializes an array of PatternItems back to a storage string.
 */
export function serializeStrummingPatterns(patterns: PatternItem[]): string | null {
  if (!patterns || patterns.length === 0) return null;

  // Filter out completely empty patterns
  const valid = patterns.filter((p) => p.pattern && p.pattern.trim().length > 0);
  if (valid.length === 0) return null;

  // If there's only 1 pattern and it's a plain strum without custom name,
  // we can store as JSON to retain consistency
  return JSON.stringify(valid);
}
