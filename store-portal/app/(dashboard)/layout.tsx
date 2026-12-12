'use client'

import Sidebar from '../components/Sidebar'
import { StoreContext, useStoreAccess } from '@/lib/use-store-gate'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const access = useStoreAccess()
  return (
    <StoreContext.Provider value={access}>
      <div className="mx-auto flex max-w-[1680px] flex-col gap-6 p-4 md:flex-row md:p-6">
        <Sidebar />
        <main className="relative min-w-0 flex-1 md:pt-1">{children}</main>
      </div>
    </StoreContext.Provider>
  )
}
