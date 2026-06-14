import { ReactNode, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { ToastContainer } from './Toast'
import { Moon, Sun, WifiOff } from 'lucide-react'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { darkMode, toggleDarkMode, isOnline, setOnline } = useStore()

  useEffect(() => {
    const handleOnline = () => setOnline(true)
    const handleOffline = () => setOnline(false)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setOnline])

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-800/80 backdrop-blur border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">💸</span>
              <span className="font-bold text-lg tracking-tight text-emerald-500">SplitEasy</span>
            </div>
            <div className="flex items-center gap-3">
              {!isOnline && (
                <span className="flex items-center gap-1 text-xs text-amber-400 font-medium">
                  <WifiOff size={13} />
                  Offline
                </span>
              )}
              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title={darkMode ? 'Modo claro' : 'Modo oscuro'}
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-lg mx-auto px-4 py-6 pb-24">
          {children}
        </main>

        <ToastContainer />
      </div>
    </div>
  )
}
