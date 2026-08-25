'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type EfsrReport = {
  id: string;
  fsr_code: string;
  srn: string;
  account_code: string | null;
  servicing_status: string | null;
  serial_number: string | null;
  merchant_name: string | null;
  field_technician: string | null;
  serviced_date: string | null;
  time_completed: string | null;
};

export function useEfsrSearch() {
  const supabase = createClient();
  const [srn, setSrn] = useState('');
  const [results, setResults] = useState<EfsrReport[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    // Load everything once so "Reset" has something to show; search narrows client-side.
    supabase
      .from('efsr_reports')
      .select('*')
      .order('serviced_date', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (fetchError) setError(fetchError.message);
        else setResults(data ?? []);
      });
  }, [supabase]);

  const search = async () => {
    setSearched(true);
    let query = supabase.from('efsr_reports').select('*');
    if (srn.trim()) query = query.ilike('srn', `%${srn.trim()}%`);
    const { data, error: fetchError } = await query.order('serviced_date', { ascending: false });
    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setResults(data ?? []);
  };

  const reset = async () => {
    setSrn('');
    setSearched(false);
    const { data } = await supabase
      .from('efsr_reports')
      .select('*')
      .order('serviced_date', { ascending: false });
    setResults(data ?? []);
  };

  return { srn, setSrn, results, search, reset, error, searched };
}
