import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { LogTable } from '@/components/LogTable';
import { StatusBadge } from '@/components/StatusBadge';
import { createClient } from '@/lib/supabase/server';

export default async function PosPrepPage() {
  const supabase = createClient();
  const { data: logs, error } = await supabase
    .from('pos_prep_logs')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <AppShell>
      <TopBar title="POSPrep daily logs" />
      <div className="p-8">
        <p className="mb-4 font-mono text-xs text-steel">
          {logs?.length ?? 0} prepped units · staging and key injection before dispatch
        </p>
        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error.message}
          </div>
        )}
        <LogTable
          emptyLabel="No units prepped yet."
          rows={logs ?? []}
          columns={[
            { header: 'Date', accessor: 'prepped_on', mono: true },
            { header: 'SRN', accessor: 'srn', mono: true, render: (v) => <span className="text-copper font-mono">{v}</span> },
            { header: 'Model', accessor: 'model' },
            { header: 'Serial number', accessor: 'serial_number', mono: true },
            { header: 'SIM card no.', accessor: 'sim_card_no', mono: true },
            { header: 'Account', accessor: 'account' },
            {
              header: 'Prep status',
              accessor: 'prep_status',
              render: (v) => <StatusBadge label={v ?? 'packed'} tone="positive" />,
            },
            { header: 'Prepped by', accessor: 'prepped_by' },
          ]}
        />
      </div>
    </AppShell>
  );
}
