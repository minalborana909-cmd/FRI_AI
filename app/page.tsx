"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { VoiceWave } from "@/components/friday/voice-wave";
import { HudDisplay } from "@/components/friday/hud-display";
import { StatusPanel } from "@/components/friday/status-panel";
import { DataPanel } from "@/components/friday/data-panel";
import { CommandInput } from "@/components/friday/command-input";
import { SpeechRecognition, SpeechRecognitionEvent } from "types/web";
import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

type Status = "idle" | "listening" | "processing" | "speaking";
type DeviceMode = "desktop" | "mobile";

// Clean markdown and special characters from text for natural speech
function cleanTextForSpeech(text: string): string {
  return text
    // Convert F.R.I.D.A.Y. to Friday for natural speech
    .replace(/F\.R\.I\.D\.A\.Y\./gi, "Friday")
    .replace(/F\.R\.I\.D\.A\.Y/gi, "Friday")
    .replace(/FRIDAY/gi, "Friday")
    // Remove bold/italic markers
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    // Remove headers
    .replace(/#{1,6}\s*/g, "")
    // Remove bullet points and numbered lists
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    // Remove links but keep text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove extra whitespace
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

interface ConversationState {
  status: Status;
  transcript: string;
  response: string;
  activeIntent?: string;
}

export default function FridayPage() {
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop");
  const [conversation, setConversation] = useState<ConversationState>({
    status: "idle",
    transcript: "",
    response: "",
  });
  const [weatherData, setWeatherData] = useState<{
    temp: number;
    condition: string;
    location: string;
  }>({
    temp: 72,
    condition: "Partly Cloudy",
    location: "New York, NY",
  });
  const [newsData, setNewsData] = useState<{
    headline: string;
    source: string;
  }>({
    headline: "Tech Giants Report Record Earnings in Q4",
    source: "Reuters",
  });
  const [stockData, setStockData] = useState<{
    symbol: string;
    price: number;
    change: number;
  }>({
    symbol: "AAPL",
    price: 178.52,
    change: 2.34,
  });
  const [cryptoData, setCryptoData] = useState<{
    symbol: string;
    price: number;
    change: number;
  }>({
    symbol: "BTC",
    price: 43250,
    change: -1.25,
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wakeWordDetectedRef = useRef(false);

  // Initialize speech recognition
  const initSpeechRecognition = useCallback(() => {
    if (typeof window === "undefined") return null;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Speech Recognition not supported
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    return recognition;
  }, []);

  // Find the best female voice available
  const findFemaleVoice = useCallback(() => {
    const voices = window.speechSynthesis.getVoices();
    
    // Priority list of female voice names (most preferred first)
    const femaleVoiceNames = [
      "Samantha",           // macOS
      "Karen",              // macOS Australian
      "Victoria",           // macOS
      "Moira",              // macOS Irish
      "Fiona",              // macOS Scottish
      "Google UK English Female",
      "Google US English",  // Often female
      "Microsoft Zira",     // Windows
      "Microsoft Hazel",    // Windows UK
      "Microsoft Susan",    // Windows UK
    ];
    
    // First try exact matches from our priority list
    for (const name of femaleVoiceNames) {
      const voice = voices.find((v) => v.name.includes(name));
      if (voice) return voice;
    }
    
    // Then try any voice with "female" in the name
    const femaleVoice = voices.find(
      (v) => v.name.toLowerCase().includes("female") && v.lang.startsWith("en")
    );
    if (femaleVoice) return femaleVoice;
    
    // Finally, try to find any English voice (prefer not "David", "James", etc.)
    const maleNames = ["david", "james", "daniel", "alex", "tom", "mark", "google uk english male"];
    const englishVoice = voices.find(
      (v) => v.lang.startsWith("en") && !maleNames.some((m) => v.name.toLowerCase().includes(m))
    );
    
    return englishVoice || voices.find((v) => v.lang.startsWith("en")) || voices[0];
  }, []);

  // Play voice response using browser speech synthesis with smooth synced text display
  const playVoiceResponse = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      setConversation((prev) => ({ ...prev, status: "speaking", response: "" }));

      // Use browser speech synthesis (works without API key)
      if (typeof window === "undefined" || !window.speechSynthesis) {
        setConversation((prev) => ({ ...prev, response: text, status: "idle" }));
        resolve();
        return;
      }

      const speak = () => {
        // Cancel any ongoing speech first
        window.speechSynthesis.cancel();
        
        // Clean markdown formatting for natural speech
        const cleanText = cleanTextForSpeech(text);
        const totalChars = cleanText.length;
        let animationFrameId: number | null = null;
        let startTime: number | null = null;
        let isSpeaking = false;
        let lastCharIndex = -1;
        
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const speechRate = 0.95;
        utterance.rate = speechRate;
        utterance.pitch = 1.1;
        utterance.volume = 1.0;

        // Always use female voice
        const femaleVoice = findFemaleVoice();
        if (femaleVoice) {
          utterance.voice = femaleVoice;
        }

        // Estimate speech duration: ~14 chars per second at rate 1.0
        const charsPerSecond = 14 * speechRate;
        const estimatedDuration = (totalChars / charsPerSecond) * 1000;

        const cleanup = () => {
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
          }
          isSpeaking = false;
        };

        // Smooth character-by-character animation using requestAnimationFrame
        const animateText = (timestamp: number) => {
          if (!isSpeaking) return;
          if (!startTime) startTime = timestamp;
          
          const elapsed = timestamp - startTime;
          const progress = Math.min(elapsed / estimatedDuration, 1);
          const charIndex = Math.floor(progress * totalChars);
          
          // Only update state when charIndex actually changes
          if (charIndex !== lastCharIndex) {
            lastCharIndex = charIndex;
            setConversation((prev) => ({ 
              ...prev, 
              response: cleanText.substring(0, charIndex + 1) 
            }));
          }
          
          if (progress < 1 && isSpeaking) {
            animationFrameId = requestAnimationFrame(animateText);
          }
        };

        utterance.onstart = () => {
          isSpeaking = true;
          startTime = null;
          lastCharIndex = -1;
          animationFrameId = requestAnimationFrame(animateText);
        };

        utterance.onend = () => {
          cleanup();
          // Ensure full text is displayed
          setConversation((prev) => ({ ...prev, response: cleanText, status: "idle" }));
          wakeWordDetectedRef.current = false;
          resolve();
        };

        utterance.onerror = () => {
          cleanup();
          setConversation((prev) => ({ ...prev, response: cleanText, status: "idle" }));
          resolve();
        };

        window.speechSynthesis.speak(utterance);
      };

      // Voices may not be loaded yet, wait for them
      if (window.speechSynthesis.getVoices().length === 0) {
        window.speechSynthesis.onvoiceschanged = speak;
      } else {
        speak();
      }
    });
  }, [findFemaleVoice]);

  // Execute action (open URL, search, message, etc.)
  const executeAction = useCallback((action: { type: string; url?: string; appName?: string }) => {
    if (action.url) {
      // Open the URL in a new tab for all action types
      window.open(action.url, "_blank", "noopener,noreferrer");
    }
  }, []);

  // Process command with AI
  const processCommand = useCallback(async (command: string) => {
    setConversation((prev) => ({
      ...prev,
      status: "processing",
      transcript: command,
      response: "",
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: command }),
      });

      const data = await response.json();

      // Update data panels based on intent
      if (data.intent === "weather" && data.data) {
        setWeatherData(data.data);
      } else if (data.intent === "news" && data.data) {
        setNewsData(data.data);
      } else if (data.intent === "stocks" && data.data) {
        setStockData(data.data);
      } else if (data.intent === "crypto" && data.data) {
        setCryptoData(data.data);
      }

      // Set active intent (response will be set by playVoiceResponse with sync)
      setConversation((prev) => ({
        ...prev,
        activeIntent: data.intent,
      }));

      // Execute action if present
      if (data.action && data.action.type !== "none") {
        // Small delay so user sees/hears the response first
        setTimeout(() => {
          executeAction(data.action);
        }, 500);
      }

      // Generate and play voice response (this handles synced text display)
      if (data.response) {
        await playVoiceResponse(data.response);
      }
    } catch {
      const errorMsg = "I apologize, but I encountered an error processing your request.";
      await playVoiceResponse(errorMsg);
    }
  }, [playVoiceResponse, executeAction]);

  // Handle speech recognition results
  const handleSpeechResult = useCallback(
    (event: SpeechRecognitionEvent) => {
      const results = Array.from(event.results);
      const lastResult = results[results.length - 1];

      if (!lastResult) return;

      const transcript = lastResult[0].transcript.toLowerCase().trim();

      // Check for wake word
      if (!wakeWordDetectedRef.current && transcript.includes("friday")) {
        wakeWordDetectedRef.current = true;
        setConversation((prev) => ({
          ...prev,
          status: "listening",
          response: "I'm listening.",
        }));

        // Play acknowledgment
        playVoiceResponse("I'm listening.");
        return;
      }

      // If wake word was detected and this is a final result
      if (wakeWordDetectedRef.current && lastResult.isFinal) {
        // Remove wake word from command
        const command = transcript.replace(/friday/gi, "").trim();
        if (command.length > 2) {
          wakeWordDetectedRef.current = false;
          processCommand(command);
        }
      }
    },
    [processCommand, playVoiceResponse]
  );

  // Toggle microphone
  const toggleMicrophone = useCallback(async () => {
    if (isMicEnabled) {
      // Stop listening
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsMicEnabled(false);
      setConversation((prev) => ({ ...prev, status: "idle" }));
    } else {
      // Request mic permission and start
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        const recognition = initSpeechRecognition();
        if (recognition) {
          recognition.onresult = handleSpeechResult;
          recognition.onerror = (event) => {
            if (event.error !== "no-speech") {
              setIsMicEnabled(false);
            }
          };
          recognition.onend = () => {
            // Auto-restart if still enabled
            if (isMicEnabled && recognitionRef.current) {
              recognitionRef.current.start();
            }
          };
          recognition.start();
          recognitionRef.current = recognition;
          setIsMicEnabled(true);
        }
      } catch {
        // Microphone permission denied
      }
    }
  }, [isMicEnabled, initSpeechRecognition, handleSpeechResult]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return (
    <main className={`min-h-screen bg-background relative overflow-hidden ${
      deviceMode === "mobile" ? "max-w-md mx-auto" : ""
    }`}>
      {/* Background grid effect */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 220, 255, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 220, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
        }}
      />

      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className={`relative z-10 container mx-auto px-4 py-8 ${
        deviceMode === "mobile" ? "max-w-md" : "max-w-5xl"
      }`}>
        {/* Device Mode Selector */}
        <div className="flex justify-end mb-4">
          <div className="flex items-center gap-1 p-1 bg-card/50 border border-primary/20 rounded-lg backdrop-blur-sm">
            <Button
              variant={deviceMode === "desktop" ? "default" : "ghost"}
              size="sm"
              onClick={() => setDeviceMode("desktop")}
              className={`flex items-center gap-2 ${
                deviceMode === "desktop" 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:text-foreground bg-transparent"
              }`}
            >
              <Monitor className="h-4 w-4" />
              <span className="font-mono text-xs">DESKTOP</span>
            </Button>
            <Button
              variant={deviceMode === "mobile" ? "default" : "ghost"}
              size="sm"
              onClick={() => setDeviceMode("mobile")}
              className={`flex items-center gap-2 ${
                deviceMode === "mobile" 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:text-foreground bg-transparent"
              }`}
            >
              <Smartphone className="h-4 w-4" />
              <span className="font-mono text-xs">MOBILE</span>
            </Button>
          </div>
        </div>

        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold tracking-wider text-foreground mb-2">
            <span className="text-primary drop-shadow-[0_0_20px_rgba(0,220,255,0.5)]">
              F.R.I.D.A.Y.
            </span>
          </h1>
          <p className="font-mono text-sm text-muted-foreground tracking-widest">
            FEMALE REPLACEMENT INTELLIGENT DIGITAL ASSISTANT YOUTH
          </p>
        </header>

        {/* Voice Waveform */}
        <div className="mb-8">
          <VoiceWave
            isActive={conversation.status === "listening" || conversation.status === "processing"}
            isSpeaking={conversation.status === "speaking"}
          />
        </div>

        {/* HUD Display */}
        <div className="mb-8">
          <HudDisplay
            status={conversation.status}
            transcript={conversation.transcript}
            response={conversation.response}
            activeIntent={conversation.activeIntent}
          />
        </div>

        {/* Data Panels */}
        <div className="mb-8">
          <DataPanel
            activeIntent={conversation.activeIntent}
            weatherData={weatherData}
            newsData={newsData}
            stockData={stockData}
            cryptoData={cryptoData}
          />
        </div>

        {/* Status Panel */}
        <StatusPanel
          isListening={conversation.status === "listening"}
          isMicEnabled={isMicEnabled}
          onToggleMic={toggleMicrophone}
        />

        {/* Command Input */}
        <div className="mt-6">
          <CommandInput
            onSubmit={processCommand}
            disabled={conversation.status === "processing" || conversation.status === "speaking"}
            placeholder="Type a command (e.g., 'What's the weather in New York?')"
          />
        </div>

        {/* Hidden audio element */}
        <audio ref={audioRef} className="hidden" />
      </div>

      {/* Footer */}
      <footer className="absolute bottom-4 left-0 right-0 text-center">
        <p className="font-mono text-xs text-muted-foreground/50">
          NIHAL'S INDUSTRIES // CLASSIFIED
        </p>
      </footer>
    </main>
  );
}
