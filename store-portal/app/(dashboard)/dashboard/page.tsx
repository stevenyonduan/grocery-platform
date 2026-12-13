'use client'

import Link from 'next/link'
import { ArrowRight, Box, Clock, Store, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import InventoryTable from '@/app/components/InventoryTable'
import { apiRequest } from '@/lib/api'
import { formatDate, type InventoryItem } from '@/lib/inventory'
import { useStoreGate } from '@/lib/use-store-gate'

type Summary = { count: number; recent: InventoryItem[] }

export default function DashboardPage() {
  const { store, isChecking } = useStoreGate()
  const [summary, setSummary] = useState<Summary | null>(null)
  const [failed, setFailed] = useState(false)
  const storeId = store?.id

  useEffect(() => {
    if (!storeId) return
    const controller = new AbortController()
    apiRequest<InventoryItem[]>(`/stores/${storeId}/inventory`, { signal: controller.signal })
      .then(items => {
        items.sort((a, b) => Date.parse(b.last_updated) - Date.parse(a.last_updated))
        setSummary({ count: items.length, recent: items.slice(0, 5) })
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [storeId])

  if (isChecking) return <p>Loading dashboard…</p>

  const placeholder = failed || !store ? '—' : '…'
  const latest = summary?.recent[0]
  const cards = [
    {
      label: 'Total products',
      icon: Box,
      color: 'bg-peach text-action',
      value: summary?.count ?? placeholder,
    },
    {
      label: 'Last inventory update',
      icon: Clock,
      color: 'bg-butter text-amber-800',
      value: latest ? formatDate(latest.last_updated) : summary ? '—' : placeholder,
    },
    {
      label: 'Store status',
      icon: Store,
      color: store ? 'bg-sage text-forest' : 'bg-butter text-amber-800',
      value: store ? 'Active' : 'Incomplete',
    },
  ]

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Dashboard</h1>
          <p className="mt-1 text-gray-600 wrap-anywhere">
            Here&apos;s an overview of {store?.name ?? 'your store'}.
          </p>
        </div>
        <Link className="primary" href="/upload"><Upload size={19} />Upload inventory</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="panel p-5 xl:p-6">
            <Icon className={`mb-3 size-12 rounded-xl p-2.5 ${color}`} />
            <p className="font-medium text-gray-600">{label}</p>
            <p className="mt-2 flex items-center gap-2 text-2xl font-bold tracking-tight xl:text-3xl">
              {value === 'Active' && <span className="size-3 rounded-full bg-forest" />}
              {value}
            </p>
          </div>
        ))}
      </div>

      <section className="panel mt-6 p-5 xl:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold">Recently updated</h2>
          <Link href="/inventory" className="flex items-center gap-2 font-semibold text-action hover:text-rust">
            View inventory <ArrowRight size={18} />
          </Link>
        </div>
        {failed ? (
          <p role="alert">Could not load inventory. Refresh to try again.</p>
        ) : !summary ? (
          <p>{store ? 'Loading inventory…' : 'Create your store profile to get started.'}</p>
        ) : summary.count ? (
          <InventoryTable items={summary.recent} compact />
        ) : (
          <p>Add a product or upload a file to see your latest updates here.</p>
        )}
      </section>
    </>
  )
}
