"use client";

interface EmptyStateCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export default function EmptyStateCard({
  icon,
  title,
  description,
  actions,
}: EmptyStateCardProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-10 text-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-surface-container mx-auto flex items-center justify-center">
        {icon}
      </div>
      <h3 className="font-serif text-xl text-primary">{title}</h3>
      <p className="text-sm text-secondary max-w-md mx-auto">{description}</p>
      {actions && <div className="pt-2 flex items-center justify-center gap-2">{actions}</div>}
    </div>
  );
}
