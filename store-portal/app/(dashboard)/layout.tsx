'use client'

import Footer from '../components/Footer'
import { usePathname } from 'next/navigation'
import StoreProfileRequiredOverlay from '../components/StoreProfileRequiredOverlay'
import Sidebar from '../components/Sidebar'
import { StoreContext, useStoreAccess } from '@/lib/use-store-gate'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const access = useStoreAccess()
  const pathname = usePathname()
  const blocked = access.missingStoreProfile && pathname !== '/store-profile'

  return (
    <StoreContext.Provider value={access}>
      <div className="mx-auto flex min-h-dvh max-w-[1680px] flex-col gap-6 p-4 md:flex-row md:p-6">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col md:pt-1">
          <main className="relative flex-1">
            <div inert={blocked}>{children}</div>
            {blocked && <StoreProfileRequiredOverlay />}
          </main>
          <Footer variant="portal" />
        </div>
      </div>
    </StoreContext.Provider>
  )
}
