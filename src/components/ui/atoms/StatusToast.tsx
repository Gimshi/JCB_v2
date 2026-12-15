"use client";

import { X } from "lucide-react";

interface StatusToastProps {
  message: string | null;
  onDismiss: () => void;
}

export default function StatusToast({ message, onDismiss }: StatusToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      className="rounded-xl border border-secondary/30 bg-secondary-container/70 px-4 py-3 text-xs font-medium text-on-surface flex items-center justify-between gap-3"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="p-1 rounded-lg hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
