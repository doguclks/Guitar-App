export interface Song {
  id: string;
  title: string;
  artist?: string | null;
  content: string; // ChordPro format lyrics + chords
  strumming_pattern?: string | null; // e.g. "↓  ↓↑  ↑↓↑", "A-AY-YA-Y" or JSON array of PatternItem
  bpm?: number | null;
  time_signature?: string | null;
  capo?: number | null;
  created_at: string;
  updated_at: string;
}

export interface PatternItem {
  id: string;
  name: string; // e.g. "Giriş", "Nakarat", "Arpej"
  type: 'strum' | 'arpeggio';
  pattern: string;
  bpm?: number | null;
  timeSignature?: string;
}

export interface ChordSegment {
  chord: string | null;
  chords?: string[];
  text: string;
}

export interface ChordLine {
  segments: ChordSegment[];
  isChordOnly?: boolean;
  sectionHeader?: string;
}
