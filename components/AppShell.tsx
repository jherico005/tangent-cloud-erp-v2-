import { Sidebar } from './Sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex bg-ink">
      <Sidebar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
