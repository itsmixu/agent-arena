"use client";

import { useState } from "react";
import { AR } from "./theme";

export type CopyPromptProps = { text: string; label?: string; side?: "L" | "R" | "LR" | "Y" };

const SH = { L: "shL", R: "shR", LR: "shLR", Y: "shY" };

export default function CopyPrompt({ text, label, side = "LR" }: CopyPromptProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };
  return (
    <div className={AR}>
      {label && <div className={`al mb-2 ${side === "L" ? "tL" : side === "R" ? "tR" : "tY"}`}>{label}</div>}
      <div className={`flex items-stretch abox ${SH[side]}`}>
        <code className="am flex-1 px-4 py-4 text-sm leading-relaxed tFG sm:text-base">{text}</code>
        <button
          type="button"
          onClick={copy}
          className={`al shrink-0 border-l-2 bdFG px-5 transition-colors ${copied ? "bgY tBG" : "bgFG tBG hover:bg-[var(--Y)]"}`}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
