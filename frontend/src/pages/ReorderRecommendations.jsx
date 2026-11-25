
import { useEffect, useState } from 'react'

import {
  ShoppingCart,
  AlertTriangle,
  Clock,
  CheckCircle,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'

import {
  getRecommendations,
  getStores,
  getProducts
} from '../services/api'

import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import RiskBadge from '../components/RiskBadge'

const PAGE_SIZE = 20

const defaultFilters = {
  store_id: '',
  product_id: '',
  priority: ''
}

const formatNumber = value =>
  Number(value ?? 0).toLocaleString('en-IN')

function ReorderRecommendations() {

  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])

  const [draft, setDraft] = useState(defaultFilters)
  const [filters, setFilters] = useState(defaultFilters)

  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [optionsError, setOptionsError] = useState(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {

    let active = true

    setOptionsError(null)

    Promise.all([
      getStores(),
      getProducts()
    ]).then(([s, p]) => {

      if (!active) return

      setStores(s.data.stores)
      setProducts(p.data.products)

    }).catch(() => {

      if (active) {
        setOptionsError('Unable to load filter options.')
      }

    })

    return () => { active = false }

  }, [retry])

  useEffect(() => {

    let active = true

    async function loadRecommendations() {

      setLoading(true)
      setError(null)

      try {

        const params = {
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE
        }

        if (filters.store_id) {
          params.store_id = filters.store_id
        }

        if (filters.product_id) {
          params.product_id = filters.product_id
        }

        if (filters.priority !== '') {
          params.priority = Number(filters.priority)
        }

        const response = await getRecommendations(params)

        if (active) setData(response.data)

      } catch {

        if (active) {
          setError('Unable to load reorder recommendations.')
        }

      } finally {

        if (active) setLoading(false)

      }

    }

    loadRecommendations()

    return () => { active = false }

  }, [filters, page, retry])

  function updateFilter(key, value) {

    setDraft(previous => ({
      ...previous,
      [key]: value
    }))

  }

  function applyFilters() {

    setPage(1)
    setFilters({ ...draft })

  }

  function resetFilters() {

    setDraft({ ...defaultFilters })
    setFilters({ ...defaultFilters })
    setPage(1)

  }

  const summary = data?.summary

  const total = Number(summary?.total_records ?? 0)

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  )

  const storeData = data
    ? data.store_summary.map(item => ({
        ...item,
        recommended_units: Number(item.recommended_units)
      }))
    : []

  const priorityData = summary ? [
    {
      name: 'Order Immediately',
      value: Number(summary.immediate_orders),
      color: '#ef4444'
    },
    {
      name: 'Reorder Soon',
      value: Number(summary.reorder_soon),
      color: '#eab308'
    },
    {
      name: 'No Order Required',
      value: Number(summary.no_order_required),
      color: '#22c55e'
    }
  ] : []

  return (

    <div className="space-y-6">

      {/* Page heading */}

      <div>

        <h2 className="text-2xl font-bold text-slate-900">
          Reorder Recommendations
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Optimize inventory replenishment and prioritize
          products requiring attention.
        </p>

      </div>

      {/* Method information */}

      <div className="bg-blue-50 border border-blue-200
        rounded-xl p-4 flex items-center gap-3">

        <ShoppingCart
          size={28}
          className="text-blue-600 shrink-0"
        />

        <div>

          <p className="font-semibold text-blue-800">
            Intelligent Replenishment Planning
          </p>

          <p className="text-sm text-blue-700 mt-1">
            Recommendations are calculated using recent
            demand, current inventory, safety stock,
            a 3-day lead time and a 7-day review period.
          </p>

        </div>

      </div>

      {/* Filters */}

      <div className="bg-white border
        border-slate-200 rounded-xl p-5">

        <h3 className="font-semibold mb-5
          flex items-center gap-2">

          <Filter size={20} className="text-blue-600" />
          Recommendation Filters

        </h3>

        {optionsError && (
          <p className="text-sm text-red-600 mb-4">
            {optionsError}
            <button
              onClick={() => setRetry(n => n + 1)}
              className="ml-2 underline"
            >
              Retry
            </button>
          </p>
        )}

        <div className="grid grid-cols-1
          md:grid-cols-3 gap-5">

          <div>

            <label className="block text-sm font-medium mb-2">
              Select Store
            </label>

            <select
              value={draft.store_id}
              onChange={e =>
                updateFilter('store_id', e.target.value)
              }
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
              value={draft.product_id}
              onChange={e =>
                updateFilter('product_id', e.target.value)
              }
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
              Reorder Priority
            </label>

            <select
              value={draft.priority}
              onChange={e =>
                updateFilter('priority', e.target.value)
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Priorities</option>
              <option value="1">Order Immediately</option>
              <option value="2">Reorder Soon</option>
              <option value="3">No Order Required</option>

            </select>

          </div>

        </div>

        <div className="flex gap-3 mt-5 flex-wrap">

          <button
            onClick={applyFilters}
            className="bg-blue-600 hover:bg-blue-700
            text-white px-5 py-2 rounded-lg
            flex items-center gap-2"
          >
            <Filter size={16} />
            Apply Filters
          </button>

          <button
            onClick={resetFilters}
            className="border border-slate-300
            rounded-lg px-5 py-2 hover:bg-slate-100
            flex items-center gap-2"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>

        </div>

      </div>

      {loading ? (

        <LoadingSpinner message="Loading recommendations..." />

      ) : error ? (

        <ErrorMessage
          message={error}
          onRetry={() => setRetry(n => n + 1)}
        />

      ) : data && (

        <>

          {/* KPI cards */}

          <div className="grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-4 gap-5">

            <StatCard
              title="Recommended Order Units"
              value={formatNumber(
                summary.total_recommended_units
              )}
              icon={ShoppingCart}
              color="blue"
              subtitle="Total suggested replenishment"
            />

            <StatCard
              title="Order Immediately"
              value={formatNumber(summary.immediate_orders)}
              icon={AlertTriangle}
              color="red"
              subtitle="High-priority combinations"
            />

            <StatCard
              title="Reorder Soon"
              value={formatNumber(summary.reorder_soon)}
              icon={Clock}
              color="yellow"
              subtitle="Medium-priority combinations"
            />

            <StatCard
              title="No Order Required"
              value={formatNumber(summary.no_order_required)}
              icon={CheckCircle}
              color="green"
              subtitle="Sufficient inventory"
            />

          </div>

          {/* Charts */}

          <div className="grid grid-cols-1
            xl:grid-cols-2 gap-6">

            <div className="bg-white border
              border-slate-200 rounded-xl p-5 min-w-0">

              <h3 className="text-lg font-semibold mb-5">
                Store-wise Recommended Order Quantity
              </h3>

              <ResponsiveContainer width="100%" height={320}>

                <BarChart data={storeData}>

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

            </div>

            <div className="bg-white border
              border-slate-200 rounded-xl p-5 min-w-0">

              <h3 className="text-lg font-semibold mb-5">
                Replenishment Priority Distribution
              </h3>

              {total === 0 ? (

                <p className="text-center text-slate-500 py-10">
                  No matching recommendations.
                </p>

              ) : (

                <ResponsiveContainer width="100%" height={320}>

                  <PieChart>

                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={2}
                    >

                      {priorityData.map(item => (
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

          </div>

          {/* Recommendation records */}

          <div className="bg-white border
            border-slate-200 rounded-xl overflow-hidden">

            <div className="p-5 border-b border-slate-200">

              <h3 className="text-lg font-semibold">
                Reorder Recommendation Records
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                {formatNumber(total)} matching records,
                sorted by replenishment priority.
              </p>

            </div>

            {data.data.length === 0 ? (

              <p className="p-10 text-center text-slate-500">
                No matching recommendations found.
              </p>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full text-sm
                  text-left whitespace-nowrap">

                  <thead className="bg-slate-50">

                    <tr>

                      {[
                        'Store',
                        'Product',
                        'Current Stock',
                        'Daily Demand',
                        'Reorder Point',
                        'Target Inventory',
                        'Recommended Quantity',
                        'Recommendation',
                        'Priority'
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
                          font-medium text-blue-600">
                          {item.store_id}
                        </td>

                        <td className="px-5 py-4">
                          {item.product_id}
                        </td>

                        <td className="px-5 py-4">
                          {formatNumber(item.current_stock)}
                        </td>

                        <td className="px-5 py-4">
                          {Number(item.daily_demand).toFixed(2)}
                        </td>

                        <td className="px-5 py-4">
                          {formatNumber(item.reorder_point)}
                        </td>

                        <td className="px-5 py-4">
                          {formatNumber(item.target_inventory)}
                        </td>

                        <td className="px-5 py-4
                          font-bold text-purple-700">
                          {formatNumber(
                            item.recommended_order_quantity
                          )}
                        </td>

                        <td className="px-5 py-4">

                          <RiskBadge
                            risk={item.recommendation}
                          />

                        </td>

                        <td className="px-5 py-4">

                          <RiskBadge
                            risk={
                              Number(item.priority) === 1
                                ? 'High'
                                : Number(item.priority) === 2
                                ? 'Medium'
                                : 'Low'
                            }
                          />

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

            {/* Pagination */}

            <div className="flex items-center justify-between
              flex-wrap gap-4 p-5 border-t border-slate-200">

              <p className="text-sm text-slate-500">

                Showing {total === 0
                  ? 0
                  : (page - 1) * PAGE_SIZE + 1}
                {' – '}
                {Math.min(page * PAGE_SIZE, total)}
                {' of '}
                {formatNumber(total)} records

              </p>

              <div className="flex items-center gap-3">

                <button
                  disabled={page === 1 || loading}
                  onClick={() => setPage(p => p - 1)}
                  className="border border-slate-300
                  rounded-lg p-2 disabled:opacity-40"
                >
                  <ChevronLeft size={20} />
                </button>

                <span className="text-sm font-medium">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page >= totalPages || loading}
                  onClick={() => setPage(p => p + 1)}
                  className="border border-slate-300
                  rounded-lg p-2 disabled:opacity-40"
                >
                  <ChevronRight size={20} />
                </button>

              </div>

            </div>

          </div>

          <p className="text-xs text-slate-500">
            Recommendations are based on historical inventory,
            estimated demand and assumed replenishment periods.
            Incoming shipments, budget constraints and warehouse
            capacity are not included. Recommendations do not
            automatically place purchase orders.
          </p>

        </>

      )}

    </div>

  )
}

export default ReorderRecommendations
