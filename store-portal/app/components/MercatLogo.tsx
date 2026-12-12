import Image from 'next/image'

export default function MercatLogo({ className = '' }: { className?: string }) {
  return (
    <Image
      src="/brand/mercat-logo.svg"
      alt="Mercat"
      width={143}
      height={50}
      unoptimized
      className={`h-auto ${className}`}
    />
  )
}
