export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-slate-900 transition-colors duration-300">
      <div className="flex flex-col items-center gap-3">
        {/* Spinner */}
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 dark:border-slate-600 border-t-blue-600 dark:border-t-blue-400" />

        {/* Optional text */}
        <p className="text-sm text-gray-600 dark:text-gray-400">{text}</p>
      </div>
    </div>
  )
}
