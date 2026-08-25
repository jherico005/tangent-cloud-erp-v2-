import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { StatCard } from '@/components/StatCard';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = createClient();

  const [{ count: openJobs }, { count: lowStock }, { count: teamSize }] = await Promise.all([
    supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('status', 'open'),
    supabase.from('products').select('*', { count: 'exact', head: true }).lt('stock', 5),
    supabase.from('users').select('*', { count: 'exact', head: true }),
  ]);

  return (
    <AppShell>
      <TopBar title="Operations Overview" />
      <div className="rule-grid p-8">
        <div className="grid grid-cols-3 gap-4">
          <StatCard label="Open Jobs" value={String(openJobs ?? 0)} tone="copper" />
          <StatCard
            label="Low Stock Items"
            value={String(lowStock ?? 0)}
            tone={lowStock && lowStock > 0 ? 'danger' : 'verdigris'}
          />
          <StatCard label="Team Members" value={String(teamSize ?? 0)} tone="verdigris" />
        </div>

        <div className="mt-8 rounded-lg border border-rule bg-surface p-5">
          <h2 className="font-display text-sm font-semibold text-chalk">Getting started</h2>
          <p className="mt-2 max-w-xl text-sm text-steel">
            Run <code className="rounded bg-surface-raised px-1 py-0.5 font-mono">sql/schema.sql</code>{' '}
            in your Supabase SQL Editor, set your env vars, and this dashboard will populate from
            live data.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
