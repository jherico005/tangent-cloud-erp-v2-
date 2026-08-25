const TONE: Record<string, string> = {
  positive: 'bg-verdigris/15 text-verdigris',
  negative: 'bg-danger/15 text-danger',
  neutral: 'bg-surface-raised text-steel',
  active: 'bg-copper/15 text-copper',
};

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'positive' | 'negative' | 'neutral' | 'active';
}) {
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${TONE[tone]}`}
    >
      {label}
    </span>
  );
}
