'use client';

import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type Product = {
  id: string;
  name: string;
  sku: string;
  stock: number;
  unit_price: number;
};

export function useInventory() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .order('name', { ascending: true });
    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setProducts(data ?? []);
  }, [supabase]);

  useEffect(() => {
    fetchProducts();
    const channel = supabase
      .channel('public:products')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, fetchProducts)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchProducts]);

  return { products, error };
}
