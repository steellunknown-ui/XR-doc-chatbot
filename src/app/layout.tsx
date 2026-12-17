import fs from 'fs';
if (!fs.existsSync('public')) {
  fs.mkdirSync('public');
  fs.writeFileSync('public/.keep', '');
}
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
