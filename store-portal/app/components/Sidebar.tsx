'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navLinks = [
  { label: 'Dashboard', href: '/' },
  { label: 'Store Profile', href: '/store-profile' },
  { label: 'Inventory', href: '/inventory' },
  { label: 'Upload Inventory', href: '/upload' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 border-r border-gray-200 bg-white flex flex-col">
      <div className="h-14 flex items-center px-5 border-b border-gray-200">
        <span className="text-sm font-semibold text-gray-900 tracking-tight">
          Grocery Platform
        </span>
      </div>
      <nav className="flex-1 py-4 px-3">
        <ul className="space-y-0.5">
          {navLinks.map(({ label, href }) => {
            const isActive = pathname === href
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive
                      ? 'bg-gray-100 text-gray-900 font-medium'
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
    </aside>
  )
}
