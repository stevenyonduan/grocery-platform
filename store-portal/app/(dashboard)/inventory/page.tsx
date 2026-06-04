'use client'

import { useEffect, useState } from 'react'
import StoreProfileRequiredOverlay from '@/app/components/StoreProfileRequiredOverlay'
import { apiRequest } from '@/lib/api'
import { useStoreGate } from '@/lib/use-store-gate'

const STOCK_STATUSES = ['in_stock', 'low_stock', 'out_of_stock'] as const
type StockStatus = (typeof STOCK_STATUSES)[number]

type InventoryItem = {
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

type Product = {
  id: number
  name: string
  unit: string | null
}

type AddForm = {
  product_id: string
  store_sku: string
  price: string
  stock_quantity: string
  stock_status: StockStatus
}

function formatStatus(s: string | null) {
  if (!s) return '—'
  return s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const STATUS_COLORS: Record<string, string> = {
  in_stock: 'bg-green-50 text-green-700',
  low_stock: 'bg-yellow-50 text-yellow-700',
  out_of_stock: 'bg-red-50 text-red-700',
}

export default function InventoryPage() {
  const { store, isChecking, missingStoreProfile } = useStoreGate()

  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [addForm, setAddForm] = useState<AddForm>({
    product_id: '',
    store_sku: '',
    price: '',
    stock_quantity: '',
    stock_status: 'in_stock',
  })
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)

  useEffect(() => {
  if (isChecking || !store) return

  loadInventory(store.id)
  }, [isChecking, store])

  async function loadInventory(storeId: number) {
    setLoading(true)
    
    try {
      const inventoryItems = await apiRequest<InventoryItem[]>(
        `/stores/${storeId}/inventory`
      )

      setItems(inventoryItems)
    } finally {
      setLoading(false)
    }
  }

  async function openModal() {
    if (!store) return

    if (products.length === 0) {
      const productList = await apiRequest<Product[]>('/products')
      setProducts(productList)
    }

    setAddForm({
      product_id: '',
      store_sku: '',
      price: '',
      stock_quantity: '',
      stock_status: 'in_stock',
    })

    setAddError(null)
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setAdding(true)
    setAddError(null)

    try {
      if (!store) {
        setAddError('Create a store profile before adding products.')
        return
      }

      await apiRequest<InventoryItem>(`/stores/${store.id}/inventory`, {
        method: 'POST',
        body: JSON.stringify({
          product_id: parseInt(addForm.product_id),
          store_sku: addForm.store_sku.trim() || null,
          price: addForm.price ? parseFloat(addForm.price) : null,
          stock_quantity: addForm.stock_quantity
            ? parseInt(addForm.stock_quantity)
            : null,
          stock_status: addForm.stock_status || null,
        }),
      })

      closeModal()
      setLoading(true)
      await loadInventory(store.id)
    } catch (error) {
      setAddError(error instanceof Error ? error.message : 'Failed to add product.')
    } finally {
      setAdding(false)
    }
  }

  function formField(key: keyof AddForm) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setAddForm((f) => ({ ...f, [key]: e.target.value }))
  }

  if (isChecking) {
    return <p className="text-sm text-gray-500">Loading inventory...</p>
  }

  return (
    <>
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Inventory</h2>
            <p className="mt-1 text-sm text-gray-500">
              Product listings for this store.
            </p>
          </div>
          <button
            onClick={openModal}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 transition-colors"
          >
            Add Product
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400">Loading inventory…</p>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-white px-6 py-14 text-center">
            <p className="text-sm font-medium text-gray-900">
              No products in inventory
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Add your first product using the button above.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    'Product',
                    'SKU',
                    'Price',
                    'Unit',
                    'Stock Qty',
                    'Status',
                    'Last Updated',
                  ].map((col) => (
                    <th
                      key={col}
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {item.product_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.store_sku ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.price != null ? `$${item.price.toFixed(2)}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.unit ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {item.stock_quantity ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {item.stock_status ? (
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                            STATUS_COLORS[item.stock_status] ??
                            'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {formatStatus(item.stock_status)}
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDate(item.last_updated)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
            onClick={(e) => e.target === e.currentTarget && closeModal()}
          >
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-gray-900">
                  Add Product
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Close"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Product <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={addForm.product_id}
                    onChange={formField('product_id')}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                  >
                    <option value="">Select a product…</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                        {p.unit ? ` (${p.unit})` : ''}
                      </option>
                    ))}
                  </select>
                  {products.length === 0 && (
                    <p className="mt-1 text-xs text-gray-400">
                      No products found. Add products via the Products API first.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Store SKU
                  </label>
                  <input
                    type="text"
                    value={addForm.store_sku}
                    onChange={formField('store_sku')}
                    placeholder="Optional internal product ID"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                        $
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={addForm.price}
                        onChange={formField('price')}
                        placeholder="0.00"
                        className="w-full rounded-md border border-gray-300 pl-6 pr-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={addForm.stock_quantity}
                      onChange={formField('stock_quantity')}
                      placeholder="0"
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Stock Status
                  </label>
                  <select
                    value={addForm.stock_status}
                    onChange={formField('stock_status')}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
                  >
                    {STOCK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {formatStatus(s)}
                      </option>
                    ))}
                  </select>
                </div>

                {addError && <p className="text-sm text-red-600">{addError}</p>}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={adding}
                    className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 transition-colors"
                  >
                    {adding ? 'Adding…' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {missingStoreProfile && <StoreProfileRequiredOverlay />}
    </>
  )
}