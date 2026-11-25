
import { AlertCircle, RefreshCw } from 'lucide-react'

function ErrorMessage({
  message = 'Something went wrong.',
  onRetry
}) {
  return (
    <div className="bg-red-50 border border-red-200
      rounded-xl p-6 text-center"
      role="alert">

      <AlertCircle
        size={36}
        className="text-red-600 mx-auto mb-3"
      />

      <h3 className="font-semibold text-red-700">
        Unable to Load Data
      </h3>

      <p className="text-sm text-red-600 mt-2">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2
          bg-red-600 text-white px-4 py-2 rounded-lg
          hover:bg-red-700"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      )}

    </div>
  )
}

export default ErrorMessage
