'use client'

import MercatLogo from './MercatLogo'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Box, Gauge, Menu, Store, Upload, X } from 'lucide-react'
import { useStoreGate } from '@/lib/use-store-gate'
import LogoutButton from './LogoutButton'

const links = [
  { label: 'Dashboard', href: '/dashboard', icon: Gauge, color: 'text-slate-600' },
  { label: 'Inventory', href: '/inventory', icon: Box, color: 'text-market' },
  { label: 'Upload inventory', href: '/upload', icon: Upload, color: 'text-orange-600' },
  { label: 'Store profile', href: '/store-profile', icon: Store, color: 'text-purple-700' },
]

export default function Sidebar() {
  const path = usePathname()
  const { store } = useStoreGate()
  const [open, setOpen] = useState(false)
  return (
    <aside className="panel relative z-30 h-fit shrink-0 p-3 md:sticky md:top-6 md:flex md:h-[calc(100dvh-3rem)] md:w-56 md:flex-col md:overflow-y-auto lg:w-64">
      <div className="flex items-center justify-between px-3 md:py-3">
        <Link href="/dashboard" onClick={() => setOpen(false)}>
          <MercatLogo className="w-28 md:w-32" />
        </Link>
        <button className="rounded-xl bg-mint p-2 text-market md:hidden" aria-expanded={open}
          aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <div className={`${open ? 'flex' : 'hidden'} flex-1 flex-col md:flex`}>
        <Link href="/store-profile" onClick={() => setOpen(false)}
          className="my-4 flex items-center gap-3 rounded-2xl bg-peach p-3 hover:bg-orange-100">
          <Store className="shrink-0 text-orange-600" size={26} />
          <div className="min-w-0">
            <p className="font-bold wrap-anywhere">{store?.name ?? 'Store profile'}</p>
            {store?.address && <p className="truncate text-sm text-gray-600" title={store.address}>{store.address}</p>}
          </div>
        </Link>
        <nav aria-label="Store navigation" className="space-y-1 py-2">
          {links.map(({ href, label, icon: Icon, color }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              aria-current={path === href ? 'page' : undefined} className="nav-item">
              <Icon size={21} className={path === href ? '' : color} />{label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-gray-200 pt-2"><LogoutButton /></div>
      </div>
    </aside>
  )
}
