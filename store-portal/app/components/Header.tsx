'use client'

import { usePathname } from 'next/navigation'

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/store-profile': 'Store Profile',
  '/inventory': 'Inventory',
  '/upload': 'Upload Inventory',
}

export default function Header() {
  const pathname = usePathname()
  const title = pageTitles[pathname] ?? 'Grocery Platform'

  return (
    <header className="h-14 shrink-0 border-b border-gray-200 bg-white flex items-center px-6">
      <h1 className="text-sm font-medium text-gray-900">{title}</h1>
    </header>
  )
}
