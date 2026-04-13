'use client';
import { useState, useCallback, useRef, useEffect } from 'react';

interface UseVoiceOptions {
  onResult?: (text: string) => void;
  continuous?: boolean;
  lang?: string;
}

export function useVoice({ onResult, continuous = false, lang = 'en-US' }: UseVoiceOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const onResultRef = useRef(onResult);

  // Keep callback ref current without re-creating recognition
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    // Check for SpeechRecognition API support
    const SRConstructor =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    setIsSupported(!!SRConstructor);

    if (!SRConstructor) {
      console.warn('[VoiceAI] SpeechRecognition not supported in this browser. Use Chrome or Edge.');
      return;
    }

    try {
      const recognition = new (SRConstructor as new () => SpeechRecognition)();
      recognition.continuous = continuous;
      recognition.interimResults = true;
      recognition.lang = lang;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let text = '';
        for (let i = 0; i < event.results.length; i++) {
          text += event.results[i][0].transcript;
        }
        setTranscript(text);

        // Check if we have a final result
        const lastResult = event.results[event.results.length - 1];
        if (lastResult.isFinal) {
          onResultRef.current?.(text);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.warn('[VoiceAI] Recognition error:', event.error);
        setIsListening(false);

        // If error is "not-allowed", update support status
        if (event.error === 'not-allowed') {
          console.warn('[VoiceAI] Microphone permission denied. Please allow microphone access.');
        }
      };

      recognition.onstart = () => {
        console.log('[VoiceAI] Listening started...');
      };

      recognitionRef.current = recognition;
    } catch (error) {
      console.error('[VoiceAI] Failed to initialize SpeechRecognition:', error);
      setIsSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [continuous, lang]); // Removed onResult from deps — using ref instead

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      console.warn('[VoiceAI] Recognition not available');
      return;
    }

    try {
      // Abort any existing session first
      try { recognition.abort(); } catch { /* ignore */ }

      // Small delay to ensure previous session is fully stopped
      setTimeout(() => {
        try {
          recognition.start();
          setIsListening(true);
          setTranscript('');
          console.log('[VoiceAI] Starting voice recognition...');
        } catch (error) {
          console.error('[VoiceAI] Failed to start:', error);
          setIsListening(false);
        }
      }, 100);
    } catch (error) {
      console.error('[VoiceAI] Error in startListening:', error);
      setIsListening(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      console.log('[VoiceAI] Stopped listening');
    }
  }, []);

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  return { isListening, transcript, isSupported, startListening, stopListening, speak };
}
