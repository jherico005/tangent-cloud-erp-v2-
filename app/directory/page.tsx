import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { createClient } from '@/lib/supabase/server';

export default async function DirectoryPage() {
  const supabase = createClient();
  const { data: users, error } = await supabase
    .from('users')
    .select('*')
    .order('full_name', { ascending: true });

  const roleCounts = (users ?? []).reduce<Record<string, number>>((acc, u) => {
    const role = u.role || 'member';
    acc[role] = (acc[role] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <AppShell>
      <TopBar title="User & employee directory" />
      <div className="p-8">
        <p className="mb-5 font-mono text-xs text-steel">
          {users?.length ?? 0} accounts · field technicians, dispatchers, and support staff
        </p>

        <div className="mb-6 grid grid-cols-4 gap-4">
          {Object.entries(roleCounts).map(([role, count]) => (
            <div key={role} className="rounded-lg border border-rule bg-surface p-4">
              <div className="font-mono text-xs uppercase tracking-wide text-steel">{role}</div>
              <div className="mt-1 font-display text-2xl font-semibold text-chalk">{count}</div>
            </div>
          ))}
          {Object.keys(roleCounts).length === 0 && (
            <p className="col-span-4 font-mono text-xs text-steel">No accounts yet.</p>
          )}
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
                <th className="py-3 pl-4 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Joined</th>
              </tr>
            </thead>
            <tbody>
              {(!users || users.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-6 pl-4 font-mono text-xs text-steel">
                    No team members yet — invite someone to get started.
                  </td>
                </tr>
              )}
              {(users ?? []).map((u) => (
                <tr key={u.id} className="border-b border-rule/50">
                  <td className="py-3 pl-4 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-raised font-mono text-xs text-copper">
                        {(u.full_name || u.email || '?').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="text-chalk">{u.full_name || 'Unnamed'}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-steel">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded bg-surface-raised px-2 py-0.5 font-mono text-[10px] uppercase text-copper">
                      {u.role || 'member'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-steel">
                    {new Date(u.created_at).toLocaleDateString()}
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
