
import { useEffect, useState, useCallback } from 'react'

import {
  Store,
  Package,
  ShoppingCart,
  AlertTriangle,
  Activity,
  Truck,
  RefreshCw,
  Database
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'

import { getDashboard } from '../services/api'
import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString('en-IN')

function ChartCard({ title, children }) {
  return (
    <div className="bg-white rounded-xl border
      border-slate-200 p-5 shadow-sm min-w-0">

      <h3 className="text-lg font-semibold
        text-slate-800 mb-5">
        {title}
      </h3>

      {children}

    </div>
  )
}

function Dashboard() {

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDashboard = useCallback(async () => {

    try {
      setLoading(true)
      setError(null)

      const response = await getDashboard()

      setData(response.data)

    } catch {
      setError('Unable to fetch dashboard data. Check the backend.')

    } finally {
      setLoading(false)
    }

  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  if (loading) {
    return (
      <LoadingSpinner message="Loading supply chain analytics..." />
    )
  }

  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={fetchDashboard}
      />
    )
  }

  if (!data) return null

  const {
    inventory,
    stockout,
    anomalies,
    disruptions,
    recommendations,
    store_sales,
    store_reorders
  } = data

  const stockoutData = [
    {
      name: 'High',
      value: Number(stockout.high_risk),
      color: '#ef4444'
    },
    {
      name: 'Medium',
      value: Number(stockout.medium_risk),
      color: '#eab308'
    },
    {
      name: 'Low',
      value: Number(stockout.low_risk),
      color: '#22c55e'
    }
  ]

  const anomalyData = [
    {
      name: 'Demand Spikes',
      count: Number(anomalies.demand_spikes),
      color: '#f97316'
    },
    {
      name: 'Demand Drops',
      count: Number(anomalies.demand_drops),
      color: '#8b5cf6'
    }
  ]

  const deliveryData = [
    {
      name: 'Predicted Late',
      value: Number(disruptions.predicted_late),
      color: '#ef4444'
    },
    {
      name: 'Predicted Not Late',
      value: Number(disruptions.predicted_not_late),
      color: '#22c55e'
    }
  ]

  const salesData = store_sales.map(item => ({
    ...item,
    total_sales: Number(item.total_sales)
  }))

  const reorderData = store_reorders.map(item => ({
    ...item,
    recommended_units: Number(item.recommended_units)
  }))

  return (

    <div className="space-y-6">

      {/* Dashboard heading */}

      <div className="flex items-center
        justify-between gap-4 flex-wrap">

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Supply Chain Overview
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Inventory intelligence and predictive analytics
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 bg-blue-600
          hover:bg-blue-700 text-white px-4 py-2
          rounded-lg text-sm font-medium"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Dataset information */}

      <div className="flex items-center gap-3
        bg-blue-50 border border-blue-200
        rounded-lg p-4 text-blue-800 text-sm">

        <Database size={20} className="shrink-0" />

        <div>
          <p className="font-semibold">
            Historical Analytics Dataset
          </p>

          <p>
            {formatNumber(inventory.total_records)}
            {' inventory records | Latest inventory date: '}
            {inventory.latest_inventory_date}
          </p>
        </div>

      </div>

      {/* KPI cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-3 2xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Stores"
          value={formatNumber(inventory.total_stores)}
          icon={Store}
          color="blue"
          subtitle="Retail store network"
        />

        <StatCard
          title="Total Products"
          value={formatNumber(inventory.total_products)}
          icon={Package}
          color="purple"
          subtitle="Unique product IDs"
        />

        <StatCard
          title="Total Units Sold"
          value={formatNumber(inventory.total_units_sold)}
          icon={ShoppingCart}
          color="green"
          subtitle="Historical sales volume"
        />

        <StatCard
          title="High Stockout Risk"
          value={formatNumber(stockout.high_risk)}
          icon={AlertTriangle}
          color="red"
          subtitle="High-risk store-product combinations"
        />

        <StatCard
          title="Detected Anomalies"
          value={formatNumber(anomalies.total_anomalies)}
          icon={Activity}
          color="orange"
          subtitle="Unusual demand records"
        />

        <StatCard
          title="Predicted Late Deliveries"
          value={formatNumber(disruptions.predicted_late)}
          icon={Truck}
          color="red"
          subtitle="XGBoost prediction records"
        />

        <StatCard
          title="Recommended Order Units"
          value={formatNumber(
            recommendations.total_recommended_units
          )}
          icon={ShoppingCart}
          color="purple"
          subtitle="Suggested inventory replenishment"
        />

        <StatCard
          title="Immediate Orders"
          value={formatNumber(
            recommendations.immediate_orders
          )}
          icon={AlertTriangle}
          color="orange"
          subtitle="High-priority replenishment actions"
        />

      </div>

      {/* Stockout and sales charts */}

      <div className="grid grid-cols-1
        xl:grid-cols-2 gap-6">

        <ChartCard title="Stockout Risk Distribution">

          <ResponsiveContainer width="100%" height={300}>

            <PieChart>

              <Pie
                data={stockoutData}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
              >
                {stockoutData.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </ChartCard>

        <ChartCard title="Store-wise Sales">

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={salesData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis dataKey="store_id" />

              <YAxis
                tickFormatter={value =>
                  `${(value / 1000000).toFixed(1)}M`
                }
              />

              <Tooltip
                formatter={value => formatNumber(value)}
              />

              <Bar
                dataKey="total_sales"
                name="Units Sold"
                fill="#3b82f6"
                radius={[6, 6, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </ChartCard>

      </div>

      {/* Anomaly and delivery charts */}

      <div className="grid grid-cols-1
        xl:grid-cols-2 gap-6">

        <ChartCard title="Demand Anomaly Analysis">

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={anomalyData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />

              <Bar
                dataKey="count"
                name="Detected Anomalies"
                radius={[6, 6, 0, 0]}
              >
                {anomalyData.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </ChartCard>

        <ChartCard title="Delivery Risk Analysis">

          <ResponsiveContainer width="100%" height={300}>

            <PieChart>

              <Pie
                data={deliveryData}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
              >
                {deliveryData.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </ChartCard>

      </div>

      {/* Reorder recommendations chart */}

      <ChartCard title="Store-wise Reorder Recommendations">

        <ResponsiveContainer width="100%" height={320}>

          <BarChart data={reorderData}>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis dataKey="store_id" />
            <YAxis />

            <Tooltip
              formatter={value => formatNumber(value)}
            />

            <Bar
              dataKey="recommended_units"
              name="Recommended Units"
              fill="#8b5cf6"
              radius={[6, 6, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </ChartCard>

      {/* Recommendation summary */}

      <div className="grid grid-cols-1
        md:grid-cols-3 gap-5">

        <div className="bg-red-50 border
          border-red-200 rounded-xl p-5">

          <p className="text-red-700 font-medium">
            Order Immediately
          </p>

          <h3 className="text-3xl font-bold text-red-700 mt-2">
            {recommendations.immediate_orders}
          </h3>

          <p className="text-xs text-red-600 mt-2">
            High-priority replenishment
          </p>

        </div>

        <div className="bg-yellow-50 border
          border-yellow-200 rounded-xl p-5">

          <p className="text-yellow-700 font-medium">
            Reorder Soon
          </p>

          <h3 className="text-3xl font-bold text-yellow-700 mt-2">
            {recommendations.reorder_soon}
          </h3>

          <p className="text-xs text-yellow-600 mt-2">
            Medium-priority replenishment
          </p>

        </div>

        <div className="bg-green-50 border
          border-green-200 rounded-xl p-5">

          <p className="text-green-700 font-medium">
            No Order Required
          </p>

          <h3 className="text-3xl font-bold text-green-700 mt-2">
            {recommendations.no_order_required}
          </h3>

          <p className="text-xs text-green-600 mt-2">
            Sufficient stock under current assumptions
          </p>

        </div>

      </div>

      <p className="text-xs text-slate-500">
        Analytics are based on historical datasets.
        Stockout risks and reorder recommendations use
        assumed lead times. Delivery predictions use
        a separate historical supply chain dataset.
      </p>

    </div>
  )
}

export default Dashboard
