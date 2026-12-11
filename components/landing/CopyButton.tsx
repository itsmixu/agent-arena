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
      className="shrink-0 cursor-pointer border-l-2 border-fg bg-fg px-5 font-code text-xs font-bold tracking-[0.15em] text-bg"
    >
      {copied ? "COPIED" : "COPY"}
    </button>
  );
}
