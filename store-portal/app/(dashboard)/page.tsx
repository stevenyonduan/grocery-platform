'use client'

import { Box, Clock, Store } from 'lucide-react'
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
      label: 'Total products',
      icon: Box,
      color: 'bg-mint text-market',
      value: isLoadingStats ? '...' : String(inventoryItems.length),
    },
    {
      label: 'Last inventory update',
      icon: Clock,
      color: 'bg-peach text-orange-700',
      value: isLoadingStats ? '...' : formatDate(lastInventoryUpdate),
    },
    {
      label: 'Store status',
      icon: Store,
      color: 'bg-purple-50 text-purple-700',
      value: store ? 'Active' : 'Incomplete',
    },
  ]

  return (
    <>
      <div className="max-w-4xl">
        <div className="mb-8">
          <h1>Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Here&apos;s an overview of {store?.name ?? 'your store'}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {dashboardCards.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="panel p-6"
            >
              <Icon className={`mb-5 size-11 rounded-xl p-2.5 ${color}`} />
              <p className="text-sm font-medium text-gray-600">
                {label}
              </p>
              <p className="mt-2 text-2xl font-bold">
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