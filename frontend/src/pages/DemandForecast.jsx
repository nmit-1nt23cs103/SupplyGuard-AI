
import { useEffect, useState } from 'react'

import {
  TrendingUp,
  CalendarDays,
  Activity,
  BrainCircuit,
  Search
} from 'lucide-react'

import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts'

import {
  getDemandForecast,
  getStores,
  getProducts
} from '../services/api'

import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

function DemandForecast() {

  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])

  const [store, setStore] = useState('S001')
  const [product, setProduct] = useState('P0001')
  const [historyDays, setHistoryDays] = useState(30)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [optionsError, setOptionsError] = useState(null)

  async function fetchForecast(storeId, productId, days) {

    setLoading(true)
    setError(null)

    try {

      const response = await getDemandForecast({
        store_id: storeId,
        product_id: productId,
        history_days: days
      })

      setData(response.data)

    } catch {

      setError('Unable to load demand forecast.')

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

      setOptionsError(
        'Unable to load store and product options. Refresh the page.'
      )

    })

    fetchForecast('S001', 'P0001', 30)

  }, [])

  const chartData = data ? [

    ...data.historical_data.map(item => ({
      date: String(item.date).slice(0, 10),
      actual: Number(item.units_sold),
      predicted: null,
      interval: null
    })),

    ...data.predictions.map(item => ({
      date: String(item.date).slice(0, 10),
      actual: null,
      predicted: Number(item.predicted_demand),
      interval: [
        Number(item.lower_bound),
        Number(item.upper_bound)
      ]
    }))

  ] : []

  return (

    <div className="space-y-6 min-w-0">

      <div>

        <h2 className="text-2xl font-bold text-slate-900">
          Demand Forecasting
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Predict product demand using intelligent model selection.
        </p>

      </div>

      <div className="flex items-start gap-3
        bg-blue-50 border border-blue-200
        rounded-xl p-4">

        <BrainCircuit
          size={28}
          className="text-blue-600 shrink-0"
        />

        <div>

          <p className="font-semibold text-blue-800">
            Intelligent Demand Forecasting
          </p>

          <p className="text-sm text-blue-700 mt-1">
            Demand forecasting is available for all 100
            store-product combinations. Prophet or Historical
            Mean is selected based on validation performance.
          </p>

        </div>

      </div>

      <div className="bg-white border
        border-slate-200 rounded-xl p-5">

        <h3 className="font-semibold mb-5">
          Forecast Configuration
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

              {products.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

            </select>

          </div>

          <div>

            <label className="block text-sm font-medium mb-2">
              Historical Period
            </label>

            <select
              value={historyDays}
              onChange={e =>
                setHistoryDays(Number(e.target.value))
              }
              className="w-full border border-slate-300
              rounded-lg p-3"
            >

              <option value={30}>Last 30 Days</option>
              <option value={60}>Last 60 Days</option>
              <option value={90}>Last 90 Days</option>
              <option value={180}>Last 180 Days</option>
              <option value={365}>Last 365 Days</option>

            </select>

          </div>

        </div>

        <button
          disabled={loading}
          onClick={() =>
            fetchForecast(store, product, historyDays)
          }
          className="mt-5 bg-blue-600 hover:bg-blue-700
          text-white px-5 py-3 rounded-lg flex
          items-center gap-2 disabled:opacity-50"
        >

          <Search size={18} />

          View Forecast

        </button>

      </div>

      {loading ? (

        <LoadingSpinner message="Loading demand forecast..." />

      ) : error ? (

        <ErrorMessage
          message={error}
          onRetry={() =>
            fetchForecast(store, product, historyDays)
          }
        />

      ) : data && (

        <>

          <p className="text-sm font-medium text-slate-600">
            Results for {data.store_id} — {data.product_id}
          </p>

          <div className="grid grid-cols-1
            sm:grid-cols-2 xl:grid-cols-4 gap-5">

            <StatCard
              title="Selected Model"
              value={data.model || 'N/A'}
              icon={BrainCircuit}
              color="orange"
              subtitle="Based on validation MAE"
            />

            <StatCard
              title="Forecast Period"
              value={`${data.forecast_days} Days`}
              icon={CalendarDays}
              color="blue"
            />

            <StatCard
              title="Total Predicted Demand"
              value={
                data.forecast_available
                  ? Number(data.total_predicted_demand)
                      .toLocaleString('en-IN')
                  : 'N/A'
              }
              icon={TrendingUp}
              color="green"
              subtitle="Estimated units"
            />

            <StatCard
              title="Average Daily Demand"
              value={
                data.forecast_available
                  ? Number(data.average_predicted_demand)
                      .toFixed(2)
                  : 'N/A'
              }
              icon={Activity}
              color="purple"
              subtitle="Estimated units per day"
            />

          </div>

          {!data.forecast_available && (

            <div className="bg-yellow-50 border
              border-yellow-200 rounded-xl p-5
              text-yellow-800">

              <p className="font-semibold">
                Forecast Not Available
              </p>

              <p className="text-sm mt-2">
                No stored forecasts were found for this
                store-product combination.
              </p>

            </div>

          )}

          <div className="bg-white border
            border-slate-200 rounded-xl p-5 min-w-0">

            <h3 className="text-lg font-semibold">
              Historical Sales vs Predicted Demand
            </h3>

            <p className="text-sm text-slate-500 mt-1 mb-5">
              Forecasting method: {data.model || 'N/A'}
            </p>

            <ResponsiveContainer width="100%" height={400}>

              <ComposedChart data={chartData}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  minTickGap={30}
                  tick={{ fontSize: 11 }}
                  tickFormatter={value => value.slice(5)}
                />

                <YAxis />

                <Tooltip />

                <Legend />

                <Area
                  type="monotone"
                  dataKey="interval"
                  name="Estimated Prediction Range"
                  fill="#93c5fd"
                  stroke="none"
                  fillOpacity={0.3}
                />

                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Historical Sales"
                  stroke="#64748b"
                  strokeWidth={2}
                  dot={false}
                />

                <Line
                  type="monotone"
                  dataKey="predicted"
                  name="Predicted Demand"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={false}
                />

              </ComposedChart>

            </ResponsiveContainer>

          </div>

          {data.forecast_available && (

            <div className="bg-white border
              border-slate-200 rounded-xl overflow-hidden">

              <div className="p-5 border-b border-slate-200">

                <h3 className="text-lg font-semibold">
                  Daily Demand Predictions
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  {data.forecast_days} days of stored forecasts
                  using {data.model}
                </p>

              </div>

              <div className="overflow-x-auto max-h-125">

                <table className="w-full text-sm
                  text-left whitespace-nowrap">

                  <thead className="bg-slate-50 sticky top-0">

                    <tr>

                      {[
                        'Date',
                        'Predicted Demand',
                        'Lower Bound',
                        'Upper Bound',
                        'Model'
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

                    {data.predictions.map(item => (

                      <tr
                        key={item.date}
                        className="hover:bg-slate-50"
                      >

                        <td className="px-5 py-4">
                          {String(item.date).slice(0, 10)}
                        </td>

                        <td className="px-5 py-4
                          font-semibold text-blue-600">
                          {Number(item.predicted_demand).toFixed(2)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {Number(item.lower_bound).toFixed(2)}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {Number(item.upper_bound).toFixed(2)}
                        </td>

                        <td className="px-5 py-4">

                          <span className={`px-3 py-1 rounded-full
                            text-xs font-medium
                            ${item.model === 'Prophet'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-purple-100 text-purple-700'
                            }`}>

                            {item.model || data.model}

                          </span>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </div>

          )}

          <div className="bg-slate-50 border
            border-slate-200 rounded-xl p-4">

            <p className="text-sm font-semibold text-slate-700">
              Forecast Information
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Forecasts are based on historical sales data.
              Sales are used as a proxy for demand.
              Models are selected using validation MAE.
              Estimated prediction ranges are not guaranteed
              demand limits. These forecasts represent a
              historical demonstration, not current market demand.
            </p>

          </div>

        </>

      )}

    </div>

  )
}

export default DemandForecast
