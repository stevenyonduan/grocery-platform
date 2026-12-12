import type { Metadata } from 'next'
import '@fontsource-variable/dm-sans/index.css'
import './globals.css'

export const metadata: Metadata = {
  icons: { icon: { url: '/brand/mercat-icon.svg', type: 'image/svg+xml', sizes: 'any' } },
  title: 'Mercat — Store portal',
  description: 'Manage your store profile, inventory and pricing.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <body>{children}</body>
    </html>
  )
}
