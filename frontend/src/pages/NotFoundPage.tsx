import { Link } from 'react-router-dom'
import { Home, AlertTriangle } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 dark:bg-surface-950 p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle size={48} className="text-red-500" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">404</h1>
        <p className="text-xl text-slate-600 dark:text-slate-400">Oops! Page not found.</p>
        <p className="text-slate-500 text-sm">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link to="/" className="btn-primary inline-flex mt-4">
          <Home size={18} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
