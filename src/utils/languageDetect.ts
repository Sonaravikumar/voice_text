const SCRIPT_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'Tamil', pattern: /[\u0B80-\u0BFF]/ },
  { label: 'Hindi', pattern: /[\u0900-\u097F]/ },
  { label: 'Telugu', pattern: /[\u0C00-\u0C7F]/ },
  { label: 'Malayalam', pattern: /[\u0D00-\u0D7F]/ },
  { label: 'Kannada', pattern: /[\u0C80-\u0CFF]/ },
  { label: 'Bengali', pattern: /[\u0980-\u09FF]/ },
  { label: 'Gujarati', pattern: /[\u0A80-\u0AFF]/ },
  { label: 'Punjabi', pattern: /[\u0A00-\u0A7F]/ },
  { label: 'Arabic / Urdu', pattern: /[\u0600-\u06FF]/ },
  { label: 'Japanese', pattern: /[\u3040-\u30FF]/ },
  { label: 'Korean', pattern: /[\uAC00-\uD7AF]/ },
  { label: 'Chinese', pattern: /[\u4E00-\u9FFF]/ },
  { label: 'Cyrillic', pattern: /[\u0400-\u04FF]/ },
  { label: 'Greek', pattern: /[\u0370-\u03FF]/ },
  { label: 'Hebrew', pattern: /[\u0590-\u05FF]/ },
  { label: 'Thai', pattern: /[\u0E00-\u0E7F]/ },
];

/**
 * Infers a human-readable script/language label from recognized speech text.
 */
export function detectSpokenLanguageLabel(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const hasLatin = /[A-Za-z]/.test(trimmed);
  for (const { label, pattern } of SCRIPT_PATTERNS) {
    if (pattern.test(trimmed)) {
      return hasLatin && label === 'Tamil' ? 'Tanglish' : label;
    }
  }

  return hasLatin ? 'English / Latin' : null;
}
