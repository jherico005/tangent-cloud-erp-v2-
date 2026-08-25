export function TopBar({ title, live = true }: { title: string; live?: boolean }) {
  return (
    <header className="flex items-center justify-between border-b border-rule px-8 py-4">
      <h1 className="font-display text-xl font-semibold text-chalk">{title}</h1>
      <div className="flex items-center gap-2 font-mono text-xs text-steel">
        <span
          className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-verdigris' : 'bg-danger'}`}
          aria-hidden="true"
        />
        {live ? 'live' : 'offline'}
      </div>
    </header>
  );
}
