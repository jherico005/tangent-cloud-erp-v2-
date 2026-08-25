'use client';

import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { useDispatching, type QueueKey } from '@/hooks/useDispatching';

const QUEUES: { key: QueueKey; label: string }[] = [
  { key: 'pending_dispatch', label: 'Pending dispatch' },
  { key: 'dispatched', label: 'Dispatched' },
  { key: 'completed', label: 'Completed' },
  { key: 'all', label: 'All records' },
];

const STATUS_TONE: Record<string, string> = {
  pending_dispatch: 'text-copper',
  dispatched: 'text-verdigris',
  completed: 'text-steel',
};

export default function DispatchingPage() {
  const {
    requests,
    counts,
    queue,
    setQueue,
    search,
    setSearch,
    selected,
    toggleSelect,
    toggleSelectAll,
    dispatchSelected,
    error,
  } = useDispatching();

  return (
    <AppShell>
      <TopBar title="Dispatching" />
      <div className="p-8">
        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error}
          </div>
        )}

        {/* Queue tabs — counts pulled live from the same dataset, no separate query */}
        <div className="mb-5 flex gap-2">
          {QUEUES.map((q) => (
            <button
              key={q.key}
              onClick={() => setQueue(q.key)}
              className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors ${
                queue === q.key
                  ? 'border-copper bg-surface-raised text-chalk'
                  : 'border-rule text-steel hover:text-chalk'
              }`}
            >
              {q.label}
              <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[11px] text-steel">
                {counts[q.key]}
              </span>
            </button>
          ))}
        </div>

        {/* Filter + bulk action bar */}
        <div className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-rule bg-surface p-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SRN or merchant name…"
            className="w-72 rounded-md border border-rule bg-ink px-3 py-1.5 text-sm text-chalk outline-none placeholder:text-steel"
          />
          <button
            onClick={dispatchSelected}
            disabled={selected.size === 0}
            className="rounded-md bg-copper px-4 py-1.5 text-sm font-medium text-ink disabled:opacity-40"
          >
            Dispatch selected ({selected.size})
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-rule">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-rule bg-surface font-mono text-[11px] uppercase tracking-wide text-steel">
                <th className="w-10 py-3 pl-4">
                  <input
                    type="checkbox"
                    checked={selected.size > 0 && selected.size === requests.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="py-3 pr-4">Merchant</th>
                <th className="py-3 pr-4">SRN</th>
                <th className="py-3 pr-4">City / municipality</th>
                <th className="py-3 pr-4">Category</th>
                <th className="py-3 pr-4">Account</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 pl-4 font-mono text-xs text-steel">
                    No requests in this queue.
                  </td>
                </tr>
              )}
              {requests.map((r) => (
                <tr key={r.id} className="border-b border-rule/50 hover:bg-surface/50">
                  <td className="py-3 pl-4">
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={() => toggleSelect(r.id)}
                    />
                  </td>
                  <td className="py-3 pr-4 text-chalk">{r.merchant_name}</td>
                  <td className="py-3 pr-4 font-mono text-copper">{r.srn}</td>
                  <td className="py-3 pr-4 text-steel">{r.city_municipality}</td>
                  <td className="py-3 pr-4 text-steel">{r.request_category}</td>
                  <td className="py-3 pr-4 font-mono text-steel">{r.account_name}</td>
                  <td className={`py-3 pr-4 font-mono text-xs uppercase ${STATUS_TONE[r.status]}`}>
                    {r.status.replace('_', ' ')}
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
