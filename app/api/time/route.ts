import { NextResponse } from "next/server";

// Cache time for 1 second to reduce API calls but keep it fresh
let cachedTime: { time: string; date: string; timestamp: number } | null = null;
const CACHE_DURATION = 1000; // 1 second

async function fetchAccurateTime(): Promise<{ time: string; date: string }> {
  // Try WorldTimeAPI first
  try {
    const response = await fetch(
      "https://worldtimeapi.org/api/timezone/Asia/Kolkata",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      }
    );
    if (response.ok) {
      const data = await response.json();
      const dateTime = new Date(data.datetime);
      return formatDateTime(dateTime);
    }
  } catch {
    // Try next API
  }

  // Try TimeAPI.io as backup
  try {
    const response = await fetch(
      "https://timeapi.io/api/time/current/zone?timeZone=Asia/Kolkata",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      }
    );
    if (response.ok) {
      const data = await response.json();
      const dateTime = new Date(data.dateTime);
      return formatDateTime(dateTime);
    }
  } catch {
    // Try next API
  }

  // Try Google's time through HTTP header date
  try {
    const response = await fetch("https://www.google.com", {
      method: "HEAD",
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    const dateHeader = response.headers.get("date");
    if (dateHeader) {
      const utcDate = new Date(dateHeader);
      // Convert to IST (UTC + 5:30)
      const istDate = new Date(utcDate.getTime() + 5.5 * 60 * 60 * 1000);
      return formatDateTime(istDate);
    }
  } catch {
    // All APIs failed
  }

  // Last resort: Use server time (Vercel servers have accurate time)
  const serverDate = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcTime =
    serverDate.getTime() + serverDate.getTimezoneOffset() * 60 * 1000;
  const istDate = new Date(utcTime + istOffset);
  return formatDateTime(istDate);
}

function formatDateTime(dateTime: Date): { time: string; date: string } {
  const time = dateTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const date = dateTime.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return { time, date };
}

export async function GET() {
  const now = Date.now();

  // Return cached time if still fresh
  if (cachedTime && now - cachedTime.timestamp < CACHE_DURATION) {
    return NextResponse.json({
      time: cachedTime.time,
      date: cachedTime.date,
    });
  }

  const { time, date } = await fetchAccurateTime();

  // Update cache
  cachedTime = { time, date, timestamp: now };

  return NextResponse.json({ time, date });
}
