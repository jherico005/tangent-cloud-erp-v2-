import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { LogTable } from '@/components/LogTable';
import { StatusBadge } from '@/components/StatusBadge';
import { createClient } from '@/lib/supabase/server';

export default async function SupportLogsPage() {
  const supabase = createClient();
  const { data: tickets, error } = await supabase
    .from('support_tickets')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <AppShell>
      <TopBar title="Support daily logs" />
      <div className="p-8">
        <p className="mb-4 font-mono text-xs text-steel">
          {tickets?.length ?? 0} incident tickets · merchant-reported issues after install
        </p>
        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error.message}
          </div>
        )}
        <LogTable
          emptyLabel="No incidents logged yet."
          rows={tickets ?? []}
          columns={[
            { header: 'Ticket no.', accessor: 'ticket_no', mono: true, render: (v) => <span className="text-copper font-mono">{v}</span> },
            { header: 'SRN', accessor: 'srn', mono: true },
            { header: 'Merchant', accessor: 'merchant_name' },
            { header: 'Issue category', accessor: 'issue_category' },
            {
              header: 'Status',
              accessor: 'status',
              render: (v) => (
                <StatusBadge label={v} tone={v === 'resolved' ? 'positive' : 'active'} />
              ),
            },
            { header: 'Handled by', accessor: 'handled_by' },
            {
              header: 'Time',
              accessor: 'created_at',
              mono: true,
              render: (v) => new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]}
        />
      </div>
    </AppShell>
  );
}
