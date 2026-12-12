import type { Metadata } from 'next'
import '@fontsource-variable/dm-sans/index.css'
import './globals.css'

export const metadata: Metadata = {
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
