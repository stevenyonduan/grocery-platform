'use client'

import { useEffect, useMemo, useState } from 'react'
import StoreProfileRequiredOverlay from '@/app/components/StoreProfileRequiredOverlay'
import { apiRequest } from '@/lib/api'
import { useStoreGate } from '@/lib/use-store-gate'

type InventoryItem = {
  id: number
  last_updated: string
}

function formatDate(iso: string | null) {
  if (!iso) return '—'

  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function DashboardPage() {
  const { store, isChecking, missingStoreProfile } = useStoreGate()

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [isLoadingStats, setIsLoadingStats] = useState(false)

  useEffect(() => {
    if (isChecking || !store) return

    const storeId = store.id

    async function loadStats() {
      setIsLoadingStats(true)

      try {
        const items = await apiRequest<InventoryItem[]>(
          `/stores/${storeId}/inventory`
        )

        setInventoryItems(items)
      } finally {
        setIsLoadingStats(false)
      }
    }

    loadStats()
  }, [isChecking, store])

  const lastInventoryUpdate = useMemo(() => {
    if (inventoryItems.length === 0) return null

    return inventoryItems
      .map((item) => item.last_updated)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0]
  }, [inventoryItems])

  if (isChecking) {
    return (
      <div className="max-w-4xl">
        <p className="text-sm text-gray-500">Loading dashboard...</p>
      </div>
    )
  }

  const dashboardCards = [
    {
      label: 'Total Products',
      value: isLoadingStats ? '...' : String(inventoryItems.length),
    },
    {
      label: 'Last Inventory Update',
      value: isLoadingStats ? '...' : formatDate(lastInventoryUpdate),
    },
    {
      label: 'Store Status',
      value: store ? 'Active' : 'Incomplete',
    },
  ]

  return (
    <>
      <div className="max-w-4xl">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900">Welcome back</h2>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s an overview of {store?.name ?? 'your store'}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {dashboardCards.map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                {label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-gray-400">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {missingStoreProfile && <StoreProfileRequiredOverlay />}
    </>
  )
}