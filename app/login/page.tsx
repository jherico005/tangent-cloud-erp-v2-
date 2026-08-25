'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { TangentMark } from '@/components/TangentMark';

export default function LoginPage() {
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const { error: authError } = await supabase.auth.signInWithOtp({ email });
    if (authError) {
      setError(authError.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3">
          <TangentMark className="h-10 w-10" />
          <h1 className="font-display text-2xl font-semibold text-chalk">Tangent</h1>
          <p className="font-mono text-xs text-steel">the point where planning meets the field</p>
        </div>

        {sent ? (
          <p className="rounded-lg border border-rule bg-surface p-4 text-center text-sm text-chalk">
            Check <span className="text-copper">{email}</span> for a sign-in link.
          </p>
        ) : (
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-md border border-rule bg-surface px-3 py-2 text-sm text-chalk outline-none placeholder:text-steel"
            />
            <button
              type="submit"
              className="w-full rounded-md bg-copper py-2 text-sm font-medium text-ink"
            >
              Send sign-in link
            </button>
            {error && <p className="font-mono text-xs text-danger">{error}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
