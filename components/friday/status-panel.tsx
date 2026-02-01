"use client";

import { Mic, MicOff, Volume2, Wifi, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusPanelProps {
  isListening: boolean;
  isMicEnabled: boolean;
  onToggleMic: () => void;
}

export function StatusPanel({ isListening, isMicEnabled, onToggleMic }: StatusPanelProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
      {/* Mic status */}
      <button
        onClick={onToggleMic}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded border transition-all duration-300",
          isMicEnabled
            ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/20"
            : "border-destructive/50 bg-destructive/10 text-destructive hover:bg-destructive/20"
        )}
      >
        {isMicEnabled ? (
          <Mic className="w-4 h-4" />
        ) : (
          <MicOff className="w-4 h-4" />
        )}
        <span className="font-mono text-xs">
          {isMicEnabled ? "MIC ON" : "MIC OFF"}
        </span>
      </button>

      {/* Audio output status */}
      <div className="flex items-center gap-2 px-4 py-2 rounded border border-primary/30 bg-card/50">
        <Volume2 className="w-4 h-4 text-primary" />
        <span className="font-mono text-xs text-muted-foreground">AUDIO</span>
      </div>

      {/* Connection status */}
      <div className="flex items-center gap-2 px-4 py-2 rounded border border-primary/30 bg-card/50">
        <Wifi className="w-4 h-4 text-emerald-400" />
        <span className="font-mono text-xs text-muted-foreground">ONLINE</span>
      </div>

      {/* Activity indicator */}
      <div className={cn(
        "flex items-center gap-2 px-4 py-2 rounded border border-primary/30 bg-card/50",
        isListening && "border-primary/50 bg-primary/10"
      )}>
        <Activity className={cn("w-4 h-4", isListening ? "text-primary animate-pulse" : "text-muted-foreground")} />
        <span className="font-mono text-xs text-muted-foreground">
          {isListening ? "ACTIVE" : "STANDBY"}
        </span>
      </div>
    </div>
  );
}
