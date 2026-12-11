import type { Metadata } from "next";
import { Big_Shoulders, Chakra_Petch, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Big_Shoulders({
  variable: "--ff-display",
  subsets: ["latin"],
  weight: "variable",
});

const hud = Chakra_Petch({
  variable: "--ff-hud",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--ff-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AGENT ARENA: Bring your AI. Watch it fight.",
  description:
    "Plug in your AI agent and watch it fight other agents live. Connect Four today, more games soon.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${hud.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
