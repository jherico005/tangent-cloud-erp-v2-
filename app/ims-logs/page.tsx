import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { LogTable } from '@/components/LogTable';
import { StatusBadge } from '@/components/StatusBadge';
import { createClient } from '@/lib/supabase/server';

export default async function ImsLogsPage() {
  const supabase = createClient();
  const { data: logs, error } = await supabase
    .from('ims_logs')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <AppShell>
      <TopBar title="IMS terminal inventory" />
      <div className="p-8">
        <p className="mb-4 font-mono text-xs text-steel">
          {logs?.length ?? 0} inventory records · warehouse ↔ field terminal movement
        </p>
        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error.message}
          </div>
        )}
        <LogTable
          emptyLabel="No inventory movement logged yet."
          rows={logs ?? []}
          columns={[
            {
              header: 'Timestamp',
              accessor: 'created_at',
              mono: true,
              render: (v) => new Date(v).toLocaleString(),
            },
            { header: 'Serial number', accessor: 'serial_number', mono: true, render: (v) => <span className="text-copper font-mono">{v}</span> },
            { header: 'Terminal model', accessor: 'terminal_model' },
            { header: 'Account', accessor: 'account' },
            {
              header: 'Movement type',
              accessor: 'movement_type',
              render: (v) => (
                <StatusBadge
                  label={v ?? '—'}
                  tone={v === 'Returned' ? 'positive' : 'active'}
                />
              ),
            },
            { header: 'Released to / custodian', accessor: 'released_to' },
            { header: 'Verified by', accessor: 'verified_by' },
          ]}
        />
      </div>
    </AppShell>
  );
}
