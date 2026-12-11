export interface LanguageOption {
  code: string;
  label: string;
  /** BCP-47 tag passed to SpeechRecognition.lang (defaults to `code`). */
  recognitionLang?: string;
  /** Optional post-processing mode for mixed/romanized output. */
  transliterate?: 'tanglish';
}

export const CUSTOM_LANGUAGE_CODE = 'custom';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: '', label: 'Auto (Browser Default)', recognitionLang: '' },
  {
    code: 'tanglish',
    label: 'Tanglish (Tamil + English)',
    recognitionLang: 'ta-IN',
    transliterate: 'tanglish',
  },
  // English
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-AU', label: 'English (Australia)' },
  { code: 'en-CA', label: 'English (Canada)' },
  { code: 'en-SG', label: 'English (Singapore)' },
  { code: 'en-ZA', label: 'English (South Africa)' },
  // Indian & South Asian
  { code: 'ta-IN', label: 'Tamil (India)' },
  { code: 'ta-SG', label: 'Tamil (Singapore)' },
  { code: 'ta-LK', label: 'Tamil (Sri Lanka)' },
  { code: 'ta-MY', label: 'Tamil (Malaysia)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'te-IN', label: 'Telugu (India)' },
  { code: 'ml-IN', label: 'Malayalam (India)' },
  { code: 'kn-IN', label: 'Kannada (India)' },
  { code: 'bn-IN', label: 'Bengali (India)' },
  { code: 'bn-BD', label: 'Bengali (Bangladesh)' },
  { code: 'mr-IN', label: 'Marathi (India)' },
  { code: 'gu-IN', label: 'Gujarati (India)' },
  { code: 'pa-Guru-IN', label: 'Punjabi (India)' },
  { code: 'ur-IN', label: 'Urdu (India)' },
  { code: 'ur-PK', label: 'Urdu (Pakistan)' },
  { code: 'ne-NP', label: 'Nepali (Nepal)' },
  { code: 'si-LK', label: 'Sinhala (Sri Lanka)' },
  // European
  { code: 'es-ES', label: 'Spanish (Spain)' },
  { code: 'es-MX', label: 'Spanish (Mexico)' },
  { code: 'es-US', label: 'Spanish (US)' },
  { code: 'fr-FR', label: 'French (France)' },
  { code: 'fr-CA', label: 'French (Canada)' },
  { code: 'de-DE', label: 'German (Germany)' },
  { code: 'it-IT', label: 'Italian (Italy)' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'pt-PT', label: 'Portuguese (Portugal)' },
  { code: 'nl-NL', label: 'Dutch (Netherlands)' },
  { code: 'ru-RU', label: 'Russian (Russia)' },
  { code: 'uk-UA', label: 'Ukrainian (Ukraine)' },
  { code: 'pl-PL', label: 'Polish (Poland)' },
  { code: 'sv-SE', label: 'Swedish (Sweden)' },
  { code: 'nb-NO', label: 'Norwegian (Norway)' },
  { code: 'da-DK', label: 'Danish (Denmark)' },
  { code: 'fi-FI', label: 'Finnish (Finland)' },
  { code: 'el-GR', label: 'Greek (Greece)' },
  { code: 'cs-CZ', label: 'Czech (Czechia)' },
  { code: 'ro-RO', label: 'Romanian (Romania)' },
  { code: 'hu-HU', label: 'Hungarian (Hungary)' },
  { code: 'tr-TR', label: 'Turkish (Turkey)' },
  // East & Southeast Asian
  { code: 'zh-CN', label: 'Chinese, Mandarin (Simplified)' },
  { code: 'zh-TW', label: 'Chinese, Mandarin (Traditional)' },
  { code: 'yue-Hant-HK', label: 'Chinese, Cantonese (Hong Kong)' },
  { code: 'ja-JP', label: 'Japanese (Japan)' },
  { code: 'ko-KR', label: 'Korean (South Korea)' },
  { code: 'id-ID', label: 'Indonesian (Indonesia)' },
  { code: 'ms-MY', label: 'Malay (Malaysia)' },
  { code: 'th-TH', label: 'Thai (Thailand)' },
  { code: 'vi-VN', label: 'Vietnamese (Vietnam)' },
  { code: 'fil-PH', label: 'Filipino (Philippines)' },
  // Middle Eastern & African
  { code: 'ar-SA', label: 'Arabic (Saudi Arabia)' },
  { code: 'ar-AE', label: 'Arabic (UAE)' },
  { code: 'ar-EG', label: 'Arabic (Egypt)' },
  { code: 'he-IL', label: 'Hebrew (Israel)' },
  { code: 'fa-IR', label: 'Persian (Iran)' },
  { code: 'sw-KE', label: 'Swahili (Kenya)' },
  { code: 'af-ZA', label: 'Afrikaans (South Africa)' },
  // Custom fallback for any other BCP-47 locale
  { code: CUSTOM_LANGUAGE_CODE, label: 'Other (Custom BCP-47)...' },
];

export interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

export interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

export interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

export interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

export interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

export interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  onresult: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: SpeechRecognitionInstance, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: SpeechRecognitionInstance, ev: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}
