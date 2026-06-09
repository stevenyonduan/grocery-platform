'use client'

import { useState } from 'react'
import { ColumnMapping } from '@/lib/upload'

type FieldMeta = {
  key: keyof ColumnMapping
  label: string
  required: boolean
}

const FIELDS: FieldMeta[] = [
  { key: 'name', label: 'Product Name', required: true },
  { key: 'price', label: 'Price', required: true },
  { key: 'brand', label: 'Brand', required: false },
  { key: 'category', label: 'Category', required: false },
  { key: 'upc', label: 'UPC / Barcode', required: false },
  { key: 'unit', label: 'Unit / Size', required: false },
  { key: 'stock_quantity', label: 'Stock Quantity', required: false },
  { key: 'store_sku', label: 'Store SKU', required: false },
]

type Props = {
  headers: string[]
  initialMapping: Record<string, string | null>
  onConfirm: (mapping: ColumnMapping) => void
  onClose: () => void
}

export default function ColumnMappingModal({ headers, initialMapping, onConfirm, onClose }: Props) {
  const [local, setLocal] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    for (const f of FIELDS) {
      init[f.key] = initialMapping[f.key] ?? ''
    }
    return init
  })
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  const canConfirm = local['name'] !== '' && local['price'] !== ''

  function handleConfirm() {
    onConfirm({
      name: local['name'],
      price: local['price'],
      brand: local['brand'] || null,
      category: local['category'] || null,
      upc: local['upc'] || null,
      unit: local['unit'] || null,
      stock_quantity: local['stock_quantity'] || null,
      store_sku: local['store_sku'] || null,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md" style={{ height: '85vh', display: 'grid', gridTemplateRows: 'auto 1fr auto' }}>

        {/* Fixed header */}
        <div className="px-6 pb-4 border-b border-gray-100" style={{ paddingTop: '1.75rem' }}>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900">Map Columns</h3>
            <button
              onClick={() => setConfirmingCancel(true)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Match your file&apos;s columns to the fields below. Fields marked{' '}
            <span className="text-red-500 font-medium">*</span> are required.
          </p>
        </div>

        {/* Scrollable body */}
        <div className="px-6 py-4" style={{ overflowY: 'auto', minHeight: 0 }}>
          {confirmingCancel && (
            <div className="rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3" style={{ marginBottom: '1.5rem' }}>
              <p className="text-sm font-medium text-gray-900">Cancel this upload?</p>
              <p className="mt-0.5 text-xs text-gray-600">
                Your file will not be uploaded and you&apos;ll need to start over.
              </p>
              <div className="flex gap-3" style={{ marginTop: '1.25rem' }}>
                <button
                  onClick={onClose}
                  className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
                >
                  Yes, cancel upload
                </button>
                <button
                  onClick={() => setConfirmingCancel(false)}
                  className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Keep editing
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col" style={{ gap: '1.1rem' }}>
            {FIELDS.map((f) => (
              <div key={f.key}>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  {f.label}
                  {f.required && <span className="ml-1 text-red-500">*</span>}
                </label>
                <select
                  value={local[f.key]}
                  onChange={(e) => setLocal((prev) => ({ ...prev, [f.key]: e.target.value }))}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
                >
                  {f.required ? (
                    <option value="" disabled>Select a column…</option>
                  ) : (
                    <option value="">Not in file</option>
                  )}
                  {headers.length === 0 ? (
                    <option value="" disabled>No columns detected in file</option>
                  ) : (
                    headers.map((h, i) => (
                      <option key={i} value={h}>{h}</option>
                    ))
                  )}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Fixed footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setConfirmingCancel(true)}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!canConfirm}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
          >
            Confirm Mapping
          </button>
        </div>
      </div>
    </div>
  )
}
