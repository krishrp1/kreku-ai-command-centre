import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";
import { DevViewMount } from "@/dev-view/mount";

// One modern sans for UI and numerals, one mono for telemetry and labels.
const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KREKU — AI Command Centre",
  description:
    "A personal AI operating system built from liquid glass: a dashboard of telemetry widgets, a 3D core and an integrated assistant.",
};

export const viewport: Viewport = {
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} h-full antialiased`}
      data-accent="cyan"
      data-motion="full"
      data-contrast="normal"
      suppressHydrationWarning
    >
      <body className="h-full">
        <AppProviders>{children}</AppProviders>
        <DevViewMount />
      </body>
    </html>
  );
}
