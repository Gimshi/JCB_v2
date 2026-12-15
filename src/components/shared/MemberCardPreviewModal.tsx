"use client";

import { Download, MessageCircle, Printer } from "lucide-react";
import Modal from "@/components/ui/atoms/Modal";
import type { MemberCardRequest } from "@/types";
import { formatShortDate } from "@/utils/date";
import MemberCardTemplate from "./MemberCardTemplate";

interface MemberCardPreviewModalProps {
  request: MemberCardRequest | null;
  onClose: () => void;
}

export function normalizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function downloadCardAsPng(req: MemberCardRequest) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 630;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Card background
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle gold/sand border
  ctx.strokeStyle = "rgba(237, 225, 209, 0.35)";
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Church header
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 34px Georgia, serif";
  ctx.fillText("JCB PERMATA", 64, 98);

  ctx.fillStyle = "#c8c6c5";
  ctx.font = "600 18px sans-serif";
  ctx.fillText("GEREJA KASIH ANUGERAH", 64, 128);

  ctx.fillStyle = "#ede1d1";
  ctx.font = "700 20px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("KARTU JEMAAT", canvas.width - 64, 98);

  // Member name
  ctx.textAlign = "left";
  ctx.fillStyle = "#858383";
  ctx.font = "600 18px sans-serif";
  ctx.fillText("NAMA ANGGOTA", 64, 260);

  ctx.fillStyle = "#ffffff";
  ctx.font = "600 50px Georgia, serif";
  ctx.fillText(req.fullName, 64, 325);

  ctx.fillStyle = "#c8c6c5";
  ctx.font = "400 22px sans-serif";
  ctx.fillText(`Lahir: ${formatShortDate(req.birthDate)}`, 64, 368);
  ctx.fillText(req.residence.slice(0, 48), 64, 400);

  // Divider
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 470);
  ctx.lineTo(canvas.width - 64, 470);
  ctx.stroke();

  // Card number
  ctx.fillStyle = "#858383";
  ctx.font = "600 16px sans-serif";
  ctx.fillText("NOMOR KARTU", 64, 515);

  ctx.fillStyle = "#ede1d1";
  ctx.font = "700 32px monospace";
  ctx.fillText(req.cardNumber || "2026-12-00", 64, 560);

  ctx.textAlign = "right";
  ctx.fillStyle = "#c8c6c5";
  ctx.font = "500 20px sans-serif";
  ctx.fillText("Anggota Resmi", canvas.width - 64, 558);

  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `kartu-jemaat-${req.cardNumber || req.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function printCardAsPdf(req: MemberCardRequest) {
  const popup = window.open("", "_blank", "width=720,height=520");
  if (!popup) return;
  popup.document.write(`
    <html>
      <head>
        <title>Kartu Jemaat ${req.cardNumber || ""}</title>
        <style>
          body { font-family: Georgia, serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; background: #faf9f6; }
          .card { width: 420px; height: 265px; background: #000; color: #fff; border-radius: 18px; padding: 28px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; }
          .top { display: flex; justify-content: space-between; align-items: center; }
          .brand { font-size: 18px; font-weight: 600; }
          .label { font-family: sans-serif; font-size: 10px; letter-spacing: 0.2em; color: #ede1d1; text-transform: uppercase; }
          .name { font-size: 26px; margin: 4px 0; }
          .sub { font-family: sans-serif; font-size: 12px; color: #c8c6c5; margin: 0; }
          .foot { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 12px; }
          .num { font-family: monospace; font-size: 15px; letter-spacing: 0.14em; color: #ede1d1; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="top">
            <span class="brand">JCB PERMATA</span>
            <span class="label">Kartu Jemaat</span>
          </div>
          <div>
            <p class="name">${req.fullName}</p>
            <p class="sub">Lahir: ${formatShortDate(req.birthDate)}</p>
            <p class="sub">${req.residence}</p>
          </div>
          <div class="foot">
            <span class="num">${req.cardNumber || "-"}</span>
            <span class="sub">Anggota Resmi</span>
          </div>
        </div>
        <script>window.onload = function () { window.print(); };</script>
      </body>
    </html>
  `);
  popup.document.close();
}

export default function MemberCardPreviewModal({
  request,
  onClose,
}: MemberCardPreviewModalProps) {
  const cardPublicPath = request?.cardToken ? `/kartu/${request.cardToken}` : "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const cardPublicUrl = cardPublicPath ? `${origin}${cardPublicPath}` : "";

  const waHref = request
    ? `https://wa.me/${normalizeWhatsappNumber(request.waNumber)}?text=${encodeURIComponent(
        `Shalom ${request.fullName}, pengajuan Kartu Jemaat JCB Permata Anda telah disetujui dengan Nomor Kartu: ${request.cardNumber || "-"}.${cardPublicUrl ? ` Buka kartu digital Anda di: ${cardPublicUrl}` : ""} Tuhan memberkati.`
      )}`
    : "#";

  return (
    <Modal
      open={Boolean(request)}
      onClose={onClose}
      eyebrow="Pratinjau Kartu Digital"
      title="Kartu Jemaat Terbit"
      titleId="member-card-preview-title"
      maxWidthClass="max-w-lg"
    >
      {request && (
        <div className="space-y-5">
          <MemberCardTemplate
            data={{
              fullName: request.fullName,
              birthDate: request.birthDate,
              address: request.residence,
              cardNumber: request.cardNumber ?? undefined,
            }}
          />

          <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-3.5 text-xs text-secondary space-y-1">
            <p>
              <span className="font-semibold text-on-surface">Nomor WA:</span> {request.waNumber}
            </p>
            <p>
              <span className="font-semibold text-on-surface">Tempat Tinggal:</span> {request.residence}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => downloadCardAsPng(request)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container"
            >
              <Download className="w-4 h-4" />
              <span>Unduh PNG</span>
            </button>

            <button
              type="button"
              onClick={() => printCardAsPdf(request)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 bg-surface-container-lowest text-xs font-semibold uppercase tracking-wider text-primary hover:bg-surface-container"
            >
              <Printer className="w-4 h-4" />
              <span>Unduh / Cetak PDF</span>
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider hover:bg-emerald-800"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim via WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </Modal>
  );
}
