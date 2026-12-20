"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  titleId: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export default function Modal({
  open,
  onClose,
  title,
  eyebrow,
  titleId,
  maxWidthClass = "max-w-lg",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-surface-container-lowest rounded-2xl border border-outline-variant/50 w-full ${maxWidthClass} max-h-[90vh] flex flex-col overflow-hidden shadow-xl`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-outline-variant/30 shrink-0">
          <div className="min-w-0">
            {eyebrow && (
              <span className="text-xs font-bold uppercase tracking-widest text-secondary block">
                {eyebrow}
              </span>
            )}
            <h2 id={titleId} className="font-serif text-xl sm:text-2xl text-primary truncate">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela"
            className="px-3 min-h-[44px] rounded-xl border border-outline-variant/50 hover:bg-surface-container text-secondary text-xs font-semibold flex items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Tutup</span>
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
