import Image from "next/image";

interface BrandLogoProps {
  /** Sisi kotak dalam px. */
  size?: number;
  rounded?: "xl" | "full" | "lg";
  className?: string;
}

/** Logo resmi JCB Permata, ditempatkan pada alas putih agar terbaca di latar gelap. */
export default function BrandLogo({ size = 40, rounded = "xl", className = "" }: BrandLogoProps) {
  const radius = rounded === "full" ? "rounded-full" : rounded === "lg" ? "rounded-lg" : "rounded-xl";
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 bg-white shadow-sm ${radius} ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/logo-jcb.png"
        alt="Logo JCB Permata"
        width={277}
        height={229}
        priority
        style={{ width: size * 0.78, height: "auto" }}
      />
    </span>
  );
}
