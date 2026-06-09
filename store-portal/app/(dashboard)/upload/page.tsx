'use client'

import { useRef, useState } from 'react'
import ColumnMappingModal from '@/app/components/ColumnMappingModal'
import UploadPreviewTable from '@/app/components/UploadPreviewTable'
import StoreProfileRequiredOverlay from '@/app/components/StoreProfileRequiredOverlay'
import { useStoreGate } from '@/lib/use-store-gate'
import {
  autoMapColumns,
  submitUpload,
  ColumnMapping,
  UploadResult,
} from '@/lib/upload'

type Step = 'idle' | 'preview' | 'result'

const REQUIRED_FIELDS: (keyof ColumnMapping)[] = ['name', 'price']

const ACCEPTED = '.csv,.xlsx,.xls'

export default function UploadPage() {
  const { isChecking, missingStoreProfile } = useStoreGate()
  const inputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<Step>('idle')
  const [processing, setProcessing] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [autoMapping, setAutoMapping] = useState<Record<string, string | null>>({})
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([])
  const [totalRows, setTotalRows] = useState(0)
  const [confirmedMapping, setConfirmedMapping] = useState<ColumnMapping | null>(null)
  const [showMappingModal, setShowMappingModal] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)

  function needsMapping(mapping: Record<string, string | null>): boolean {
    return REQUIRED_FIELDS.some((f) => !mapping[f])
  }

  async function processFile(f: File) {
    setFile(f)
    setError(null)
    setProcessing(true)

    try {
      const data = await autoMapColumns(f)
      setHeaders(data.headers)
      setAutoMapping(data.mapping)
      setPreviewRows(data.preview_rows)
      setTotalRows(data.total_rows)

      if (needsMapping(data.mapping)) {
        setShowMappingModal(true)
      } else {
        const mapping: ColumnMapping = {
          name: data.mapping['name']!,
          price: data.mapping['price']!,
          brand: data.mapping['brand'] ?? null,
          category: data.mapping['category'] ?? null,
          upc: data.mapping['upc'] ?? null,
          unit: data.mapping['unit'] ?? null,
          stock_quantity: data.mapping['stock_quantity'] ?? null,
          store_sku: data.mapping['store_sku'] ?? null,
        }
        setConfirmedMapping(mapping)
        setStep('preview')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file.')
      resetToIdle()
    } finally {
      setProcessing(false)
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) processFile(f)
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const f = e.dataTransfer.files?.[0]
    if (f) processFile(f)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
  }

  function handleMappingConfirm(mapping: ColumnMapping) {
    setConfirmedMapping(mapping)
    setShowMappingModal(false)
    setStep('preview')
  }

  function handleMappingClose() {
    setShowMappingModal(false)
    resetToIdle()
  }

  function handleEditMapping() {
    setShowMappingModal(true)
  }

  async function handleSubmit() {
    if (!file || !confirmedMapping) return

    setSubmitting(true)
    setError(null)

    try {
      const uploadResult = await submitUpload(file, confirmedMapping)
      setResult(uploadResult)
      setStep('result')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setSubmitting(false)
    }
  }

  function resetToIdle() {
    setStep('idle')
    setFile(null)
    setHeaders([])
    setAutoMapping({})
    setPreviewRows([])
    setTotalRows(0)
    setConfirmedMapping(null)
    setResult(null)
  }

  if (isChecking) {
    return <p className="text-sm text-gray-500">Loading upload page...</p>
  }

  return (
    <>
      <div className="max-w-4xl">
        <div className="mb-6 mt-4">
          <h2 className="text-xl font-semibold text-gray-900">Upload Inventory</h2>
          <p className="mt-1 text-sm text-gray-500">
            Import products and pricing from a CSV or Excel file.
          </p>
        </div>

        {step === 'idle' && (
          <div>
            <div
              className="rounded-lg border-2 border-dashed border-gray-300 bg-white px-6 flex items-center justify-center transition-colors hover:border-gray-400 cursor-pointer"
              style={{ minHeight: '65vh' }}
              onClick={() => !processing && inputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPTED}
                onChange={handleFileChange}
                className="hidden"
                style={{ display: 'none' }}
              />

              {processing ? (
                <div>
                  <p className="text-sm font-medium text-gray-900">Processing file…</p>
                  <p className="mt-1 text-xs text-gray-500">Detecting columns, please wait.</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <svg
                    className="text-gray-400"
                    style={{ width: '1.5rem', height: '1.5rem', marginBottom: '1.25rem' }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                    />
                  </svg>
                  <p className="text-sm text-gray-500">Drag and drop your file here</p>
                  <p className="my-3 text-xs text-gray-400">or</p>
                  <span className="inline-block rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">
                    Choose file
                  </span>
                  <p className="mt-4 text-xs text-gray-500">CSV or Excel (.csv, .xlsx, .xls)</p>
                </div>
              )}
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600">{error}</p>
            )}
          </div>
        )}

        {step === 'preview' && confirmedMapping && (
          <div>
            <div className="mb-8 rounded-md border border-gray-200 bg-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
                <span className="text-sm font-medium text-gray-900">{file?.name}</span>
                <span className="text-xs text-gray-400">
                  {file ? `${(file.size / 1024).toFixed(1)} KB` : ''}
                </span>
              </div>
            </div>

            {error && (
              <p className="mb-4 text-sm text-red-600">{error}</p>
            )}

            <UploadPreviewTable
              rows={previewRows}
              totalRows={totalRows}
              mapping={confirmedMapping}
              onConfirm={handleSubmit}
              onCancel={resetToIdle}
              onEditMapping={handleEditMapping}
              submitting={submitting}
            />
          </div>
        )}

        {step === 'result' && result && (
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-base font-semibold text-gray-900 mb-4">Upload Complete</h3>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 mb-6">
              {[
                { label: 'Total Rows', value: result.total_rows },
                { label: 'Products Created', value: result.products_created },
                { label: 'Products Updated', value: result.products_updated },
                { label: 'Listings Created', value: result.store_products_created },
                { label: 'Listings Updated', value: result.store_products_updated },
                { label: 'Skipped', value: result.errors.length },
              ].map((stat) => (
                <div key={stat.label} className="rounded-md border border-gray-100 bg-gray-50 px-4 py-3">
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  <p className="mt-1 text-lg font-semibold text-gray-900">{stat.value}</p>
                </div>
              ))}
            </div>

            {result.errors.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  {result.errors.length} row{result.errors.length > 1 ? 's' : ''} skipped
                </p>
                <ul className="rounded-md border border-red-100 bg-red-50 divide-y divide-red-100 max-h-40 overflow-y-auto">
                  {result.errors.map((e, i) => (
                    <li key={i} className="px-3 py-2 text-xs text-red-700">
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={resetToIdle}
              className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700"
            >
              Upload Another File
            </button>
          </div>
        )}
      </div>

      {showMappingModal && (
        <ColumnMappingModal
          headers={headers}
          initialMapping={autoMapping}
          onConfirm={handleMappingConfirm}
          onClose={handleMappingClose}
        />
      )}

      {missingStoreProfile && <StoreProfileRequiredOverlay />}
    </>
  )
}
