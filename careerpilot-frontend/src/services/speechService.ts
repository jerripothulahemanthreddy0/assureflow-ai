export interface RecognitionHandlers {
  onStart?: () => void;
  onInterim?: (text: string) => void;
  onFinal?: (text: string) => void;
  onError?: (code: string, message: string) => void;
  onEnd?: () => void;
}

export interface RecognitionController {
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type RecognitionCtor = new () => any;

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export function isSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function createRecognition(handlers: RecognitionHandlers): RecognitionController | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.continuous = true;
  recognition.interimResults = true;

  recognition.onstart = () => handlers.onStart?.();

  recognition.onresult = (event: any) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const transcript = result[0]?.transcript ?? '';
      if (result.isFinal) {
        handlers.onFinal?.(transcript);
      } else {
        interim += transcript;
      }
    }
    handlers.onInterim?.(interim);
  };

  recognition.onerror = (event: any) => {
    handlers.onError?.(event?.error || 'unknown', event?.message || '');
  };

  recognition.onend = () => handlers.onEnd?.();

  return {
    start: () => {
      try {
        recognition.start();
      } catch {
        handlers.onError?.('start', 'Recognition could not be started.');
      }
    },
    stop: () => {
      try {
        recognition.stop();
      } catch {
        /* ignore */
      }
    },
    abort: () => {
      try {
        recognition.abort();
      } catch {
        /* ignore */
      }
    },
  };
}

export interface SpeakOptions {
  voiceName?: string;
  rate?: number;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!isSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function speak(text: string, options: SpeakOptions = {}): void {
  if (!isSynthesisSupported() || !text.trim()) {
    options.onError?.('Speech synthesis is not supported in this browser.');
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  if (options.voiceName) {
    const voice = getVoices().find((v) => v.name === options.voiceName);
    if (voice) utterance.voice = voice;
  }
  utterance.rate = options.rate ?? 1;
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.('Speech synthesis failed.');
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (isSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function mapRecognitionError(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. You can type your answer instead.';
    case 'no-speech':
      return 'No speech was detected. Please try again or type your answer.';
    case 'audio-capture':
      return 'A microphone is not available on this device.';
    case 'network':
      return 'A network error occurred during speech recognition.';
    case 'aborted':
      return 'Recognition was stopped.';
    default:
      return `Speech recognition error: ${code}`;
  }
}