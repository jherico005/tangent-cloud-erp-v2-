type Column<T> = {
  header: string;
  accessor: keyof T;
  render?: (value: any, row: T) => React.ReactNode;
  mono?: boolean;
};

export function LogTable<T extends { id: string }>({
  columns,
  rows,
  emptyLabel,
}: {
  columns: Column<T>[];
  rows: T[];
  emptyLabel: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-rule">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-rule bg-surface font-mono text-[11px] uppercase tracking-wide text-steel">
            {columns.map((c) => (
              <th key={String(c.accessor)} className="whitespace-nowrap py-3 pr-4 pl-4 first:pl-4">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="py-6 pl-4 font-mono text-xs text-steel">
                {emptyLabel}
              </td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-rule/50 hover:bg-surface/50">
              {columns.map((c) => {
                const raw = row[c.accessor];
                return (
                  <td
                    key={String(c.accessor)}
                    className={`whitespace-nowrap py-3 pr-4 pl-4 first:pl-4 ${
                      c.mono ? 'font-mono text-steel' : 'text-chalk'
                    }`}
                  >
                    {c.render ? c.render(raw, row) : String(raw ?? '—')}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
