// ============================================================================
// Die-face letter rules, shared by the config dialog and the localStorage
// loader in App.svelte.
//
// A face is normally a single letter A–Z. The one exception is "Qu" — the
// two-letter face of the Boggle Qu die (it gets rendered smaller on the
// cube; slightly cramped is fine).
// ============================================================================

export const LETTER_RE = /^([A-Z]|Qu)$/;

// Normalize whatever the user typed into a face input: strip whitespace,
// uppercase, map "qu"/"QU" to "Qu", and keep only the last character of
// anything else (so typing over an existing letter replaces it).
export function normalizeLetterInput(value) {
  const v = value.replace(/\s+/g, '').toUpperCase();
  if (v === 'QU') return 'Qu';
  return v.slice(-1);
}