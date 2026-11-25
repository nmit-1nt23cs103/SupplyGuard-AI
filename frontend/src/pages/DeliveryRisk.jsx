
import { useEffect, useState } from 'react'

import {
  Truck,
  AlertTriangle,
  CheckCircle,
  Activity,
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
  Tooltip,
  Legend
} from 'recharts'

import { getDisruptions } from '../services/api'

import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import RiskBadge from '../components/RiskBadge'

const PAGE_SIZE = 20

const CLASSIFICATION_THRESHOLD = 0.40
const HIGH_RISK_THRESHOLD = 0.80

const defaultFilters = {
  shipping_mode: '',
  order_region: '',
  predicted_risk: '',
  min_probability: 0
}

const modelMetrics = [
  { name: 'Accuracy', value: 67.36 },
  { name: 'ROC-AUC', value: 73.21 },
  { name: 'Late Delivery Precision', value: 72.15 },
  { name: 'Late Delivery Recall', value: 65.72 },
  { name: 'Late Delivery F1 Score', value: 68.78 }
]

const formatNumber = value =>
  Number(value ?? 0).toLocaleString('en-IN')

function DeliveryRisk() {

  const [draft, setDraft] = useState(defaultFilters)
  const [filters, setFilters] = useState(defaultFilters)

  const [data, setData] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {

    let active = true

    async function loadDeliveries() {

      setLoading(true)
      setError(null)

      try {

        const params = {
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
          min_probability: filters.min_probability
        }

        if (filters.shipping_mode) {
          params.shipping_mode = filters.shipping_mode
        }

        if (filters.order_region.trim()) {
          params.order_region = filters.order_region.trim()
        }

        if (filters.predicted_risk !== '') {
          params.predicted_risk =
            Number(filters.predicted_risk)
        }

        const response = await getDisruptions(params)

        if (active) setData(response.data)

      } catch {

        if (active) {
          setError('Unable to load delivery risk records.')
        }

      } finally {

        if (active) setLoading(false)

      }

    }

    loadDeliveries()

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

  const lateRate = total > 0
    ? (summary.predicted_late / total * 100).toFixed(2)
    : '0.00'

  const chartData = summary ? [

    {
      name: 'Predicted Late',
      value: Number(summary.predicted_late),
      color: '#ef4444'
    },

    {
      name: 'Predicted Not Late',
      value: Number(summary.predicted_not_late),
      color: '#22c55e'
    }

  ] : []

  return (

    <div className="space-y-6 min-w-0">

      {/* Page heading */}

      <div>

        <h2 className="text-2xl font-bold text-slate-900">
          Delivery Risk Analysis
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Identify potential late deliveries using
          machine learning.
        </p>

      </div>

      {/* Model information */}

      <div className="bg-blue-50 border border-blue-200
        rounded-xl p-4 flex items-start gap-3">

        <BrainCircuit
          size={28}
          className="text-blue-600 shrink-0"
        />

        <div>

          <p className="font-semibold text-blue-800">
            XGBoost Classification Model v2.0
          </p>

          <p className="text-sm text-blue-700 mt-1">
            Optimized XGBoost model with a validation-selected
            classification threshold of 0.40, designed to detect
            more potential late deliveries.
          </p>

          <div className="flex flex-wrap gap-2 mt-3">

            <span className="bg-blue-100 text-blue-800
              text-xs font-medium px-3 py-1 rounded-full">
              Threshold: 0.40
            </span>

            <span className="bg-blue-100 text-blue-800
              text-xs font-medium px-3 py-1 rounded-full">
              Model Version: 2.0
            </span>

            <span className="bg-green-100 text-green-800
              text-xs font-medium px-3 py-1 rounded-full">
              Recall: 65.72%
            </span>

          </div>

        </div>

      </div>

      {/* Filters */}

      <div className="bg-white border
        border-slate-200 rounded-xl p-5">

        <h3 className="font-semibold mb-5
          flex items-center gap-2">

          <Filter size={20} className="text-blue-600" />

          Delivery Risk Filters

        </h3>

        <div className="grid grid-cols-1
          md:grid-cols-2 xl:grid-cols-4 gap-5">

          <div>

            <label className="block text-sm font-medium mb-2">
              Shipping Mode
            </label>

            <select
              value={draft.shipping_mode}
              onChange={e =>
                updateFilter('shipping_mode', e.target.value)
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Shipping Modes</option>
              <option value="Standard Class">Standard Class</option>
              <option value="First Class">First Class</option>
              <option value="Second Class">Second Class</option>
              <option value="Same Day">Same Day</option>

            </select>

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Order Region
            </label>

            <input
              type="text"
              value={draft.order_region}
              placeholder="e.g. Western Europe"
              onChange={e =>
                updateFilter('order_region', e.target.value)
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            />

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Prediction Status
            </label>

            <select
              value={draft.predicted_risk}
              onChange={e =>
                updateFilter('predicted_risk', e.target.value)
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value="">All Predictions</option>
              <option value="1">Late Delivery</option>
              <option value="0">Not Late</option>

            </select>

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Minimum Risk Probability
            </label>

            <select
              value={draft.min_probability}
              onChange={e =>
                updateFilter(
                  'min_probability',
                  Number(e.target.value)
                )
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value={0}>Any Probability</option>
              <option value={0.4}>40% or above</option>
              <option value={0.5}>50% or above</option>
              <option value={0.6}>60% or above</option>
              <option value={0.7}>70% or above</option>
              <option value={0.8}>80% or above</option>
              <option value={0.9}>90% or above</option>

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

        <LoadingSpinner message="Loading delivery predictions..." />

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
              title="Matching Delivery Records"
              value={formatNumber(total)}
              icon={Truck}
              color="blue"
              subtitle="Matching applied filters"
            />

            <StatCard
              title="Predicted Late"
              value={formatNumber(summary.predicted_late)}
              icon={AlertTriangle}
              color="red"
              subtitle="Potential late delivery records"
            />

            <StatCard
              title="Predicted Not Late"
              value={formatNumber(summary.predicted_not_late)}
              icon={CheckCircle}
              color="green"
              subtitle="Expected not to be late"
            />

            <StatCard
              title="Predicted Late Rate"
              value={`${lateRate}%`}
              icon={Activity}
              color="orange"
              subtitle="Among matching records"
            />

          </div>

          {/* Charts and model metrics */}

          <div className="grid grid-cols-1
            xl:grid-cols-2 gap-6">

            <div className="bg-white border
              border-slate-200 rounded-xl p-5 min-w-0">

              <h3 className="text-lg font-semibold mb-5">
                Delivery Risk Distribution
              </h3>

              {total === 0 ? (

                <p className="text-center text-slate-500 py-10">
                  No matching delivery records.
                </p>

              ) : (

                <ResponsiveContainer width="100%" height={300}>

                  <PieChart>

                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={2}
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

            <div className="bg-white border
              border-slate-200 rounded-xl p-5">

              <h3 className="text-lg font-semibold mb-2">
                XGBoost Model Performance
              </h3>

              <p className="text-xs text-slate-500 mb-5">
                Optimized model evaluation on 12,946 test records.
                Classification threshold: 0.40
              </p>

              <div className="space-y-5">

                {modelMetrics.map(metric => (

                  <div key={metric.name}>

                    <div className="flex justify-between
                      text-sm mb-2">

                      <span className="text-slate-600">
                        {metric.name}
                      </span>

                      <span className="font-semibold">
                        {metric.value.toFixed(2)}%
                      </span>

                    </div>

                    <div className="w-full bg-slate-100
                      rounded-full h-2.5">

                      <div
                        className="bg-blue-600 h-2.5 rounded-full"
                        style={{
                          width: `${metric.value}%`
                        }}
                      />

                    </div>

                  </div>

                ))}

              </div>

            </div>

          </div>

          {/* Threshold information */}

          <div className="bg-white border
            border-slate-200 rounded-xl p-5">

            <h3 className="text-lg font-semibold mb-4">
              Delivery Risk Classification
            </h3>

            <div className="grid grid-cols-1
              md:grid-cols-3 gap-4">

              <div className="bg-green-50 border
                border-green-200 rounded-lg p-4">

                <p className="font-semibold text-green-700">
                  Low Risk
                </p>

                <p className="text-2xl font-bold text-green-700 mt-2">
                  Below 40%
                </p>

                <p className="text-xs text-green-600 mt-2">
                  Predicted not late
                </p>

              </div>

              <div className="bg-yellow-50 border
                border-yellow-200 rounded-lg p-4">

                <p className="font-semibold text-yellow-700">
                  Medium Risk
                </p>

                <p className="text-2xl font-bold text-yellow-700 mt-2">
                  40% – &lt;80%
                </p>

                <p className="text-xs text-yellow-600 mt-2">
                  Potential late delivery
                </p>

              </div>

              <div className="bg-red-50 border
                border-red-200 rounded-lg p-4">

                <p className="font-semibold text-red-700">
                  High Risk
                </p>

                <p className="text-2xl font-bold text-red-700 mt-2">
                  80% and above
                </p>

                <p className="text-xs text-red-600 mt-2">
                  Priority monitoring recommended
                </p>

              </div>

            </div>

          </div>

          {/* Delivery records */}

          <div className="bg-white border
            border-slate-200 rounded-xl overflow-hidden">

            <div className="p-5 border-b border-slate-200">

              <h3 className="text-lg font-semibold">
                Delivery Prediction Records
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                {formatNumber(total)} matching records,
                sorted by late delivery risk score.
              </p>

            </div>

            {data.data.length === 0 ? (

              <p className="p-10 text-center text-slate-500">
                No matching delivery predictions found.
              </p>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full text-sm
                  text-left whitespace-nowrap">

                  <thead className="bg-slate-50">

                    <tr>

                      {[
                        'Order ID',
                        'Order Date',
                        'Shipping Mode',
                        'Region',
                        'Scheduled Days',
                        'Risk Probability',
                        'Risk Level',
                        'Prediction',
                        'Actual Status'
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

                    {data.data.map(item => {

                      const probability =
                        Number(item.risk_probability)

                      const riskLevel =
                        probability >= HIGH_RISK_THRESHOLD
                          ? 'High'
                          : probability >= CLASSIFICATION_THRESHOLD
                            ? 'Medium'
                            : 'Low'

                      return (

                        <tr
                          key={item.id}
                          className="hover:bg-slate-50"
                        >

                          <td className="px-5 py-4
                            font-medium text-blue-600">
                            {item.order_id}
                          </td>

                          <td className="px-5 py-4">
                            {String(item.order_date).slice(0, 10)}
                          </td>

                          <td className="px-5 py-4">
                            {item.shipping_mode}
                          </td>

                          <td className="px-5 py-4">
                            {item.order_region}
                          </td>

                          <td className="px-5 py-4">
                            {item.scheduled_shipping_days}
                          </td>

                          <td className="px-5 py-4">

                            <div className="flex items-center gap-2">

                              <div className="w-20 bg-slate-100
                                rounded-full h-2">

                                <div
                                  className={`h-2 rounded-full
                                    ${riskLevel === 'High'
                                      ? 'bg-red-500'
                                      : riskLevel === 'Medium'
                                      ? 'bg-yellow-500'
                                      : 'bg-green-500'
                                    }`}
                                  style={{
                                    width: `${probability * 100}%`
                                  }}
                                />

                              </div>

                              <span className="font-semibold">
                                {(probability * 100).toFixed(2)}%
                              </span>

                            </div>

                          </td>

                          <td className="px-5 py-4">

                            <RiskBadge risk={riskLevel} />

                          </td>

                          <td className="px-5 py-4">

                            <RiskBadge
                              risk={item.prediction_status}
                            />

                          </td>

                          <td className="px-5 py-4">

                            <RiskBadge
                              risk={
                                Number(item.late_delivery_risk) === 1
                                  ? 'Late Delivery'
                                  : 'Not Late'
                              }
                            />

                          </td>

                        </tr>

                      )

                    })}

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
                  aria-label="Previous page"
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
                  aria-label="Next page"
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

          {/* Model disclaimer */}

          <div className="bg-slate-50 border
            border-slate-200 rounded-xl p-4">

            <p className="text-sm font-semibold text-slate-700">
              Model Information
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Predictions are based on a separate historical supply
              chain dataset. Records represent order items, not
              necessarily unique orders. The optimized model uses
              a classification threshold of 0.40 to improve late
              delivery detection. The 80% high-risk boundary is an
              application design choice. Risk probabilities are
              model estimates, not guaranteed delivery outcomes.
              Performance metrics represent the full historical
              test partition, not the currently filtered records.
              Independent external validation has not been performed.
            </p>

          </div>

        </>

      )}

    </div>

  )

}

export default DeliveryRisk
