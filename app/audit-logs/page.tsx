import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { LogTable } from '@/components/LogTable';
import { createClient } from '@/lib/supabase/server';

export default async function AuditLogsPage() {
  const supabase = createClient();
  const { data: logs, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false });

  return (
    <AppShell>
      <TopBar title="Audit logs" />
      <div className="p-8">
        <p className="mb-4 font-mono text-xs text-steel">
          {logs?.length ?? 0} audit entries · every dispatch, release, and eFSR action, in order
        </p>
        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error.message}
          </div>
        )}
        <LogTable
          emptyLabel="No audit entries yet."
          rows={(logs ?? []).map((l) => ({ ...l }))}
          columns={[
            {
              header: 'Timestamp',
              accessor: 'created_at',
              mono: true,
              render: (v) => new Date(v).toLocaleString(),
            },
            { header: 'SRN', accessor: 'srn', mono: true },
            { header: 'Action', accessor: 'action' },
            { header: 'Performed by', accessor: 'performed_by' },
            { header: 'Details', accessor: 'details' },
            { header: 'Category', accessor: 'category', mono: true },
          ]}
        />
      </div>
    </AppShell>
  );
}
