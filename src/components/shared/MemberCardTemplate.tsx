import BrandLogo from "@/components/shared/BrandLogo";
import { formatShortDate } from "@/utils/date";

export interface MemberCardData {
  fullName: string;
  birthDate?: string;
  address?: string;
  cardNumber?: string;
}

interface MemberCardTemplateProps {
  data: MemberCardData;
  /** Set `false` untuk tampilan publik: baris tempat tinggal tidak dirender sama sekali. */
  showAddress?: boolean;
}

export default function MemberCardTemplate({ data, showAddress = true }: MemberCardTemplateProps) {
  const birthInfo = data.birthDate ? formatShortDate(data.birthDate) : "Tanggal Lahir";
  const addressInfo = data.address?.trim() || "Tempat Tinggal";

  return (
    <div className="w-full max-w-[360px] mx-auto aspect-[1.586/1] rounded-2xl bg-primary text-on-primary p-4 sm:p-6 flex flex-col justify-between shadow-lg border border-secondary-fixed/25 relative overflow-hidden">
      {/* Subtle Architectural Corner Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full border border-secondary-fixed/15"
      />

      {/* Top Row: Logo & Label */}
      <div className="flex items-start justify-between gap-2 relative z-10">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo size={36} rounded="lg" />
          <div className="min-w-0">
            <p className="font-serif text-sm sm:text-base font-medium leading-tight truncate">
              JCB PERMATA
            </p>
            <p className="text-[9px] uppercase tracking-[0.18em] text-on-primary-container truncate">
              Gereja Kasih Anugerah
            </p>
          </div>
        </div>
        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary-fixed shrink-0 pt-0.5">
          Kartu Jemaat
        </span>
      </div>

      {/* Center: Member Name, Birth Date & Address */}
      <div className="space-y-1 relative z-10 my-auto py-1">
        <p className="text-[9px] uppercase tracking-[0.18em] text-on-primary-container">
          Nama Anggota
        </p>
        <p className="font-serif text-lg sm:text-xl leading-snug line-clamp-1">
          {data.fullName.trim() || "Nama Lengkap Jemaat"}
        </p>
        <p className="text-[11px] text-on-primary-container truncate">
          Lahir: {birthInfo}
        </p>
        {showAddress && (
          <p className="text-[11px] text-on-primary-container truncate">
            {addressInfo}
          </p>
        )}
      </div>

      {/* Bottom Row: Card Number & Status */}
      <div className="pt-2.5 border-t border-white/15 flex items-end justify-between gap-2 relative z-10">
        <div>
          <p className="text-[9px] uppercase tracking-[0.16em] text-on-primary-container">
            Nomor Kartu
          </p>
          <p className="font-mono text-xs sm:text-sm tracking-widest text-secondary-fixed">
            {data.cardNumber || "2026-12-XX"}
          </p>
        </div>
        <span className="text-[10px] font-medium text-on-primary-container">Anggota Resmi</span>
      </div>
    </div>
  );
}
