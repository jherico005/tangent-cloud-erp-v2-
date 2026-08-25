'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type Message = {
  id: string;
  content: string;
  sender_id: string;
  created_at: string;
};

export function useMessages() {
  const supabase = createClient();
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'error'>('connecting');
  const [error, setError] = useState<string | null>(null);

  const fetchMessages = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setMessages(data ?? []);
  }, [supabase]);

  useEffect(() => {
    fetchMessages();

    const channel = supabase
      .channel('public:messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => setMessages((prev) => [...prev, payload.new as Message])
      )
      .subscribe((subStatus) => {
        if (subStatus === 'SUBSCRIBED') setStatus('connected');
        if (subStatus === 'CHANNEL_ERROR' || subStatus === 'TIMED_OUT') {
          setStatus('error');
          setError('Realtime channel failed. Confirm "messages" is in the supabase_realtime publication.');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchMessages]);

  const sendMessage = async (content: string, senderId: string) => {
    const { error: insertError } = await supabase
      .from('messages')
      .insert([{ content, sender_id: senderId }]);
    if (insertError) {
      setError(insertError.message);
      return false;
    }
    return true;
  };

  return { messages, sendMessage, status, error };
}
