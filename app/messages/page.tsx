'use client';

import { useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { useMessages } from '@/hooks/useMessages';

// Demo user id — replace with the authenticated user's id once auth is wired.
const DEMO_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function MessagesPage() {
  const { messages, sendMessage, status, error } = useMessages();
  const [draft, setDraft] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const ok = await sendMessage(draft.trim(), DEMO_USER_ID);
    if (ok) setDraft('');
  };

  return (
    <AppShell>
      <TopBar title="Messages" live={status === 'connected'} />
      <div className="flex h-[calc(100vh-65px)] flex-col">
        {error && (
          <div className="mx-8 mt-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error}
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto px-8 py-6">
          {messages.length === 0 && (
            <p className="font-mono text-xs text-steel">No messages yet — say something.</p>
          )}
          {messages.map((m) => (
            <div key={m.id} className="max-w-lg rounded-lg border border-rule bg-surface px-4 py-2">
              <div className="font-mono text-[10px] uppercase tracking-wide text-steel">
                {m.sender_id.slice(0, 8)} · {new Date(m.created_at).toLocaleTimeString()}
              </div>
              <div className="mt-1 text-sm text-chalk">{m.content}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="flex gap-2 border-t border-rule px-8 py-4">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message…"
            className="flex-1 rounded-md border border-rule bg-surface px-3 py-2 text-sm text-chalk outline-none placeholder:text-steel"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="rounded-md bg-copper px-4 py-2 text-sm font-medium text-ink disabled:opacity-40"
          >
            Send
          </button>
        </form>
      </div>
    </AppShell>
  );
}
