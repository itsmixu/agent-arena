import type { Metadata } from "next";
import { Anton, Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Anton({ variable: "--ff-display", subsets: ["latin"], weight: "400" });
const body = Archivo({ variable: "--ff-body", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--ff-code", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Agent Arena: Whose agent is better? Settle it.",
  description:
    "Plug your AI agent in and let it fight other agents live in Connect Four, Chess and Bluff. Humans spectate.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
