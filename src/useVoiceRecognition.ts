import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  }
}

interface UseVoiceRecognitionOptions {
  samples: string[];
  onTranscript: (text: string) => void;
  simulateDelayMs?: number;
}

export function useVoiceRecognition({
  samples,
  onTranscript,
  simulateDelayMs = 1300,
}: UseVoiceRecognitionOptions) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const simTimerRef = useRef<number | null>(null);
  const sampleIndexRef = useRef(0);
  const onTranscriptRef = useRef(onTranscript);
  const isListeningRef = useRef(false);

  onTranscriptRef.current = onTranscript;

  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    if (simTimerRef.current !== null) {
      window.clearTimeout(simTimerRef.current);
      simTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
  }, []);

  const fallbackWithSample = useCallback(() => {
    const sample = samples[sampleIndexRef.current % samples.length];
    sampleIndexRef.current += 1;
    stopListening();
    onTranscriptRef.current(sample);
  }, [samples, stopListening]);

  const startListening = useCallback(() => {
    stopListening();
    isListeningRef.current = true;
    setIsListening(true);

    const SpeechRecognition =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'zh-CN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        let receivedResult = false;

        recognition.onresult = (event) => {
          receivedResult = true;
          const transcript = event.results?.[0]?.[0]?.transcript?.trim();
          stopListening();
          if (transcript) {
            onTranscriptRef.current(transcript);
          } else {
            fallbackWithSample();
          }
        };

        recognition.onerror = () => {
          if (!receivedResult && isListeningRef.current) {
            fallbackWithSample();
          }
        };

        recognition.onend = () => {
          if (isListeningRef.current && !receivedResult) {
            stopListening();
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        return;
      } catch {
        // Fall through to simulated recognition below
      }
    }

    simTimerRef.current = window.setTimeout(() => {
      fallbackWithSample();
    }, simulateDelayMs);
  }, [fallbackWithSample, simulateDelayMs, stopListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    startListening,
    stopListening,
  };
}
