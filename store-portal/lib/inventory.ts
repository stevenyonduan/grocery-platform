export type InventoryItem = {
  id: number
  store_id: number
  product_id: number
  product_name: string
  unit: string | null
  store_sku: string | null
  price: number | null
  stock_quantity: number | null
  stock_status: string | null
  last_updated: string
}

export function formatStatus(s: string | null) {
  if (!s) return '—'
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
