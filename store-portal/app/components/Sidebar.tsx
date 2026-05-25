'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import LogoutButton from './LogoutButton'

const navLinks = [
  { label: 'Dashboard', href: '/' },
  { label: 'Store Profile', href: '/store-profile' },
  { label: 'Inventory', href: '/inventory' },
  { label: 'Upload Inventory', href: '/upload' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-14 items-center border-b border-gray-200 px-5">
        <span className="text-sm font-semibold tracking-tight text-gray-900">
          Grocery Platform
        </span>
      </div>

      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-0.5">
          {navLinks.map(({ label, href }) => {
            const isActive = pathname === href

            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-gray-100 font-medium text-gray-900'
                      : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                  }`}
                >
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="border-t border-gray-100 px-3 py-4">
        <LogoutButton />
      </div>
    </aside>
  )
}