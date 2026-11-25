
import { NavLink } from 'react-router-dom'
import {
  ShieldCheck,
  LayoutDashboard,
  Package,
  TrendingUp,
  AlertTriangle,
  Activity,
  Truck,
  ShoppingCart,
  BrainCircuit
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Inventory', path: '/inventory', icon: Package },
  { name: 'Demand Forecast', path: '/demand', icon: TrendingUp },
  { name: 'Stockout Risk', path: '/stockout', icon: AlertTriangle },
  { name: 'Anomaly Detection', path: '/anomalies', icon: Activity },
  { name: 'Delivery Risk', path: '/disruptions', icon: Truck },
  { name: 'Reorder Advice', path: '/recommendations', icon: ShoppingCart },
  { name: 'Live Prediction', path: '/prediction', icon: BrainCircuit }
]

function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-slate-950 text-white
      flex flex-col overflow-y-auto border-r border-slate-800">

      <div className="p-6 border-b border-slate-800">

        <div className="flex items-center gap-3">

          <ShieldCheck size={36} className="text-blue-400" />

          <div>
            <h1 className="text-xl font-bold">
              SupplyGuard AI
            </h1>

            <p className="text-xs text-slate-400">
              Supply Chain Intelligence
            </p>
          </div>

        </div>

      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6">

        <p className="text-xs font-semibold text-slate-500
          uppercase tracking-wider mb-4 px-3">
          Workspace
        </p>

        <div className="space-y-2">

          {menuItems.map(({ name, path, icon: Icon }) => (

            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3
                rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={20} />
              <span>{name}</span>
            </NavLink>

          ))}

        </div>

      </nav>

      <div className="p-5 border-t border-slate-800">

        <div className="bg-slate-900 rounded-lg p-4">

          <div className="flex items-center gap-2">

            <div className="w-2 h-2 bg-green-400 rounded-full" />

            <span className="text-sm text-green-400">
              AI Intelligence
            </span>

          </div>

          <p className="text-xs text-slate-500 mt-2">
            SupplyGuard AI v1.0
          </p>

        </div>

      </div>

    </aside>
  )
}

export default Sidebar
