import MercatLogo from './MercatLogo'
import Link from 'next/link'

const styles = {
  auth: 'px-5 text-white text-shadow-[0_1px_4px_rgba(0,0,0,0.95),0_0_2px_black] sm:px-8',
  portal: 'mt-6 border-t border-black/10 text-gray-600',
  landing: 'bg-emerald-950 px-5 text-white sm:px-8',
}

export default function Footer({ variant }: { variant: keyof typeof styles }) {
  return (
    <footer className={styles[variant]}>
      <div className={`mx-auto flex min-h-15 max-w-[1600px] flex-col items-center justify-center gap-1 py-3 text-center ${variant === 'landing' ? 'lg:flex-row lg:justify-between' : 'sm:flex-row sm:justify-between'}` }>
        <MercatLogo className={variant === 'portal' ? 'w-20' : 'w-24 brightness-0 invert drop-shadow-md'} />
        {variant === 'landing' && (
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-4 py-3 text-sm">
            <a href="#how-it-works">How it works</a>
            <a href="#shoppers">For shoppers</a>
            <a href="#stores">For stores</a>
            <Link href="/login">Store sign in</Link>
          </nav>
        )}
        <small className="text-xs sm:text-sm">
          © {new Date().getFullYear()} Mercat. All rights reserved.
        </small>
      </div>
    </footer>
  )
}
