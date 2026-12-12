import Image from 'next/image'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-emerald-950">
      <Image
        src="/pexels-yaroslav-shuraev-8851929.jpg"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover object-[72%_center] opacity-80 sm:object-center"
      />
      <main className="flex flex-1 items-center justify-center px-4 pt-12 pb-6">
        {children}
      </main>
      <footer className="bg-linear-to-t from-black/70 to-transparent px-4 pt-6 pb-5 text-center text-sm font-medium text-white">
        © {new Date().getFullYear()} Mercat. All rights reserved.
      </footer>
    </div>
  )
}
