'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type ServiceRequest = {
  id: string;
  srn: string;
  merchant_name: string;
  merchant_address: string | null;
  city_municipality: string | null;
  province: string | null;
  area: string | null;
  sector: string | null;
  request_category: string | null;
  account_name: string | null;
  status: 'pending_dispatch' | 'dispatched' | 'completed';
  created_at: string;
};

export type QueueKey = 'pending_dispatch' | 'dispatched' | 'completed' | 'all';

export function useDispatching() {
  const supabase = createClient();
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<QueueKey>('pending_dispatch');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const fetchRequests = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from('service_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setRequests(data ?? []);
  }, [supabase]);

  useEffect(() => {
    fetchRequests();
    const channel = supabase
      .channel('public:service_requests')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'service_requests' },
        fetchRequests
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchRequests]);

  const counts = useMemo(
    () => ({
      pending_dispatch: requests.filter((r) => r.status === 'pending_dispatch').length,
      dispatched: requests.filter((r) => r.status === 'dispatched').length,
      completed: requests.filter((r) => r.status === 'completed').length,
      all: requests.length,
    }),
    [requests]
  );

  const filtered = useMemo(() => {
    let rows = queue === 'all' ? requests : requests.filter((r) => r.status === queue);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      rows = rows.filter(
        (r) => r.srn.toLowerCase().includes(q) || r.merchant_name.toLowerCase().includes(q)
      );
    }
    return rows;
  }, [requests, queue, search]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelected((prev) =>
      prev.size === filtered.length ? new Set() : new Set(filtered.map((r) => r.id))
    );
  };

  const dispatchSelected = async () => {
    if (selected.size === 0) return;
    const { error: updateError } = await supabase
      .from('service_requests')
      .update({ status: 'dispatched' })
      .in('id', Array.from(selected));
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setSelected(new Set());
  };

  return {
    requests: filtered,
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
  };
}
