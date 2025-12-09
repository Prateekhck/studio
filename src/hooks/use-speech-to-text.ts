'use client';

import { useEffect, useState, useRef } from 'react';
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

  const startListening = () => {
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
      for (let i = 0; i < event.results.length; i++) {
          const transcriptSegment = event.results[i];
          if (transcriptSegment.isFinal) {
              finalTranscript += transcriptSegment[0].transcript;
          }
      }
      setTranscript(finalTranscript);
    };

    // Fired when the speech recognition service has disconnected
    recognition.onend = () => {
      setIsListening(false);
      // Automatically stop listening if there was no final transcript
      if (!transcript) {
        setTranscript('');
      }
    };
    
    recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
    }

    setTranscript('');
    setIsListening(true);
    recognition.start();
  };

  const stopListening = () => {
    if (!isListening || !recognitionRef.current) {
      return;
    }
    recognitionRef.current.stop();
    setIsListening(false);
  };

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
