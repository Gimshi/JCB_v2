interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 px-6 py-12 text-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-surface-container mx-auto flex items-center justify-center text-secondary">
        {icon}
      </div>
      <h3 className="font-serif text-xl text-primary">{title}</h3>
      <p className="text-sm text-secondary max-w-md mx-auto leading-relaxed">{description}</p>
      {action && <div className="pt-2 flex items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
