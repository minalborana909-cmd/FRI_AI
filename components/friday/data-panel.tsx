"use client";

import { Cloud, Newspaper, TrendingUp, Bitcoin, Search, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface DataPanelProps {
  activeIntent?: string;
  weatherData?: {
    temp: number;
    condition: string;
    location: string;
  };
  newsData?: {
    headline: string;
    source: string;
  };
  stockData?: {
    symbol: string;
    price: number;
    change: number;
  };
  cryptoData?: {
    symbol: string;
    price: number;
    change: number;
  };
}

export function DataPanel({ activeIntent, weatherData, newsData, stockData, cryptoData }: DataPanelProps) {
  const panels = [
    {
      id: "weather",
      icon: Cloud,
      label: "WEATHER",
      content: weatherData ? (
        <div>
          <div className="text-2xl font-mono text-foreground">{weatherData.temp}°F</div>
          <div className="text-xs text-muted-foreground">{weatherData.condition}</div>
          <div className="text-xs text-primary">{weatherData.location}</div>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">No data</div>
      ),
    },
    {
      id: "news",
      icon: Newspaper,
      label: "NEWS",
      content: newsData ? (
        <div>
          <div className="text-xs text-foreground line-clamp-2">{newsData.headline}</div>
          <div className="text-xs text-primary mt-1">{newsData.source}</div>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">No data</div>
      ),
    },
    {
      id: "stocks",
      icon: TrendingUp,
      label: "STOCKS",
      content: stockData ? (
        <div>
          <div className="text-sm font-mono text-foreground">{stockData.symbol}</div>
          <div className="text-lg font-mono text-foreground">${stockData.price.toFixed(2)}</div>
          <div className={cn(
            "text-xs font-mono",
            stockData.change >= 0 ? "text-emerald-400" : "text-red-400"
          )}>
            {stockData.change >= 0 ? "+" : ""}{stockData.change.toFixed(2)}%
          </div>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">No data</div>
      ),
    },
    {
      id: "crypto",
      icon: Bitcoin,
      label: "CRYPTO",
      content: cryptoData ? (
        <div>
          <div className="text-sm font-mono text-foreground">{cryptoData.symbol}</div>
          <div className="text-lg font-mono text-foreground">${cryptoData.price.toLocaleString()}</div>
          <div className={cn(
            "text-xs font-mono",
            cryptoData.change >= 0 ? "text-emerald-400" : "text-red-400"
          )}>
            {cryptoData.change >= 0 ? "+" : ""}{cryptoData.change.toFixed(2)}%
          </div>
        </div>
      ) : (
        <div className="text-xs text-muted-foreground">No data</div>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {panels.map((panel) => {
        const Icon = panel.icon;
        const isActive = activeIntent === panel.id;
        
        return (
          <div
            key={panel.id}
            className={cn(
              "relative p-3 rounded border bg-card/50 backdrop-blur-sm transition-all duration-300",
              isActive
                ? "border-primary/50 bg-primary/10 shadow-[0_0_15px_rgba(0,220,255,0.2)]"
                : "border-primary/20"
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <Icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-muted-foreground")} />
              <span className="font-mono text-xs text-muted-foreground">{panel.label}</span>
            </div>
            {panel.content}
            
            {/* Corner accent */}
            <div className={cn(
              "absolute top-0 right-0 w-2 h-2 border-t border-r",
              isActive ? "border-primary" : "border-primary/30"
            )} />
          </div>
        );
      })}
    </div>
  );
}
