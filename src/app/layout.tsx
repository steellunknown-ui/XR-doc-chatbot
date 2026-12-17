// NOTE: Vercel expects an output directory named "public". Ensure a "public" folder exists at the project root (e.g., add a placeholder file like public/.keep).
import type { Metadata } from "next";
import "./globals.css";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "XR DocBot — OpenRouter Document AI Chatbot",
  description: "Upload documents, summarize key insights, and chat with OpenRouter AI models.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
