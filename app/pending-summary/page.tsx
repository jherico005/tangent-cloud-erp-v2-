import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { createClient } from '@/lib/supabase/server';

// Groups pending service_requests by account + category, mirroring the
// INS/REP/PNT/PUP/SWP breakdown table from the reference dispatcher portal.
export default async function PendingSummaryPage() {
  const supabase = createClient();
  const { data: rows, error } = await supabase
    .from('service_requests')
    .select('account_name, area, sector, request_category')
    .eq('status', 'pending_dispatch');

  const CATEGORIES = ['INS', 'REP', 'PNT', 'PUP', 'SWP'];
  const catKey = (label: string | null) => {
    if (!label) return null;
    const upper = label.toUpperCase();
    return CATEGORIES.find((c) => upper.startsWith(c)) ?? null;
  };

  type GroupRow = { account: string; area: string; sector: string; counts: Record<string, number>; total: number };
  const groups = new Map<string, GroupRow>();

  for (const r of rows ?? []) {
    const key = `${r.account_name}__${r.area}__${r.sector}`;
    if (!groups.has(key)) {
      groups.set(key, {
        account: r.account_name ?? 'Unassigned',
        area: r.area ?? '—',
        sector: r.sector ?? '—',
        counts: Object.fromEntries(CATEGORIES.map((c) => [c, 0])),
        total: 0,
      });
    }
    const g = groups.get(key)!;
    const key2 = catKey(r.request_category);
    if (key2) g.counts[key2] += 1;
    g.total += 1;
  }

  const summary = Array.from(groups.values()).sort((a, b) => b.total - a.total);
  const overallPending = rows?.length ?? 0;

  return (
    <AppShell>
      <TopBar title="Pending summary" />
      <div className="p-8">
        <div className="mb-5 inline-block rounded-md border border-copper/30 bg-copper/10 px-3 py-1.5 font-mono text-xs text-copper">
          {overallPending} overall pending
        </div>

        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error.message}
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border border-rule">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rule bg-surface font-mono text-[11px] uppercase tracking-wide text-steel">
                <th className="py-3 pl-4 pr-4">Account</th>
                <th className="py-3 pr-4">Area</th>
                <th className="py-3 pr-4">Sector</th>
                {CATEGORIES.map((c) => (
                  <th key={c} className="py-3 pr-4 text-center">{c}</th>
                ))}
                <th className="py-3 pr-4 text-right">Total pending</th>
              </tr>
            </thead>
            <tbody>
              {summary.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 pl-4 font-mono text-xs text-steel">
                    Nothing pending — the queue is clear.
                  </td>
                </tr>
              )}
              {summary.map((g, i) => (
                <tr key={i} className="border-b border-rule/50">
                  <td className="py-3 pl-4 pr-4 text-chalk">{g.account}</td>
                  <td className="py-3 pr-4 text-steel">{g.area}</td>
                  <td className="py-3 pr-4 text-steel">{g.sector}</td>
                  {CATEGORIES.map((c) => (
                    <td key={c} className="py-3 pr-4 text-center font-mono text-steel">
                      {g.counts[c]}
                    </td>
                  ))}
                  <td className="py-3 pr-4 text-right font-mono font-semibold text-copper">
                    {g.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
