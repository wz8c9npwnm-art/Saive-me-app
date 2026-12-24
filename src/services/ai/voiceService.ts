/**
 * Browser-native voice interaction helpers for ARIA (Web Speech API).
 * Provides honest feature detection so voice buttons only appear or activate
 * when the current browser genuinely supports them.
 */

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isVoiceInputSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isVoiceOutputSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export interface VoiceInputSession {
  stop: () => void;
  abort: () => void;
}

export function startVoiceInput(callbacks: {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError: (friendlyMessage: string) => void;
  onEnd: () => void;
}): VoiceInputSession | null {
  const Ctor = getSpeechRecognitionConstructor();
  if (!Ctor) {
    callbacks.onError('Voice input is not supported in this browser.');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = 'en-NG';
  recognition.continuous = false;
  recognition.interimResults = true;

  let finalTranscript = '';

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalTranscript += text;
      } else {
        interim += text;
      }
    }
    const combined = `${finalTranscript}${interim}`.trim();
    if (combined) {
      callbacks.onTranscript(combined, Boolean(finalTranscript && !interim));
    }
  };

  recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      callbacks.onError(
        'Microphone permission was denied. Allow microphone access in your browser settings to dictate messages.'
      );
      return;
    }
    if (event.error === 'no-speech') {
      callbacks.onError('No speech was detected. Tap the microphone and try again.');
      return;
    }
    if (event.error === 'aborted') {
      return;
    }
    callbacks.onError('Voice input stopped unexpectedly. Please type your message or try again.');
  };

  recognition.onend = () => {
    callbacks.onEnd();
  };

  try {
    recognition.start();
  } catch {
    callbacks.onError('Could not start voice input right now. Please try again.');
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if recognition already ended.
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        // Ignore abort errors.
      }
    },
  };
}

/**
 * Strips light markdown formatting so spoken read-aloud output sounds natural.
 */
function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopSpeaking(): void {
  if (!isVoiceOutputSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Safe no-op
  }
}

export function speakText(
  text: string,
  callbacks?: { onEnd?: () => void; onError?: () => void }
): boolean {
  if (!isVoiceOutputSupported()) return false;
  stopSpeaking();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return false;

  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.lang = 'en-NG';
  utterance.rate = 0.98;
  utterance.pitch = 1;

  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onError?.();

  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}
