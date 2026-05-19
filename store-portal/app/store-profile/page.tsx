'use client'

import { useEffect, useState } from 'react'

const API_BASE = 'http://127.0.0.1:8000'
const STORE_ID = 1

type FormState = {
  name: string
  address: string
  phone_number: string
  hours: string
  store_type: string
}

const EMPTY_FORM: FormState = {
  name: '',
  address: '',
  phone_number: '',
  hours: '',
  store_type: '',
}

export default function StoreProfilePage() {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [storeExists, setStoreExists] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_BASE}/stores/${STORE_ID}`)
        if (res.ok) {
          const data = await res.json()
          setStoreExists(true)
          setForm({
            name: data.name ?? '',
            address: data.address ?? '',
            phone_number: data.phone_number ?? '',
            hours: data.hours ?? '',
            store_type: data.store_type ?? '',
          })
        }
        // 404 → store doesn't exist yet, leave form empty
      } catch {
        // network error — leave form empty, user can still submit to create
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  function field(key: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError(null)

    const body = {
      name: form.name,
      address: form.address || null,
      phone_number: form.phone_number || null,
      hours: form.hours || null,
      store_type: form.store_type || null,
    }

    try {
      const res = storeExists
        ? await fetch(`${API_BASE}/stores/${STORE_ID}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          })
        : await fetch(`${API_BASE}/stores`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          })

      if (res.ok) {
        setStoreExists(true)
        setSuccess(true)
      } else {
        const data = await res.json().catch(() => ({}))
        setError(data.detail ?? 'Failed to save store profile.')
      }
    } catch {
      setError('Network error. Is the backend running?')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl">
        <p className="text-sm text-gray-400">Loading…</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Store Profile</h2>
        <p className="mt-1 text-sm text-gray-500">
          Manage your store&apos;s details and contact information.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-gray-200 bg-white p-6 space-y-5"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Store Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={field('name')}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Address
          </label>
          <input
            type="text"
            value={form.address}
            onChange={field('address')}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone_number}
              onChange={field('phone_number')}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Store Type
            </label>
            <input
              type="text"
              value={form.store_type}
              onChange={field('store_type')}
              placeholder="e.g. Grocery, Convenience"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Hours
          </label>
          <input
            type="text"
            value={form.hours}
            onChange={field('hours')}
            placeholder="e.g. Mon–Fri 8am–9pm, Sat–Sun 9am–8pm"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {success && (
          <p className="text-sm text-green-600">Store profile saved successfully.</p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  )
}
