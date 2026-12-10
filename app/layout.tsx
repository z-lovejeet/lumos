import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lumos - Studio Academic OS",
  description: "Track academics, predict grades, optimize SGPA, and plan your career with clarity.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Lumos",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistMono.variable} min-h-full antialiased`}
    >
      <body className="min-h-[100dvh] flex flex-col font-sans bg-background text-foreground selection:bg-primary/20">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              className: "clay-surface rounded-2xl text-card-foreground border-border",
            }}
          />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
