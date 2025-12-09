'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import useLocalStorage from './use-local-storage';

interface SpeechToTextOptions {
  lang?: string;
  interimResults?: boolean;
  continuous?: boolean;
}

// Extend the global Window interface for browsers that use webkitSpeechRecognition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export function useSpeechToText(options?: SpeechToTextOptions) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [hasBrowserSupport, setHasBrowserSupport] = useState(false);

  // We use a ref to hold the recognition instance, so it's stable across re-renders
  const recognitionRef = useRef<any | null>(null);

  // Persist language preference
  const [lang, setLang] = useLocalStorage('speech-lang', options?.lang || 'en-US');

  useEffect(() => {
    // Check for browser support on component mount
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setHasBrowserSupport(true);
      recognitionRef.current = new SpeechRecognition();
    } else {
      setHasBrowserSupport(false);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!isListening || !recognitionRef.current) {
      return;
    }
    recognitionRef.current.stop();
    setIsListening(false);
  }, [isListening]);


  const startListening = useCallback(() => {
    if (isListening || !recognitionRef.current) {
      return;
    }
    
    const recognition = recognitionRef.current;
    
    recognition.lang = lang;
    recognition.interimResults = options?.interimResults ?? true;
    recognition.continuous = options?.continuous ?? true;

    // Fired when the speech recognition service returns a result
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptSegment = event.results[i];
          if (transcriptSegment.isFinal) {
              finalTranscript += transcriptSegment[0].transcript;
          } else {
              interimTranscript += transcriptSegment[0].transcript;
          }
      }
      setTranscript(finalTranscript || interimTranscript);
    };

    // Fired when the speech recognition service has disconnected
    recognition.onend = () => {
      // The onend event can fire prematurely, so we only stop listening if the user intended to.
      // The `isListening` state will be our source of truth.
      if (isListening) {
        setIsListening(false);
        setTranscript('');
      }
    };
    
    recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
            alert('Microphone access was denied. Please enable it in your browser settings.');
        }
        setIsListening(false);
    }

    setTranscript('');
    setIsListening(true);
    recognition.start();
  }, [isListening, lang, options]);


  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    hasBrowserSupport,
    lang,
    setLang
  };
}
