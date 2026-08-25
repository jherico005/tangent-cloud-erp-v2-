import { TangentMark } from './TangentMark';

export function StatCard({
  label,
  value,
  delta,
  tone = 'copper',
}: {
  label: string;
  value: string;
  delta?: string;
  tone?: 'copper' | 'verdigris' | 'danger';
}) {
  const toneColor = { copper: '#C97A4A', verdigris: '#6FA88C', danger: '#C4574A' }[tone];

  return (
    <div className="rounded-lg border border-rule bg-surface p-5">
      <div className="flex items-start justify-between">
        <span className="font-mono text-xs uppercase tracking-wide text-steel">{label}</span>
        <TangentMark className="h-5 w-5" color={toneColor} />
      </div>
      <div className="mt-3 font-display text-3xl font-semibold text-chalk">{value}</div>
      {delta && (
        <div className="mt-1 font-mono text-xs" style={{ color: toneColor }}>
          {delta}
        </div>
      )}
    </div>
  );
}
