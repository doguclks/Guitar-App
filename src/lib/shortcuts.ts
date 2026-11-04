export interface ChordShortcut {
  chord: string;
  numKey: string;
  letterKey?: string;
  numLabel: string;
  letterLabel?: string;
  name: string;
}

export const CHORD_SHORTCUTS: ChordShortcut[] = [
  { chord: 'Am', numKey: '1', letterKey: 'a', numLabel: 'Alt+1', letterLabel: 'Alt+A', name: 'La Minör' },
  { chord: 'C',  numKey: '2', letterKey: 'c', numLabel: 'Alt+2', letterLabel: 'Alt+C', name: 'Do Majör' },
  { chord: 'D',  numKey: '3', letterKey: 'd', numLabel: 'Alt+3', letterLabel: 'Alt+D', name: 'Re Majör' },
  { chord: 'Dm', numKey: '4',                 numLabel: 'Alt+4',                        name: 'Re Minör' },
  { chord: 'E',  numKey: '5', letterKey: 'e', numLabel: 'Alt+5', letterLabel: 'Alt+E', name: 'Mi Majör' },
  { chord: 'Em', numKey: '6',                 numLabel: 'Alt+6',                        name: 'Mi Minör' },
  { chord: 'F',  numKey: '7', letterKey: 'f', numLabel: 'Alt+7', letterLabel: 'Alt+F', name: 'Fa Majör' },
  { chord: 'G',  numKey: '8', letterKey: 'g', numLabel: 'Alt+8', letterLabel: 'Alt+G', name: 'Sol Majör' },
  { chord: 'A',  numKey: '9',                 numLabel: 'Alt+9',                        name: 'La Majör' },
  { chord: 'Bm', numKey: '0', letterKey: 'b', numLabel: 'Alt+0', letterLabel: 'Alt+B', name: 'Si Minör' },
  { chord: 'B7', numKey: '-',                 numLabel: 'Alt+-',                        name: 'Si 7' },
];

/**
 * Returns chord name if an event matches a shortcut, or null otherwise.
 */
export function getChordFromEvent(e: React.KeyboardEvent | KeyboardEvent): string | null {
  // We look for Alt combinations, without Ctrl or Meta (so AltGr or standard Alt works)
  if (!e.altKey || e.ctrlKey || e.metaKey) return null;

  const key = e.key.toLowerCase();

  // Match by number key (1..9, 0, -)
  const byNum = CHORD_SHORTCUTS.find((sc) => sc.numKey === key);
  if (byNum) return byNum.chord;

  // Match by letter key (a, c, d, e, f, g, b)
  const byLetter = CHORD_SHORTCUTS.find((sc) => sc.letterKey === key);
  if (byLetter) return byLetter.chord;

  return null;
}
