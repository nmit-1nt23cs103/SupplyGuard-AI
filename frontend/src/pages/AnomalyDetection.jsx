
import { useEffect, useState } from 'react'

import {
  Database,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  BrainCircuit,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight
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

import {
  getAnomalies,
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
  anomaly_type: '',
  anomalies_only: true
}

function AnomalyDetection() {

  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])

  const [draft, setDraft] = useState(defaultFilters)
  const [filters, setFilters] = useState(defaultFilters)

  const [overview, setOverview] = useState(null)
  const [data, setData] = useState(null)

  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {

    let active = true

    Promise.all([
      getStores(),
      getProducts(),
      getAnomalies({
        anomalies_only: false,
        limit: 1
      })
    ]).then(([s, p, a]) => {

      if (!active) return

      setStores(s.data.stores)
      setProducts(p.data.products)
      setOverview(a.data.summary)

    }).catch(() => {

      if (active) {
        setError('Unable to load anomaly overview.')
      }

    })

    return () => { active = false }

  }, [retry])

  useEffect(() => {

    let active = true

    async function loadAnomalies() {

      setLoading(true)
      setError(null)

      try {

        const params = {
          anomalies_only: filters.anomalies_only,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE
        }

        if (filters.store_id) {
          params.store_id = filters.store_id
        }

        if (filters.product_id) {
          params.product_id = filters.product_id
        }

        if (filters.anomaly_type) {
          params.anomaly_type = filters.anomaly_type
        }

        const response = await getAnomalies(params)

        if (active) setData(response.data)

      } catch {

        if (active) {
          setError('Unable to load anomaly records.')
        }

      } finally {

        if (active) setLoading(false)

      }

    }

    loadAnomalies()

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

  const total = Number(data?.summary.total_records ?? 0)

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  )

  const distribution = overview ? [
    {
      name: 'Normal',
      value: Number(overview.normal_records),
      color: '#22c55e'
    },
    {
      name: 'Anomaly',
      value: Number(overview.total_anomalies),
      color: '#ef4444'
    }
  ] : []

  const anomalyTypes = overview ? [
    {
      name: 'Demand Spikes',
      count: Number(overview.demand_spikes),
      color: '#f97316'
    },
    {
      name: 'Demand Drops',
      count: Number(overview.demand_drops),
      color: '#8b5cf6'
    }
  ] : []

  const anomalyRate = overview?.total_records
    ? (
        overview.total_anomalies /
        overview.total_records * 100
      ).toFixed(2)
    : '0.00'

  const formatNumber = value =>
    Number(value ?? 0).toLocaleString('en-IN')

  return (

    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold text-slate-900">
          Anomaly Detection
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Detect unusual demand patterns across stores
          and products.
        </p>

      </div>

      {/* Model information */}

      <div className="bg-blue-50 border border-blue-200
        rounded-xl p-4 flex items-center gap-3">

        <BrainCircuit
          size={28}
          className="text-blue-600 shrink-0"
        />

        <div>

          <p className="font-semibold text-blue-800">
            Isolation Forest Model
          </p>

          <p className="text-sm text-blue-700 mt-1">
            Unsupervised machine learning for identifying
            unusual demand spikes and drops.
          </p>

        </div>

      </div>

      {/* Overall statistics */}

      {overview && (

        <>

          <div className="grid grid-cols-1 sm:grid-cols-2
            xl:grid-cols-4 gap-5">

            <StatCard
              title="Total Evaluated Records"
              value={formatNumber(overview.total_records)}
              icon={Database}
              color="blue"
              subtitle="Historical test dataset"
            />

            <StatCard
              title="Detected Anomalies"
              value={formatNumber(overview.total_anomalies)}
              icon={AlertTriangle}
              color="red"
              subtitle={`${anomalyRate}% detection rate`}
            />

            <StatCard
              title="Demand Spikes"
              value={formatNumber(overview.demand_spikes)}
              icon={TrendingUp}
              color="orange"
              subtitle="Unusually high sales"
            />

            <StatCard
              title="Demand Drops"
              value={formatNumber(overview.demand_drops)}
              icon={TrendingDown}
              color="purple"
              subtitle="Unusually low sales"
            />

          </div>

          {/* Charts */}

          <div className="grid grid-cols-1
            xl:grid-cols-2 gap-6">

            <div className="bg-white border
              border-slate-200 rounded-xl p-5 min-w-0">

              <h3 className="text-lg font-semibold mb-5">
                Overall Anomaly Distribution
              </h3>

              <ResponsiveContainer width="100%" height={300}>

                <PieChart>

                  <Pie
                    data={distribution}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={2}
                  >

                    {distribution.map(item => (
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

            </div>

            <div className="bg-white border
              border-slate-200 rounded-xl p-5 min-w-0">

              <h3 className="text-lg font-semibold mb-5">
                Overall Demand Anomaly Types
              </h3>

              <ResponsiveContainer width="100%" height={300}>

                <BarChart data={anomalyTypes}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Anomalies"
                    radius={[6, 6, 0, 0]}
                  >

                    {anomalyTypes.map(item => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}

                  </Bar>

                </BarChart>

              </ResponsiveContainer>

            </div>

          </div>

        </>

      )}

      {/* Filters */}

      <div className="bg-white border
        border-slate-200 rounded-xl p-5">

        <h3 className="font-semibold mb-5
          flex items-center gap-2">

          <Filter size={20} className="text-blue-600" />
          Anomaly Filters

        </h3>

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
              Anomaly Type
            </label>

            <select
              value={draft.anomaly_type}
              onChange={e =>
                updateFilter('anomaly_type', e.target.value)
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Types</option>
              <option value="Demand Spike">Demand Spike</option>
              <option value="Demand Drop">Demand Drop</option>

            </select>

          </div>

        </div>

        <label className="flex items-center gap-2 mt-5 text-sm">

          <input
            type="checkbox"
            checked={draft.anomalies_only}
            onChange={e =>
              updateFilter('anomalies_only', e.target.checked)
            }
            className="w-4 h-4 accent-blue-600"
          />

          Show anomalies only

        </label>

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

      {/* Anomaly records */}

      {loading ? (

        <LoadingSpinner message="Loading anomaly records..." />

      ) : error ? (

        <ErrorMessage
          message={error}
          onRetry={() => setRetry(n => n + 1)}
        />

      ) : data && (

        <div className="bg-white border
          border-slate-200 rounded-xl overflow-hidden">

          <div className="p-5 border-b border-slate-200">

            <h3 className="text-lg font-semibold">
              Demand Anomaly Records
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              {formatNumber(total)} matching records,
              sorted by anomaly score.
            </p>

          </div>

          {data.data.length === 0 ? (

            <p className="p-10 text-center text-slate-500">
              No matching records found.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full text-sm
                text-left whitespace-nowrap">

                <thead className="bg-slate-50">

                  <tr>

                    {[
                      'Date',
                      'Store',
                      'Product',
                      'Units Sold',
                      'Recent Avg. Sales',
                      'Deviation',
                      'Anomaly Score',
                      'Anomaly Type',
                      'Status'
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

                      <td className="px-5 py-4">
                        {String(item.date).slice(0, 10)}
                      </td>

                      <td className="px-5 py-4
                        text-blue-600 font-medium">
                        {item.store_id}
                      </td>

                      <td className="px-5 py-4">
                        {item.product_id}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {item.units_sold}
                      </td>

                      <td className="px-5 py-4">
                        {Number(item.rolling_mean).toFixed(2)}
                      </td>

                      <td className="px-5 py-4">
                        {Number(item.demand_deviation).toFixed(2)}
                      </td>

                      <td className={`px-5 py-4 font-medium
                        ${item.anomaly === -1
                          ? 'text-red-600'
                          : 'text-slate-600'
                        }`}>
                        {Number(item.anomaly_score).toFixed(4)}
                      </td>

                      <td className="px-5 py-4">

                        <span className={
                          item.anomaly_type === 'Demand Spike'
                            ? 'text-orange-600 font-medium'
                            : item.anomaly_type === 'Demand Drop'
                            ? 'text-purple-600 font-medium'
                            : 'text-slate-500'
                        }>

                          {item.anomaly_type}

                        </span>

                      </td>

                      <td className="px-5 py-4">
                        <RiskBadge risk={item.status} />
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

      )}

      <p className="text-xs text-slate-500">
        Anomalies are statistical deviations detected by
        Isolation Forest. They are not independently
        confirmed supply chain disruptions. The detection
        rate is not model accuracy.
      </p>

    </div>

  )
}

export default AnomalyDetection
