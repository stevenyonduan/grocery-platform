import Link from 'next/link'

export default function StoreProfileRequiredOverlay() {
  return (
    <div className="absolute inset-0 z-20 flex items-start justify-center rounded-3xl bg-black/30 p-4">
      <div className="panel my-auto max-w-md p-8 text-center">
        <h2 className="text-xl font-bold">Store profile required</h2>
        <p className="my-5 text-gray-600">Create your store profile to start managing inventory.</p>
        <Link href="/store-profile" className="primary">Create store profile</Link>
      </div>
    </div>
  )
}
