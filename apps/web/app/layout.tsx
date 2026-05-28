import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "RAGChat — Turn your docs into a 24/7 AI support agent",
    template: "%s | RAGChat",
  },
  description: "Upload a PDF or text file and get an embeddable AI chat widget powered by Gemini. Set up a live AI support assistant on your website in minutes.",
  keywords: ["AI support agent", "RAG chat widget", "Gemini AI assistant", "embeddable chatbot", "document chat widget", "customer support automation", "RAGChat"],
  authors: [{ name: "RAGChat Team" }],
  creator: "RAGChat Inc.",
  metadataBase: new URL("https://ragchat.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ragchat.app",
    title: "RAGChat — Turn your docs into a 24/7 AI support agent",
    description: "Upload a PDF or text file and get an embeddable AI chat widget powered by Gemini. Set up a live AI support assistant on your website in minutes.",
    siteName: "RAGChat",
    images: [
      {
        url: "/hero-chat.png",
        width: 1200,
        height: 630,
        alt: "RAGChat Platform Dashboard and Widget Showcase",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RAGChat — Turn your docs into a 24/7 AI support agent",
    description: "Upload a PDF or text file and get an embeddable AI chat widget powered by Gemini. Set up a live AI support assistant on your website in minutes.",
    images: ["/hero-chat.png"],
    creator: "@ragchat",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
