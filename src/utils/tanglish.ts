const INDEPENDENT_VOWELS: Record<string, string> = {
  '\u0B85': 'a',  // அ
  '\u0B86': 'aa', // ஆ
  '\u0B87': 'i',  // இ
  '\u0B88': 'ee', // ஈ
  '\u0B89': 'u',  // உ
  '\u0B8A': 'oo', // ஊ
  '\u0B8E': 'e',  // எ
  '\u0B8F': 'ae', // ஏ
  '\u0B90': 'ai', // ஐ
  '\u0B92': 'o',  // ஒ
  '\u0B93': 'o',  // ஓ
  '\u0B94': 'au', // ஔ
  '\u0B83': 'ak', // ஃ
};

const VOWEL_SIGNS: Record<string, string> = {
  '\u0BBE': 'aa', // ா
  '\u0BBF': 'i',  // ி
  '\u0BC0': 'ee', // ீ
  '\u0BC1': 'u',  // ு
  '\u0BC2': 'oo', // ூ
  '\u0BC6': 'e',  // ெ
  '\u0BC7': 'e',  // ே
  '\u0BC8': 'ai', // ை
  '\u0BCA': 'o',  // ொ
  '\u0BCB': 'o',  // ோ
  '\u0BCC': 'au', // ௌ
};

const PULLI = '\u0BCD'; // ்

const CONSONANTS: Record<string, string> = {
  '\u0B95': 'k',  // க
  '\u0B99': 'ng', // ங
  '\u0B9A': 's',  // ச
  '\u0B9E': 'ny', // ஞ
  '\u0B9F': 't',  // ட
  '\u0BA3': 'n',  // ண
  '\u0BA4': 'th', // த
  '\u0BA8': 'n',  // ந
  '\u0BA9': 'n',  // ன
  '\u0BAA': 'p',  // ப
  '\u0BAE': 'm',  // ம
  '\u0BAF': 'y',  // ய
  '\u0BB0': 'r',  // ர
  '\u0BB1': 'r',  // ற
  '\u0BB2': 'l',  // ல
  '\u0BB3': 'l',  // ள
  '\u0BB4': 'zh', // ழ
  '\u0BB5': 'v',  // வ
  '\u0BB6': 'sh', // ஶ
  '\u0BB7': 'sh', // ஷ
  '\u0BB8': 's',  // ஸ
  '\u0BB9': 'h',  // ஹ
  '\u0B9C': 'j',  // ஜ
};

const TAMIL_DIGITS: Record<string, string> = {
  '\u0BE6': '0',
  '\u0BE7': '1',
  '\u0BE8': '2',
  '\u0BE9': '3',
  '\u0BEA': '4',
  '\u0BEB': '5',
  '\u0BEC': '6',
  '\u0BED': '7',
  '\u0BEE': '8',
  '\u0BEF': '9',
};

function isTamilLetter(ch: string | undefined): boolean {
  if (!ch) return false;
  return ch in CONSONANTS || ch in INDEPENDENT_VOWELS;
}

/**
 * Transliterates Tamil script characters into conversational Tanglish (Latin script)
 * while preserving any existing English words, numbers, and punctuation.
 */
export function transliterateTamilToTanglish(input: string): string {
  if (!input) return input;

  let result = '';
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (ch in INDEPENDENT_VOWELS) {
      result += INDEPENDENT_VOWELS[ch];
      i += 1;
      continue;
    }

    if (ch in TAMIL_DIGITS) {
      result += TAMIL_DIGITS[ch];
      i += 1;
      continue;
    }

    if (ch in CONSONANTS) {
      let consonant = CONSONANTS[ch];
      const next = input[i + 1];
      const prev = i > 0 ? input[i - 1] : undefined;
      const prev2 = i > 1 ? input[i - 2] : undefined;

      // Common Tanglish voicing / cluster rules for natural spelling
      if (next === PULLI) {
        const afterPulli = input[i + 2];
        // Handle clusters like ச்ச (cch), த்த (tth), ப்ப (pp), ட்ட (tt), ற்ற (tr)
        if (ch === '\u0B9A' && afterPulli === '\u0B9A') {
          consonant = 'ch';
        } else if (ch === '\u0BA4' && afterPulli === '\u0BA4') {
          consonant = 't';
        } else if (ch === '\u0BB1' && afterPulli === '\u0BB1') {
          consonant = 't';
        } else if (ch === '\u0B9E' && afterPulli === '\u0B9A') {
          consonant = 'n';
        }
        result += consonant;
        i += 2;
        continue;
      }

      // Soften stops after nasals or between vowels where standard in Tanglish
      const precededByNasal = prev === PULLI && (
        prev2 === '\u0B99' || // ங்
        prev2 === '\u0B9E' || // ஞ்
        prev2 === '\u0BA3' || // ண்
        prev2 === '\u0BA8' || // ந்
        prev2 === '\u0BA9' || // ன்
        prev2 === '\u0BAE'    // ம்
      );

      if (ch === '\u0B95' && prev === PULLI && prev2 === '\u0B99') {
        consonant = 'g';
      } else if (ch === '\u0B9A' && prev === PULLI && prev2 === '\u0B9E') {
        consonant = 'j';
      } else if (ch === '\u0B9A' && prev === PULLI && prev2 === '\u0B9A') {
        consonant = 'ch';
      } else if (ch === '\u0B9F' && (precededByNasal || (isTamilLetter(prev) && ! (prev === PULLI)))) {
        consonant = 'd';
      } else if (ch === '\u0BA4' && prev === PULLI && prev2 === '\u0BA8') {
        consonant = 'dh';
      } else if (ch === '\u0BAA' && prev === PULLI && prev2 === '\u0BAE') {
        consonant = 'b';
      } else if (ch === '\u0BB1' && prev === PULLI && prev2 === '\u0BA9') {
        consonant = 'dr';
      }

      if (next && next in VOWEL_SIGNS) {
        result += consonant + VOWEL_SIGNS[next];
        i += 2;
      } else {
        result += consonant + 'a';
        i += 1;
      }
      continue;
    }

    result += ch;
    i += 1;
  }

  return result;
}
