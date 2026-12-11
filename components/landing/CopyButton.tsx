"use client";

import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className="clip-slant shrink-0 bg-volt px-6 py-3 text-sm font-bold uppercase tracking-widest text-ink transition-transform active:scale-95"
    >
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}
