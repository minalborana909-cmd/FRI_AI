import React from "react"
import type { Metadata, Viewport } from "next";
import { Orbitron, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { PWARegister } from "@/components/pwa-register";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "F.R.I.D.A.Y. | AI Voice Assistant",
  description:
    "Your personal AI assistant inspired by Tony Stark's FRIDAY. Voice-activated, real-time data, and intelligent conversations.",
  generator: "v0.app",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "F.R.I.D.A.Y.",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      {
        url: "/icons/icon-72x72.jpg",
        sizes: "72x72",
        type: "image/jpeg",
      },
      {
        url: "/icons/icon-144x144.jpg",
        sizes: "144x144",
        type: "image/jpeg",
      },
      {
        url: "/icons/icon-192x192.jpg",
        sizes: "192x192",
        type: "image/jpeg",
      },
      {
        url: "/icons/icon-512x512.jpg",
        sizes: "512x512",
        type: "image/jpeg",
      },
    ],
    apple: "/icons/icon-192x192.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a14",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${orbitron.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <PWARegister />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
