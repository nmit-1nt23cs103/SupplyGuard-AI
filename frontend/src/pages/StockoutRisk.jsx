
import { useEffect, useState } from 'react'

import {
  Package,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Filter,
  RotateCcw
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from 'recharts'

import {
  getStockoutRisk,
  getStores,
  getProducts
} from '../services/api'

import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import RiskBadge from '../components/RiskBadge'

function StockoutRisk() {

  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])

  const [store, setStore] = useState('')
  const [product, setProduct] = useState('')
  const [risk, setRisk] = useState('')

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [optionsError, setOptionsError] = useState(null)

  async function loadRisk(
    storeId = '',
    productId = '',
    riskLevel = ''
  ) {

    setLoading(true)
    setError(null)

    try {

      const params = {}

      if (storeId) params.store_id = storeId
      if (productId) params.product_id = productId
      if (riskLevel) params.risk_level = riskLevel

      const response = await getStockoutRisk(params)

      setData(response.data)

    } catch {

      setError('Unable to load stockout risk records.')

    } finally {

      setLoading(false)

    }
  }

  useEffect(() => {

    Promise.all([
      getStores(),
      getProducts()
    ]).then(([storeResponse, productResponse]) => {

      setStores(storeResponse.data.stores)
      setProducts(productResponse.data.products)

    }).catch(() => {

      setOptionsError('Unable to load store and product options.')

    })

    loadRisk()

  }, [])

  function resetFilters() {

    setStore('')
    setProduct('')
    setRisk('')

    loadRisk()

  }

  const chartData = data ? [
    {
      name: 'High',
      value: Number(data.summary.high_risk),
      color: '#ef4444'
    },
    {
      name: 'Medium',
      value: Number(data.summary.medium_risk),
      color: '#eab308'
    },
    {
      name: 'Low',
      value: Number(data.summary.low_risk),
      color: '#22c55e'
    }
  ] : []

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div>

        <h2 className="text-2xl font-bold text-slate-900">
          Stockout Risk Analysis
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Identify inventory shortages and prioritize replenishment.
        </p>

      </div>

      {/* Risk methodology */}

      <div className="bg-blue-50 border border-blue-200
        rounded-xl p-4 text-blue-800">

        <p className="font-semibold">
          Inventory Risk Assessment
        </p>

        <p className="text-sm mt-2">
          Risk levels are calculated using current stock,
          recent average daily sales, an assumed 3-day
          lead time and a 20% safety stock factor.
        </p>

      </div>

      {/* Filters */}

      <div className="bg-white border
        border-slate-200 rounded-xl p-5">

        <h3 className="font-semibold mb-5 flex
          items-center gap-2">

          <Filter size={20} className="text-blue-600" />
          Risk Filters

        </h3>

        {optionsError && (
          <p className="text-sm text-red-600 mb-4">
            {optionsError}
          </p>
        )}

        <div className="grid grid-cols-1
          md:grid-cols-3 gap-5">

          <div>

            <label className="block text-sm font-medium mb-2">
              Select Store
            </label>

            <select
              value={store}
              onChange={e => setStore(e.target.value)}
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Stores</option>

              {stores.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Select Product
            </label>

            <select
              value={product}
              onChange={e => setProduct(e.target.value)}
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Products</option>

              {products.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Risk Level
            </label>

            <select
              value={risk}
              onChange={e => setRisk(e.target.value)}
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Risks</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>

            </select>

          </div>

        </div>

        <div className="flex gap-3 mt-5 flex-wrap">

          <button
            disabled={loading}
            onClick={() => loadRisk(store, product, risk)}
            className="bg-blue-600 hover:bg-blue-700
            text-white px-5 py-2 rounded-lg flex
            items-center gap-2 disabled:opacity-50"
          >
            <Filter size={16} />
            Apply Filters
          </button>

          <button
            disabled={loading}
            onClick={resetFilters}
            className="border border-slate-300
            rounded-lg px-5 py-2 hover:bg-slate-100
            flex items-center gap-2 disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>

        </div>

      </div>

      {loading ? (

        <LoadingSpinner message="Loading stockout risks..." />

      ) : error ? (

        <ErrorMessage
          message={error}
          onRetry={() => loadRisk(store, product, risk)}
        />

      ) : data && (

        <>

          {/* Statistics */}

          <div className="grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-4 gap-5">

            <StatCard
              title="Total Combinations"
              value={data.total_records}
              icon={Package}
              color="blue"
              subtitle="Matching store-product combinations"
            />

            <StatCard
              title="High Risk"
              value={data.summary.high_risk}
              icon={AlertTriangle}
              color="red"
              subtitle="Immediate attention required"
            />

            <StatCard
              title="Medium Risk"
              value={data.summary.medium_risk}
              icon={Clock}
              color="yellow"
              subtitle="Replenishment needed soon"
            />

            <StatCard
              title="Low Risk"
              value={data.summary.low_risk}
              icon={ShieldCheck}
              color="green"
              subtitle="Sufficient stock under assumptions"
            />

          </div>

          {/* Risk distribution */}

          <div className="bg-white border
            border-slate-200 rounded-xl p-5 min-w-0">

            <h3 className="text-lg font-semibold mb-5">
              Stockout Risk Distribution
            </h3>

            {data.total_records === 0 ? (

              <p className="text-center text-slate-500 py-10">
                No matching risk records.
              </p>

            ) : (

              <ResponsiveContainer width="100%" height={320}>

                <PieChart>

                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={110}
                    paddingAngle={3}
                    label={({ percent }) =>
                      `${(percent * 100).toFixed(0)}%`
                    }
                  >

                    {chartData.map(item => (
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

            )}

          </div>

          {/* Risk records */}

          <div className="bg-white border
            border-slate-200 rounded-xl overflow-hidden">

            <div className="p-5 border-b border-slate-200">

              <h3 className="text-lg font-semibold">
                Stockout Risk Records
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                {data.total_records} records,
                sorted by estimated stock coverage.
              </p>

            </div>

            {data.data.length === 0 ? (

              <p className="p-10 text-center text-slate-500">
                No matching stockout records found.
              </p>

            ) : (

              <div className="overflow-auto max-h-150">

                <table className="w-full text-sm
                  text-left whitespace-nowrap">

                  <thead className="bg-slate-50 sticky top-0">

                    <tr>

                      {[
                        'Store',
                        'Product',
                        'Current Stock',
                        'Daily Demand',
                        'Lead Time',
                        'Safety Stock',
                        'Reorder Point',
                        'Days Until Stockout',
                        'Risk Level'
                      ].map(column => (

                        <th
                          key={column}
                          className="px-5 py-4 font-semibold"
                        >
                          {column}
                        </th>

                      ))}

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {data.data.map(item => (

                      <tr
                        key={item.id}
                        className="hover:bg-slate-50"
                      >

                        <td className="px-5 py-4
                          text-blue-600 font-medium">
                          {item.store_id}
                        </td>

                        <td className="px-5 py-4 font-medium">
                          {item.product_id}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          {item.current_stock}
                        </td>

                        <td className="px-5 py-4">
                          {Number(item.daily_demand).toFixed(2)}
                        </td>

                        <td className="px-5 py-4">
                          {item.lead_time} days
                        </td>

                        <td className="px-5 py-4">
                          {item.safety_stock}
                        </td>

                        <td className="px-5 py-4">
                          {item.reorder_point}
                        </td>

                        <td className={`px-5 py-4 font-semibold
                          ${item.risk_level === 'High'
                            ? 'text-red-600'
                            : 'text-slate-700'
                          }`}>

                          {item.days_until_stockout == null
                            ? 'N/A'
                            : `${Number(item.days_until_stockout)
                                .toFixed(2)} days`
                          }

                        </td>

                        <td className="px-5 py-4">

                          <RiskBadge risk={item.risk_level} />

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </div>

          <p className="text-xs text-slate-500">
            Stockout risk is estimated from historical
            inventory and assumed replenishment lead times.
            Risk categories are rule-based estimates,
            not verified stockout probabilities.
          </p>

        </>

      )}

    </div>
  )
}

export default StockoutRisk
