const styles = {
  auth: 'bg-black/60 px-5 text-white backdrop-blur-md sm:px-8',
  portal: 'mt-6 border-t border-black/10 text-gray-600',
  landing: 'bg-emerald-950 px-5 text-white sm:px-8',
}

export default function Footer({ variant }: { variant: keyof typeof styles }) {
  return (
    <footer className={styles[variant]}>
      <div className="mx-auto flex min-h-15 max-w-[1600px] flex-col items-center justify-center gap-1 py-3 text-center sm:flex-row sm:justify-between">
        <span className="text-lg font-extrabold tracking-tight">Mercat</span>
        <small className="text-xs sm:text-sm">
          © {new Date().getFullYear()} Mercat. All rights reserved.
        </small>
      </div>
    </footer>
  )
}
