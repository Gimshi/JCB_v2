"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  titleId: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export default function AdminModal({
  open,
  onClose,
  title,
  eyebrow,
  titleId,
  maxWidthClass = "max-w-xl",
  children,
}: AdminModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-surface-container-lowest rounded-2xl border border-outline-variant/50 w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto p-6 space-y-5`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant/30 pb-4">
          <div>
            {eyebrow && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                {eyebrow}
              </span>
            )}
            <h2 id={titleId} className="font-serif text-2xl text-primary mt-0.5">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-2 rounded-lg hover:bg-surface-container text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
