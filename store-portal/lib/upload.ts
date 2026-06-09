const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'

export type ColumnMapping = {
  name: string
  price: string
  brand?: string | null
  category?: string | null
  upc?: string | null
  unit?: string | null
  stock_quantity?: string | null
  store_sku?: string | null
}

export type AutoMapResponse = {
  headers: string[]
  mapping: Record<string, string | null>
  preview_rows: Record<string, string>[]
  total_rows: number
}

export type UploadResult = {
  total_rows: number
  products_created: number
  products_updated: number
  store_products_created: number
  store_products_updated: number
  errors: string[]
}

async function uploadFetch<T>(path: string, body: FormData): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    body,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => null)
    throw new Error(err?.detail || 'Request failed.')
  }
  return res.json()
}

export async function autoMapColumns(file: File): Promise<AutoMapResponse> {
  const form = new FormData()
  form.append('file', file)
  return uploadFetch('/stores/upload/auto-map', form)
}

export async function submitUpload(file: File, mapping: ColumnMapping): Promise<UploadResult> {
  const form = new FormData()
  form.append('file', file)
  form.append('column_mapping', JSON.stringify(mapping))
  return uploadFetch('/stores/upload', form)
}
