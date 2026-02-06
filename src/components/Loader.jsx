export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100">
      <div className="flex flex-col items-center gap-3">
        {/* Spinner */}
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />

        {/* Optional text */}
        <p className="text-sm text-gray-600">{text}</p>
      </div>
    </div>
  )
}
