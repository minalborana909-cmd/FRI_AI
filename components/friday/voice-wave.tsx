"use client";

import { useEffect, useRef } from "react";

interface VoiceWaveProps {
  isActive: boolean;
  isSpeaking?: boolean;
}

export function VoiceWave({ isActive, isSpeaking }: VoiceWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bars = 64;
    const barWidth = canvas.width / bars;
    let phase = 0;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerY = canvas.height / 2;

      for (let i = 0; i < bars; i++) {
        const x = i * barWidth;

        let height: number;
        if (isActive) {
          const wave1 = Math.sin(phase + i * 0.2) * 0.5;
          const wave2 = Math.sin(phase * 1.5 + i * 0.15) * 0.3;
          const wave3 = Math.sin(phase * 0.8 + i * 0.1) * 0.2;
          const combinedWave = wave1 + wave2 + wave3;
          height = (combinedWave + 1) * (canvas.height * 0.35);
        } else {
          height = 4;
        }

        const gradient = ctx.createLinearGradient(x, centerY - height / 2, x, centerY + height / 2);
        
        if (isSpeaking) {
          gradient.addColorStop(0, "rgba(0, 255, 200, 0.9)");
          gradient.addColorStop(0.5, "rgba(0, 220, 255, 1)");
          gradient.addColorStop(1, "rgba(0, 255, 200, 0.9)");
        } else if (isActive) {
          gradient.addColorStop(0, "rgba(0, 200, 255, 0.7)");
          gradient.addColorStop(0.5, "rgba(0, 220, 255, 1)");
          gradient.addColorStop(1, "rgba(0, 200, 255, 0.7)");
        } else {
          gradient.addColorStop(0, "rgba(0, 150, 200, 0.3)");
          gradient.addColorStop(0.5, "rgba(0, 150, 200, 0.5)");
          gradient.addColorStop(1, "rgba(0, 150, 200, 0.3)");
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x + 1, centerY - height / 2, barWidth - 2, height);

        if (isActive) {
          ctx.shadowColor = isSpeaking ? "rgba(0, 255, 200, 0.8)" : "rgba(0, 220, 255, 0.8)";
          ctx.shadowBlur = 10;
        }
      }

      phase += isActive ? 0.08 : 0.02;
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isActive, isSpeaking]);

  return (
    <div className="relative w-full">
      <canvas
        ref={canvasRef}
        width={800}
        height={120}
        className="w-full h-24 md:h-32"
      />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-background via-transparent to-background" />
    </div>
  );
}
