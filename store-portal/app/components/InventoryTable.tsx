import { formatDate, formatStatus, type InventoryItem } from '@/lib/inventory'

const STATUS_COLORS: Record<string, string> = {
  in_stock: 'bg-sage text-forest',
  low_stock: 'bg-butter text-amber-900',
  out_of_stock: 'bg-red-50 text-red-700',
}

export default function InventoryTable({ items, compact = false }: {
  items: InventoryItem[]
  compact?: boolean
}) {
  return (
    <div className="overflow-x-auto" tabIndex={0}>
      <table className={compact ? "inventory compact" : "inventory"}>
        <thead>
          <tr>
            <th>Product</th><th>SKU</th><th className="text-right">Price</th>
            <th>Unit</th><th className="text-right">Stock qty</th>
            {!compact && <><th>Status</th><th>Last updated</th></>}
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              <td>{item.product_name}</td>
              <td className="sku"><span className="sm:hidden">SKU </span>{item.store_sku ?? '—'}</td>
              <td className="price text-right">{item.price != null ? `$${item.price.toFixed(2)}` : '—'}</td>
              <td className="unit"><span className="sm:hidden">Unit </span>{item.unit ?? '—'}</td>
              <td className="quantity text-right"><span className="sm:hidden">Qty </span>{item.stock_quantity ?? '—'}</td>
              {!compact && (
                <>
                  <td className="status">
                    {item.stock_status ? (
                      <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${STATUS_COLORS[item.stock_status] ?? 'bg-gray-100'}`}>
                        <span className="size-2 rounded-full bg-current" />
                        {formatStatus(item.stock_status)}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="updated"><span className="sm:hidden">Updated </span>{formatDate(item.last_updated)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
