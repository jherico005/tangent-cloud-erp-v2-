'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TangentMark } from './TangentMark';

const NAV = [
  { href: '/', label: 'Dashboard' },
  { href: '/dispatching', label: 'Dispatching' },
  { href: '/audit-logs', label: 'Audit logs' },
  { href: '/efsr', label: 'eFSR viewer' },
  { href: '/ims-logs', label: 'IMS logs' },
  { href: '/posprep', label: 'POSPrep logs' },
  { href: '/pending-summary', label: 'Pending summary' },
  { href: '/support-logs', label: 'Support logs' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/directory', label: 'Directory' },
  { href: '/messages', label: 'Messages' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-56 flex-col border-r border-rule bg-surface px-4 py-5">
      <div className="mb-8 flex items-center gap-2 px-2">
        <TangentMark className="h-7 w-7" />
        <span className="font-display text-lg font-semibold tracking-tight text-chalk">
          Tangent
        </span>
      </div>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative rounded-md px-3 py-2 text-sm transition-colors ${
                active ? 'bg-surface-raised text-chalk' : 'text-steel hover:text-chalk'
              }`}
            >
              {active && (
                // The literal "tangent line" — a diagonal accent touching
                // the active item, instead of a generic filled pill.
                <span
                  className="absolute -left-4 top-1/2 h-px w-4 -translate-y-1/2 bg-copper"
                  style={{ transform: 'translateY(-50%) rotate(-25deg)' }}
                  aria-hidden="true"
                />
              )}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-2 font-mono text-[11px] text-steel">v0.1 · self-hosted</div>
    </aside>
  );
}
