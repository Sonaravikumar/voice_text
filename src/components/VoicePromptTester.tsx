import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import logo from '../assets/logo.png';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { CUSTOM_LANGUAGE_CODE, SUPPORTED_LANGUAGES } from '../types/speech';
import { detectSpokenLanguageLabel } from '../utils/languageDetect';
import { transliterateTamilToTanglish } from '../utils/tanglish';

interface PromptMessage {
  id: string;
  text: string;
  languageLabel: string;
  detectedScript: string | null;
}

interface VoicePromptTesterProps {
  onLogout?: () => void;
}

/**
 * ChatGPT-style voice-to-text prompt composer with auto speech recognition,
 * Tanglish transliteration, and a searchable language popover menu.
 */
export function VoicePromptTester({ onLogout }: VoicePromptTesterProps) {
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [customLanguage, setCustomLanguage] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<PromptMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedOption = SUPPORTED_LANGUAGES.find((lang) => lang.code === selectedLanguage);
  const recognitionLang =
    selectedLanguage === CUSTOM_LANGUAGE_CODE
      ? customLanguage.trim()
      : (selectedOption?.recognitionLang ?? selectedLanguage);
  const transformTranscript =
    selectedOption?.transliterate === 'tanglish' ? transliterateTamilToTanglish : undefined;

  const activeLanguageLabel = useMemo(() => {
    if (selectedLanguage === CUSTOM_LANGUAGE_CODE) {
      return customLanguage.trim() || 'Custom';
    }
    if (!selectedLanguage) return 'Auto';
    if (selectedLanguage === 'tanglish') return 'Tanglish';
    return selectedOption?.label.split(' (')[0] ?? selectedLanguage;
  }, [customLanguage, selectedLanguage, selectedOption]);

  const handleFinalTranscript = useCallback((chunk: string) => {
    setDraft((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed} ${chunk}` : chunk;
    });
  }, []);

  const {
    isSupported,
    isListening,
    hasError,
    interimTranscript,
    statusMessage,
    setStatusMessage,
    stopListening,
    toggleListening,
  } = useSpeechRecognition({
    language: recognitionLang,
    onFinalTranscript: handleFinalTranscript,
    transformTranscript,
  });

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [draft]);

  // Close language popover on outside click or Escape
  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const filteredLanguages = useMemo(() => {
    const query = menuSearch.trim().toLowerCase();
    const presets = SUPPORTED_LANGUAGES.filter((l) => l.code !== CUSTOM_LANGUAGE_CODE);
    if (!query) return presets;
    return presets.filter(
      (lang) =>
        lang.label.toLowerCase().includes(query) ||
        lang.code.toLowerCase().includes(query)
    );
  }, [menuSearch]);

  const selectLanguage = (code: string, customCode?: string) => {
    if (isListening) {
      stopListening();
    }
    setSelectedLanguage(code);
    if (customCode !== undefined) {
      setCustomLanguage(customCode);
    }
    setIsMenuOpen(false);
    setMenuSearch('');
  };

  const handleSubmitPrompt = () => {
    const text = draft.trim();
    if (!text) return;

    const detected = detectSpokenLanguageLabel(text);
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text,
        languageLabel: activeLanguageLabel,
        detectedScript: detected,
      },
    ]);
    setDraft('');
  };

  const handleCopyText = async (text: string, id: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1500);
    } catch {
      setStatusMessage('Unable to copy prompt to clipboard.');
    }
  };

  const detectedDraftScript = useMemo(() => detectSpokenLanguageLabel(draft), [draft]);
  const isErrorStatus = hasError || !isSupported;

  return (
    <div className="chat-shell">
      <header className="chat-header">
        <div className="brand">
          <img src={logo} alt="AI Voice Assistant logo" className="brand-logo" />
          <span>Welcome to AI Assistant</span>
        </div>
        <div className="header-actions">
          {messages.length > 0 && (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setMessages([])}
            >
              Clear history
            </button>
          )}
          {onLogout && (
            <button
              type="button"
              className="ghost-btn"
              onClick={onLogout}
            >
              Sign out
            </button>
          )}
        </div>
      </header>

      <main className="chat-thread">
        {messages.length === 0 ? (
          <div className="empty-state">
            <img src={logo} alt="AI Voice Assistant logo" className="empty-logo" />
            <h1>What would you like to say?</h1>
            <p>
              Tap the microphone and speak naturally — speech is recognized automatically.
              Switch to <strong>Preferred Languages</strong> in the menu.
            </p>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((msg) => (
              <article key={msg.id} className="message-item">
                <div className="message-meta">
                  <span className="meta-pill">{msg.languageLabel}</span>
                  {msg.detectedScript && (
                    <span className="meta-pill subtle">Detected: {msg.detectedScript}</span>
                  )}
                </div>
                <div className="message-bubble">
                  <p>{msg.text}</p>
                  <button
                    type="button"
                    className="copy-chip"
                    onClick={() => handleCopyText(msg.text, msg.id)}
                  >
                    {copiedId === msg.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <footer className="composer-dock">
        {(interimTranscript || isListening || isErrorStatus) && (
          <div className={`live-banner${isListening ? ' listening' : ''}${isErrorStatus ? ' error' : ''}`} aria-live="polite">
            {interimTranscript ? (
              <span>Hearing: &ldquo;{interimTranscript}&rdquo;</span>
            ) : (
              <span>{statusMessage}</span>
            )}
          </div>
        )}

        <div className={`composer-box${isListening ? ' listening' : ''}`}>
          <textarea
            ref={textareaRef}
            id="promptBox"
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmitPrompt();
              }
            }}
            placeholder="Type... or tap the mic to speak..."
            aria-label="Prompt text"
          />

          <div className="composer-toolbar">
            <div className="toolbar-left" ref={menuRef}>
              <button
                type="button"
                className={`lang-pill${isMenuOpen ? ' open' : ''}`}
                onClick={() => setIsMenuOpen((prev) => !prev)}
                aria-expanded={isMenuOpen}
                aria-haspopup="listbox"
                title="Choose recognition language"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>{activeLanguageLabel}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {detectedDraftScript && (
                <span className="detected-tag">Detected: {detectedDraftScript}</span>
              )}

              {isMenuOpen && (
                <div className="lang-popover" role="listbox" aria-label="Recognition languages">
                  <div className="popover-search">
                    <input
                      type="text"
                      value={menuSearch}
                      onChange={(e) => setMenuSearch(e.target.value)}
                      placeholder="Search language or BCP-47 (e.g. fr-CA)..."
                      autoFocus
                    />
                  </div>
                  <div className="popover-list">
                    {filteredLanguages.map((lang) => {
                      const isActive = lang.code === selectedLanguage;
                      return (
                        <button
                          key={lang.code || 'auto'}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          className={`popover-item${isActive ? ' active' : ''}`}
                          onClick={() => selectLanguage(lang.code)}
                        >
                          <span className="item-label">{lang.label}</span>
                          <span className="item-code">{lang.code || 'auto'}</span>
                        </button>
                      );
                    })}

                    {menuSearch.trim() && (
                      <button
                        type="button"
                        className="popover-item custom-trigger"
                        onClick={() => selectLanguage(CUSTOM_LANGUAGE_CODE, menuSearch.trim())}
                      >
                        <span className="item-label">
                          Use custom code &ldquo;{menuSearch.trim()}&rdquo;
                        </span>
                        <span className="item-code">BCP-47</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="toolbar-right">
              {draft.trim() && (
                <>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => setDraft('')}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => handleCopyText(draft, 'draft')}
                  >
                    {copiedId === 'draft' ? 'Copied' : 'Copy'}
                  </button>
                </>
              )}

              <button
                type="button"
                className={`icon-btn mic-btn${isListening ? ' listening' : ''}`}
                disabled={!isSupported}
                onClick={toggleListening}
                aria-label={isListening ? 'Stop microphone' : 'Start microphone'}
                title={isListening ? 'Stop microphone' : 'Start microphone'}
              >
                {isListening ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                className="icon-btn send-btn"
                disabled={!draft.trim()}
                onClick={handleSubmitPrompt}
                aria-label="Add prompt"
                title="Add prompt (Enter)"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <p className="composer-hint">
          &copy; 2026 AI Voice Assistant by Sona &middot; Powered by the Web Speech API (best in Chrome or Edge).
        </p>
      </footer>
    </div>
  );
}
