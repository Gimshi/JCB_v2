export type BadgeVariant = "neutral" | "sand" | "success" | "danger" | "dark" | "sky" | "violet";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface-container text-secondary border-outline-variant/50",
  sand: "bg-secondary-container text-primary border-secondary/20",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  danger: "bg-red-50 text-red-800 border-red-200",
  dark: "bg-primary text-on-primary border-primary",
  sky: "bg-sky-50 text-sky-900 border-sky-200",
  violet: "bg-violet-50 text-violet-900 border-violet-200",
};

export default function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-xs font-semibold tracking-wide ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
