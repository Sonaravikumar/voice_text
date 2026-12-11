# Voice Prompt Studio (`voice_text`)

A zero-API-cost, ChatGPT-style voice-to-text prompt studio powered by React, TypeScript, Vite, and the browser's built-in Web Speech API.

## Features

- **Real-time voice dictation**: Streams live interim transcripts (`continuous` + `interimResults`) as you speak and appends finalized chunks to the prompt composer.
- **Tanglish transliteration**: Selecting **Tanglish (Tamil + English)** recognizes Tamil speech (`ta-IN`) and transliterates Tamil script into conversational Latin-script Tanglish while preserving English words, numbers, and punctuation.
- **Searchable language picker + custom BCP-47 tags**: Supports **Auto (Browser Default)**, regional presets across English, Indian & South Asian, European, East & Southeast Asian, and Middle Eastern & African locales, plus any custom BCP-47 tag (e.g., `fr-CA`).
- **Script & language detection**: Automatically detects and tags the script/language of your draft and submitted prompts (including `Tanglish`, `English / Latin`, Tamil, Hindi, Telugu, Malayalam, Kannada, and more).
- **Prompt history & clipboard copy**: Submit prompts with `Enter` (`Shift + Enter` for a new line), copy either the active draft or any saved prompt in one click, and clear drafts or history anytime.
- **HTTPS-ready dev server**: Uses `@vitejs/plugin-basic-ssl` with `host: true` so browser microphone permissions work out of the box on `localhost` and over your local network.

## Tech Stack

- **UI**: React 19, TypeScript
- **Build & Dev Server**: Vite 6, `@vitejs/plugin-react`, `@vitejs/plugin-basic-ssl`
- **Speech Engine**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)

## Browser Requirements

- **Chrome or Edge** (desktop or Android) is recommended, as the Web Speech API is not supported in all browsers.
- **Microphone access** must be allowed when prompted.
- Because the local dev server uses a self-signed certificate via `@vitejs/plugin-basic-ssl`, your browser may show a security warning on first visit—proceed past it to enable microphone access over HTTPS.

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm run dev
   ```

   Open the HTTPS URL printed in the terminal (for example, `https://localhost:5173`).

3. **Build for production**

   ```bash
   npm run build
   ```

4. **Preview the production build**

   ```bash
   npm run preview
   ```

## Project Structure

```text
src/
├── components/
│   └── VoicePromptTester.tsx   # Chat-style prompt composer, history, and language popover
├── hooks/
│   └── useSpeechRecognition.ts # Web Speech API lifecycle, interim results, and error handling
├── types/
│   └── speech.ts               # Language presets and Web Speech API TypeScript definitions
├── utils/
│   ├── languageDetect.ts       # Script/language detection for recognized text
│   └── tanglish.ts             # Tamil-to-Tanglish romanization utility
├── App.tsx
├── index.css
└── main.tsx
```
