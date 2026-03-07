export function Toast({ message, type }) {
  if (!message) return null

  const colors = {
    success: 'bg-green-600 dark:bg-green-700',
    error: 'bg-red-600 dark:bg-red-700',
    info: 'bg-blue-600 dark:bg-blue-700'
  }

  return (
    <div className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-lg text-white shadow-lg transition-colors duration-300 ${colors[type] ?? colors.info}`}>
      {message}
    </div>
  )
}
