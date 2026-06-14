import { useStore } from '../store/useStore'

export function ToastContainer() {
  const { toasts, removeToast } = useStore()

  return (
    <div className="fixed bottom-6 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={[
            'pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium cursor-pointer max-w-xs',
            'transition-all duration-300',
            toast.type === 'success' && 'bg-emerald-500 text-white',
            toast.type === 'error' && 'bg-red-500 text-white',
            toast.type === 'info' && 'bg-gray-700 text-white'
          ].filter(Boolean).join(' ')}
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}
