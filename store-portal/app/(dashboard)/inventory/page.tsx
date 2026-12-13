'use client'

import InventoryTable from '@/app/components/InventoryTable'
import { formatStatus, type InventoryItem } from '@/lib/inventory'
import Link from 'next/link'
import { Plus, Search, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { apiRequest } from '@/lib/api'
import { useStoreGate } from '@/lib/use-store-gate'

const STOCK_STATUSES = ['in_stock', 'low_stock', 'out_of_stock'] as const
type StockStatus = (typeof STOCK_STATUSES)[number]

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

export default function InventoryPage() {
  const { store, isChecking } = useStoreGate()

  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [loadError, setLoadError] = useState(false)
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
    void loadInventory(store.id)
  }, [isChecking, store])

  async function loadInventory(storeId: number) {
    setLoading(true)
    
    try {
      const inventoryItems = await apiRequest<InventoryItem[]>(
        `/stores/${storeId}/inventory`
      )

      setItems(inventoryItems)
      setLoadError(false)
    } catch {
      setLoadError(true)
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

      setQuery('')
      setStatus('')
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

  const term = query.trim().toLowerCase()
  const results = items.filter(item =>
    (!status || item.stock_status === status) &&
    (item.product_name.toLowerCase().includes(term) || item.store_sku?.toLowerCase().includes(term))
  )

  return (
    <>
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1>Inventory</h1>
            {!loading && !loadError && (
              <p className="mt-1 text-gray-600" aria-live="polite">
                {results.length !== items.length && `${results.length} of `}
                {items.length} {items.length === 1 ? 'product' : 'products'}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="secondary" href="/upload"><Upload size={18} />Upload CSV</Link>
            <button onClick={openModal} className="primary"><Plus size={20} />Add product</button>
          </div>
        </div>

        <section className="panel p-4 lg:p-5" aria-label="Product listings">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <Search className="absolute top-3 left-3 text-gray-500" size={20} />
              <input type="search" className="w-full pl-10" placeholder="Search by product or SKU"
                aria-label="Search by product or SKU" value={query} onChange={e => setQuery(e.target.value)} />
            </label>
            <select aria-label="Stock status" value={status} onChange={e => setStatus(e.target.value)}
              className="sm:w-48">
              <option value="">All statuses</option>
              {STOCK_STATUSES.map(s => <option key={s} value={s}>{formatStatus(s)}</option>)}
            </select>
          </div>
          {loading ? (
            <p>Loading inventory…</p>
          ) : loadError ? (
            <p role="alert">Could not load inventory. Refresh to try again.</p>
          ) : results.length === 0 ? (
            <p className="py-12 text-center text-gray-600">
              {items.length ? 'No products match these filters.' : 'Add a product or upload a file to start your inventory.'}
            </p>
          ) : (
            <InventoryTable items={results} />
          )}
        </section>

        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={(e) => e.target === e.currentTarget && closeModal()}
          >
            <div className="bg-white rounded-3xl shadow-xl max-h-full overflow-y-auto w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-semibold text-gray-900">
                  Add Product
                </h3>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-600 transition-colors"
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
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-action focus:border-transparent"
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
                    <p className="mt-1 text-xs text-gray-500">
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
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-action focus:border-transparent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                        $
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={addForm.price}
                        onChange={formField('price')}
                        placeholder="0.00"
                        className="w-full rounded-md border border-gray-300 pl-6 pr-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-action focus:border-transparent"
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
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-action focus:border-transparent"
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
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-action focus:border-transparent"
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
                    className="primary"
                  >
                    {adding ? 'Adding…' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  )
}