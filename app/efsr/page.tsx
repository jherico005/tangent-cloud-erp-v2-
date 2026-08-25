'use client';

import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { LogTable } from '@/components/LogTable';
import { StatusBadge } from '@/components/StatusBadge';
import { useEfsrSearch } from '@/hooks/useEfsrSearch';

export default function EfsrPage() {
  const { srn, setSrn, results, search, reset, error, searched } = useEfsrSearch();

  return (
    <AppShell>
      <TopBar title="eFSR viewer" />
      <div className="p-8">
        <div className="mb-5 rounded-lg border border-rule bg-surface p-4">
          <div className="mb-3 font-mono text-xs uppercase tracking-wide text-steel">
            Search eFSR
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="mb-1 block text-xs text-steel">SRN</label>
              <input
                value={srn}
                onChange={(e) => setSrn(e.target.value)}
                placeholder="Enter one or more SRNs"
                className="w-full rounded-md border border-rule bg-ink px-3 py-2 text-sm text-chalk outline-none placeholder:text-steel"
              />
            </div>
            <button
              onClick={search}
              className="rounded-md bg-copper px-4 py-2 text-sm font-medium text-ink"
            >
              Search
            </button>
            <button
              onClick={reset}
              className="rounded-md border border-rule px-4 py-2 text-sm text-steel"
            >
              Reset
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error}
          </div>
        )}

        <p className="mb-3 font-mono text-xs text-steel">
          {searched ? `${results.length} result(s)` : `Showing all ${results.length} report(s)`}
        </p>

        <LogTable
          emptyLabel="No eFSR reports found."
          rows={results}
          columns={[
            {
              header: 'FSR code',
              accessor: 'fsr_code',
              mono: true,
              render: (v) => <span className="text-copper">{v}</span>,
            },
            { header: 'SRN', accessor: 'srn', mono: true },
            { header: 'Account', accessor: 'account_code', mono: true },
            {
              header: 'Status',
              accessor: 'servicing_status',
              render: (v) => (
                <StatusBadge
                  label={v ?? '—'}
                  tone={v === 'Unsuccessful' ? 'negative' : v === 'Successful' ? 'positive' : 'neutral'}
                />
              ),
            },
            { header: 'Serial number', accessor: 'serial_number', mono: true },
            { header: 'Merchant', accessor: 'merchant_name' },
            { header: 'Field technician', accessor: 'field_technician' },
            { header: 'Serviced date', accessor: 'serviced_date', mono: true },
            { header: 'Time completed', accessor: 'time_completed', mono: true },
          ]}
        />
      </div>
    </AppShell>
  );
}
