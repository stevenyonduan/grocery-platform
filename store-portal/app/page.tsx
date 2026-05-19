export default function DashboardPage() {
  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900">Welcome back</h2>
        <p className="mt-1 text-sm text-gray-500">
          Here&apos;s an overview of your store.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Products', value: '—' },
          { label: 'Last Upload', value: '—' },
          { label: 'Store Status', value: '—' },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg border border-gray-200 bg-white px-5 py-4"
          >
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {label}
            </p>
            <p className="mt-2 text-2xl font-semibold text-gray-400">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
