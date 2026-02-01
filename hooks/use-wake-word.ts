"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { SpeechRecognition, SpeechRecognitionEvent } from "types/speech-recognition"; // Assuming SpeechRecognition and SpeechRecognitionEvent are imported from a custom types file

interface UseWakeWordOptions {
  wakeWord?: string;
  onWakeWordDetected?: () => void;
  onCommand?: (command: string) => void;
  enabled?: boolean;
}

export function useWakeWord({
  wakeWord = "friday",
  onWakeWordDetected,
  onCommand,
  enabled = false,
}: UseWakeWordOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isWakeWordActive, setIsWakeWordActive] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const wakeWordDetectedRef = useRef(false);
  const commandBufferRef = useRef("");

  const initRecognition = useCallback(() => {
    if (typeof window === "undefined") return null;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.maxAlternatives = 1;

    return recognition;
  }, []);

  const handleResult = useCallback(
    (event: SpeechRecognitionEvent) => {
      const results = Array.from(event.results);
      const lastResult = results[results.length - 1];

      if (!lastResult) return;

      const currentTranscript = lastResult[0].transcript.toLowerCase().trim();
      setTranscript(currentTranscript);

      // Check for wake word
      if (!wakeWordDetectedRef.current && currentTranscript.includes(wakeWord.toLowerCase())) {
        wakeWordDetectedRef.current = true;
        setIsWakeWordActive(true);
        commandBufferRef.current = "";
        onWakeWordDetected?.();
        return;
      }

      // If wake word is active, collect command
      if (wakeWordDetectedRef.current) {
        const command = currentTranscript
          .replace(new RegExp(wakeWord, "gi"), "")
          .trim();

        if (lastResult.isFinal && command.length > 2) {
          wakeWordDetectedRef.current = false;
          setIsWakeWordActive(false);
          onCommand?.(command);
        }
      }
    },
    [wakeWord, onWakeWordDetected, onCommand]
  );

  const startListening = useCallback(async () => {
    setError(null);

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });

      const recognition = initRecognition();
      if (!recognition) return;

      recognition.onresult = handleResult;

      recognition.onerror = (event) => {
        console.error("[v0] Speech recognition error:", event.error);
        if (event.error === "not-allowed") {
          setError("Microphone access denied");
          setIsListening(false);
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setError(`Recognition error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        // Auto-restart if still supposed to be listening
        if (recognitionRef.current && isListening) {
          try {
            recognitionRef.current.start();
          } catch (e) {
            console.log("[v0] Recognition already started");
          }
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsListening(true);
    } catch (err) {
      console.error("[v0] Failed to start listening:", err);
      setError("Failed to access microphone");
    }
  }, [initRecognition, handleResult, isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
    setIsWakeWordActive(false);
    wakeWordDetectedRef.current = false;
  }, []);

  const resetWakeWord = useCallback(() => {
    wakeWordDetectedRef.current = false;
    setIsWakeWordActive(false);
    commandBufferRef.current = "";
  }, []);

  // Start/stop based on enabled prop
  useEffect(() => {
    if (enabled && !isListening) {
      startListening();
    } else if (!enabled && isListening) {
      stopListening();
    }
  }, [enabled, isListening, startListening, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    isListening,
    isWakeWordActive,
    transcript,
    error,
    startListening,
    stopListening,
    resetWakeWord,
  };
}
