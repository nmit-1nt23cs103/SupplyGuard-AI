
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  CalendarDays,
  CircleUserRound,
  Wifi,
  WifiOff
} from 'lucide-react'

import { getHealth } from '../services/api'

const pageTitles = {
  '/': 'Dashboard Overview',
  '/inventory': 'Inventory Management',
  '/demand': 'Demand Forecasting',
  '/stockout': 'Stockout Risk Analysis',
  '/anomalies': 'Anomaly Detection',
  '/disruptions': 'Delivery Risk Analysis',
  '/recommendations': 'Reorder Recommendations',
  '/prediction': 'Live ML Prediction'
}

function Header() {

  const location = useLocation()
  const [status, setStatus] = useState('checking')

  useEffect(() => {

    const checkHealth = async () => {
      try {
        const response = await getHealth()

        setStatus(
          response.data.status === 'healthy'
            ? 'online'
            : 'offline'
        )

      } catch {
        setStatus('offline')
      }
    }

    checkHealth()

    const interval = setInterval(checkHealth, 30000)

    return () => clearInterval(interval)

  }, [])

  const currentDate = new Date().toLocaleDateString(
    'en-IN',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }
  )

  return (
    <header className="bg-white border-b border-slate-200
      px-8 py-5 flex items-center justify-between sticky
      top-0 z-10 gap-4 flex-wrap">

      <div>

        <h1 className="text-2xl font-bold text-slate-900">
          {pageTitles[location.pathname] || 'SupplyGuard AI'}
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          AI-Powered Supply Chain Intelligence
        </p>

      </div>

      <div className="flex items-center gap-6">

        <div className="flex items-center gap-2
          text-sm text-slate-500">

          <CalendarDays size={18} />

          <span>{currentDate}</span>

        </div>

        <div className={`flex items-center gap-2
          px-3 py-2 rounded-full text-xs font-medium
          ${status === 'online'
            ? 'bg-green-100 text-green-700'
            : status === 'checking'
            ? 'bg-yellow-100 text-yellow-700'
            : 'bg-red-100 text-red-700'
          }`}>

          {status === 'offline'
            ? <WifiOff size={15} />
            : <Wifi size={15} />
          }

          {status === 'online'
            ? 'System Online'
            : status === 'checking'
            ? 'Connecting'
            : 'System Offline'
          }

        </div>

        <div className="flex items-center gap-3
          border-l border-slate-200 pl-5">

          <CircleUserRound
            size={34}
            className="text-slate-500"
          />

          <div>

            <p className="text-sm font-semibold text-slate-800">
              Admin
            </p>

            <p className="text-xs text-slate-500">
              Supply Chain Analyst
            </p>

          </div>

        </div>

      </div>

    </header>
  )
}

export default Header
