'use client';

import { AppShell } from '@/components/AppShell';
import { TopBar } from '@/components/TopBar';
import { useInventory } from '@/hooks/useInventory';

export default function InventoryPage() {
  const { products, error } = useInventory();

  return (
    <AppShell>
      <TopBar title="Inventory" />
      <div className="p-8">
        {error && (
          <div className="mb-4 rounded border border-danger/40 bg-danger/10 px-3 py-2 font-mono text-xs text-danger">
            {error}
          </div>
        )}

        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-rule font-mono text-[11px] uppercase tracking-wide text-steel">
              <th className="pb-3">Item</th>
              <th className="pb-3">SKU</th>
              <th className="pb-3">Stock</th>
              <th className="pb-3">Unit Price</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 font-mono text-xs text-steel">
                  No products yet. Insert rows into "products" to see them here.
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr key={p.id} className="border-b border-rule/50">
                <td className="py-3 text-chalk">{p.name}</td>
                <td className="py-3 font-mono text-steel">{p.sku}</td>
                <td className={`py-3 font-mono ${p.stock < 5 ? 'text-danger' : 'text-chalk'}`}>
                  {p.stock}
                </td>
                <td className="py-3 font-mono text-chalk">₱{p.unit_price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
