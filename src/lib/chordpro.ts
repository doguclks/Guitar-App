import { ChordLine, ChordSegment } from './types';

const SECTION_KEYWORDS = new Set([
  'giriş', 'giris', 'intro', 'nakarat', 'chorus', 'solo', 'outro',
  'bölüm', 'bolum', 'verse', 'kıta', 'kita', 'köprü', 'kopru', 'bridge',
  'ara müzik', 'interlude', 'ritim', 'strumming'
]);

export function isSectionHeader(tag: string): boolean {
  if (!tag) return false;
  const clean = tag.trim().toLowerCase().replace(/^\[|\]$/g, '').trim();
  return (
    SECTION_KEYWORDS.has(clean) ||
    clean.startsWith('nakarat') ||
    clean.startsWith('giriş') ||
    clean.startsWith('giris') ||
    clean.startsWith('intro') ||
    clean.startsWith('solo') ||
    clean.startsWith('outro')
  );
}

/**
 * Parses a ChordPro formatted text string into structured lines and segments.
 * Handles:
 * 1. Chords placed between or at the end of words without stretching word spacing.
 * 2. Adjacent chords [Am][Em] or [Am] [Em] grouped cleanly side-by-side above lyrics.
 * 3. Chords at line ends or on empty text staying aligned at chord baseline.
 * 4. Section headers like [Nakarat] or [Giriş] recognized distinctly.
 */
export function parseChordPro(rawText: string): ChordLine[] {
  if (!rawText) return [];
  const lines = rawText.split('\n');

  return lines.map((line) => {
    // Blank line
    if (line.trim().length === 0) {
      return {
        segments: [{ chord: null, chords: [], text: '' }],
        isChordOnly: false,
      };
    }

    // Check if entire line is a section header like [Nakarat] or [Giriş]
    const trimmed = line.trim();
    const sectionMatch = trimmed.match(/^\[(.*?)\]$/);
    if (sectionMatch && isSectionHeader(sectionMatch[1])) {
      return {
        sectionHeader: sectionMatch[1].trim(),
        segments: [],
        isChordOnly: false,
      };
    }

    // Find all chord brackets: [Chord]
    const regex = /\[(.*?)\]/g;
    let match: RegExpExecArray | null;
    const rawTokens: Array<{ type: 'text' | 'chord'; value: string }> = [];
    let lastIndex = 0;

    while ((match = regex.exec(line)) !== null) {
      const textBefore = line.slice(lastIndex, match.index);
      if (textBefore.length > 0) {
        rawTokens.push({ type: 'text', value: textBefore });
      }
      const chordName = match[1].trim();
      if (chordName.length > 0) {
        rawTokens.push({ type: 'chord', value: chordName });
      }
      lastIndex = regex.lastIndex;
    }

    const textAfter = line.slice(lastIndex);
    if (textAfter.length > 0) {
      rawTokens.push({ type: 'text', value: textAfter });
    }

    // Plain text line without any chords
    if (rawTokens.length === 0) {
      return {
        segments: [{ chord: null, chords: [], text: line }],
        isChordOnly: false,
      };
    }

    // Check if line has any lyrical text (beyond punctuation/separators)
    const allText = rawTokens
      .filter((t) => t.type === 'text')
      .map((t) => t.value)
      .join('');
    const hasLyrics = /[^\s\-–—|/\\:;,.]/.test(allText);

    // Group adjacent chords (e.g. [Am] [Em] or [Am][Em])
    const intermediate: Array<{ chords: string[]; text: string }> = [];
    let pendingChords: string[] = [];

    for (let i = 0; i < rawTokens.length; i++) {
      const token = rawTokens[i];
      if (token.type === 'chord') {
        pendingChords.push(token.value);
      } else {
        // Text token
        // If pending chords exist and this text is only whitespace followed by another chord,
        // it is whitespace between adjacent chords -> keep grouping chords!
        if (pendingChords.length > 0 && token.value.trim().length === 0) {
          const nextToken = rawTokens[i + 1];
          if (nextToken && nextToken.type === 'chord') {
            continue;
          }
        }

        if (pendingChords.length > 0) {
          intermediate.push({
            chords: [...pendingChords],
            text: token.value,
          });
          pendingChords = [];
        } else {
          intermediate.push({
            chords: [],
            text: token.value,
          });
        }
      }
    }

    // Trailing chords at the end of the line
    if (pendingChords.length > 0) {
      intermediate.push({
        chords: [...pendingChords],
        text: '',
      });
    }

    // Inter-word spacing normalization:
    // When a chord is placed between words or at end of a word (e.g. 'Akdeniz [Am] aksamlari' or 'Akdeniz[Am] aksamlari'):
    // If the chord token's text has leading space (' aksamlari'):
    // Move that space to the preceding segment (if needed) and trim leading space here,
    // so the chord anchors directly above the start of the word without stretching!
    for (let i = 0; i < intermediate.length; i++) {
      const item = intermediate[i];
      if (item.chords.length > 0 && item.text.startsWith(' ') && item.text.trim().length > 0) {
        if (i > 0) {
          if (!intermediate[i - 1].text.endsWith(' ')) {
            intermediate[i - 1].text += ' ';
          }
        }
        item.text = item.text.trimStart();
      }
    }

    // Word-wrapping split:
    // If text has multiple words (separated by spaces), split after spaces
    // so the browser can wrap lines naturally without splitting syllables.
    const segments: ChordSegment[] = [];
    for (const item of intermediate) {
      const chord = item.chords[0] || null;
      const chords = item.chords;

      if (item.text.includes(' ') && item.text.trim().length > 0) {
        const words = item.text.split(/(?<=\s)/);
        // First word gets the chord(s)
        segments.push({
          chord,
          chords,
          text: words[0],
        });
        // Subsequent words have no chords
        for (let w = 1; w < words.length; w++) {
          segments.push({
            chord: null,
            chords: [],
            text: words[w],
          });
        }
      } else {
        segments.push({
          chord,
          chords,
          text: item.text,
        });
      }
    }

    const isChordOnly = !hasLyrics && segments.some((s) => s.chords && s.chords.length > 0);

    return {
      isChordOnly,
      segments,
    };
  });
}

/**
 * Extracts all unique chords used in a ChordPro text.
 * Filters out section headers like [Nakarat], [Giriş], etc.
 */
export function extractUniqueChords(rawText: string): string[] {
  if (!rawText) return [];
  const matches = rawText.matchAll(/\[(.*?)\]/g);
  const chords = new Set<string>();

  for (const match of matches) {
    const chord = match[1].trim();
    if (chord && !isSectionHeader(chord)) {
      chords.add(chord);
    }
  }

  return Array.from(chords);
}
