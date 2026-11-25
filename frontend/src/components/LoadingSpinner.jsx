
import { LoaderCircle } from 'lucide-react'

function LoadingSpinner({
  message = 'Loading data...'
}) {
  return (
    <div className="flex flex-col items-center
      justify-center min-h-64 gap-4"
      role="status">

      <LoaderCircle
        size={40}
        className="animate-spin text-blue-600"
      />

      <p className="text-sm text-slate-500">
        {message}
      </p>

    </div>
  )
}

export default LoadingSpinner
