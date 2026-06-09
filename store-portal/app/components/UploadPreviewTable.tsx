'use client'

import { useState } from 'react'
import { ColumnMapping } from '@/lib/upload'

type Props = {
  rows: Record<string, string>[]
  totalRows: number
  mapping: ColumnMapping
  onConfirm: () => void
  onCancel: () => void
  onEditMapping: () => void
  submitting: boolean
}

const PREVIEW_COLS: { key: keyof ColumnMapping; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'brand', label: 'Brand' },
  { key: 'price', label: 'Price' },
  { key: 'category', label: 'Category' },
  { key: 'upc', label: 'UPC' },
  { key: 'unit', label: 'Unit' },
  { key: 'stock_quantity', label: 'Stock Qty' },
  { key: 'store_sku', label: 'Store SKU' },
]

export default function UploadPreviewTable({
  rows,
  totalRows,
  mapping,
  onConfirm,
  onCancel,
  onEditMapping,
  submitting,
}: Props) {
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  function getValue(row: Record<string, string>, key: keyof ColumnMapping): string {
    const col = mapping[key]
    if (!col) return '—'
    return row[col]?.trim() || '—'
  }

  function handleCancel() {
    if (confirmingCancel) {
      onCancel()
    } else {
      setConfirmingCancel(true)
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-900">
            Showing {rows.length} of {totalRows} rows
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            Review the data below before importing.
          </p>
        </div>
        <button
          type="button"
          onClick={onEditMapping}
          className="text-xs text-gray-500 underline hover:text-gray-700 transition-colors"
        >
          Edit column mapping
        </button>
      </div>

      {confirmingCancel && (
        <div className="mb-4 rounded-md border border-yellow-200 bg-yellow-50 px-4 py-3">
          <p className="text-sm font-medium text-gray-900">Cancel this upload?</p>
          <p className="mt-0.5 text-xs text-gray-600">
            Your file will not be uploaded and you&apos;ll need to start over.
          </p>
          <div className="flex gap-3" style={{ marginTop: '1.25rem' }}>
            <button
              onClick={onCancel}
              className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
            >
              Yes, cancel upload
            </button>
            <button
              onClick={() => setConfirmingCancel(false)}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Keep going
            </button>
          </div>
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {PREVIEW_COLS.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500"
                  >
                    {col.label}
                    {(col.key === 'name' || col.key === 'price') && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  {PREVIEW_COLS.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-sm text-gray-600">
                      {getValue(row, col.key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-3">
        <button
          type="button"
          onClick={handleCancel}
          disabled={submitting}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={submitting}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
        >
          {submitting ? 'Uploading…' : `Import ${totalRows} rows`}
        </button>
      </div>
    </div>
  )
}
