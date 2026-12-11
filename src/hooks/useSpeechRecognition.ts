import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  SpeechRecognitionConstructor,
  SpeechRecognitionErrorEvent,
  SpeechRecognitionEvent,
  SpeechRecognitionInstance,
} from '../types/speech';

interface UseSpeechRecognitionOptions {
  language: string;
  onFinalTranscript: (transcript: string) => void;
  transformTranscript?: (transcript: string) => string;
}

interface UseSpeechRecognitionResult {
  isSupported: boolean;
  isListening: boolean;
  hasError: boolean;
  interimTranscript: string;
  statusMessage: string;
  setStatusMessage: (message: string) => void;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition;
}

/**
 * Manages browser Web Speech API dictation lifecycle, interim results, and errors.
 */
export function useSpeechRecognition({
  language,
  onFinalTranscript,
  transformTranscript,
}: UseSpeechRecognitionOptions): UseSpeechRecognitionResult {
  const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
  const isSupported = Boolean(SpeechRecognitionCtor);

  const [isListening, setIsListening] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [statusMessage, setStatusMessage] = useState(
    isSupported
      ? 'Ready. Tap the mic and speak.'
      : 'Web Speech API is not supported in this browser. Please test in Chrome or Edge.'
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const hasErrorRef = useRef(false);
  const isUnmountedRef = useRef(false);
  const onFinalTranscriptRef = useRef(onFinalTranscript);
  const transformTranscriptRef = useRef(transformTranscript);

  useEffect(() => {
    onFinalTranscriptRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    transformTranscriptRef.current = transformTranscript;
  }, [transformTranscript]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionCtor || isListening) return;

    const recognition = new SpeechRecognitionCtor();
    if (language) {
      recognition.lang = language;
    }
    recognition.interimResults = true;
    recognition.continuous = true;

    let finalBuffer = '';
    let latestInterim = '';

    recognition.onstart = () => {
      hasErrorRef.current = false;
      setHasError(false);
      setIsListening(true);
      setInterimTranscript('');
      setStatusMessage('Listening... Speak now, and tap stop when you’re done to transcribe.');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalized = '';
      let interim = '';

      for (let i = 0; i < event.results.length; i++) {
        const text = event.results[i][0]?.transcript?.trim();
        if (!text) continue;
        if (event.results[i].isFinal) {
          finalized += finalized ? ` ${text}` : text;
        } else {
          interim += interim ? ` ${text}` : text;
        }
      }

      finalBuffer = finalized;
      latestInterim = interim;
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      hasErrorRef.current = true;
      setHasError(true);
      setIsListening(false);
      setInterimTranscript('');
      const message =
        event.error === 'no-speech' || event.error === 'audio-capture'
          ? 'It seems like you didn’t speak or your mic isn’t audible.'
          : event.error;
      setStatusMessage(message);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript('');

      if (!isUnmountedRef.current) {
        const combined = `${finalBuffer} ${latestInterim}`.trim();
        if (combined) {
          const transform = transformTranscriptRef.current;
          onFinalTranscriptRef.current(transform ? transform(combined) : combined);
        }
      }

      if (!hasErrorRef.current) {
        setStatusMessage('Stopped.');
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [SpeechRecognitionCtor, isListening, language]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  useEffect(() => {
    isUnmountedRef.current = false;
    return () => {
      isUnmountedRef.current = true;
      recognitionRef.current?.abort();
    };
  }, []);

  return {
    isSupported,
    isListening,
    hasError,
    interimTranscript,
    statusMessage,
    setStatusMessage,
    startListening,
    stopListening,
    toggleListening,
  };
}
