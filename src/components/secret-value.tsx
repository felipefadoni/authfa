"use client";

import { useState } from "react";

const VISIBLE_TAIL = 10;

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
      {open ? <path d="m4 4 16 16" /> : null}
    </svg>
  );
}

export function SecretValue({ value }: { value: string }) {
  const [open, setOpen] = useState(false);
  const hidden = value.length > VISIBLE_TAIL;
  const shown = open || !hidden ? value : `•••• ${value.slice(-VISIBLE_TAIL)}`;

  return (
    <span className="secret-value">
      {hidden ? (
        <button type="button" onClick={() => setOpen((current) => !current)} aria-pressed={open} aria-label={open ? "Ocultar" : "Mostrar"}>
          <EyeIcon open={open} />
        </button>
      ) : null}
      <code>{shown}</code>
    </span>
  );
}
