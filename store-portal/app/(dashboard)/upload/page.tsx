'use client'

import StoreProfileRequiredOverlay from '@/app/components/StoreProfileRequiredOverlay'
import { useStoreGate } from '@/lib/use-store-gate'

export default function UploadPage() {
  const { isChecking, missingStoreProfile } = useStoreGate()

  if (isChecking) {
    return <p className="text-sm text-gray-500">Loading upload page...</p>
  }

  return (
    <>
      <div className="max-w-2xl">
        <h2 className="text-xl font-semibold text-gray-900">
          Upload Inventory
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Upload a CSV or Excel file here.
        </p>
      </div>

      {missingStoreProfile && <StoreProfileRequiredOverlay />}
    </>
  )
}