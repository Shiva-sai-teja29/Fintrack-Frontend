export function Toast({ message, type }) {
  if (!message) return null

  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600'
  }

  return (
    <div className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-lg text-white shadow-lg ${colors[type]}`}>
      {message}
    </div>
  )
}
