import { useState } from 'react'
import {
  BrainCircuit,
  Truck,
  AlertTriangle,
  CheckCircle,
  RotateCcw,
  FlaskConical,
  LoaderCircle,
  ClipboardList
} from 'lucide-react'
import { predictDisruption } from '../services/api'
import RiskBadge from '../components/RiskBadge'
import ErrorMessage from '../components/ErrorMessage'
const initialForm = {
  order_date: '',
  scheduled_shipping_days: '',
  order_quantity: '',
  product_price: '',
  discount_rate: '',
  shipping_mode: '',
  market: '',
  order_region: '',
  order_country: '',
  category: '',
  customer_segment: ''
}
const sampleData = {
  order_date: '2018-01-15',
  scheduled_shipping_days: 2,
  order_quantity: 3,
  product_price: 150,
  discount_rate: 0.10,
  shipping_mode: 'Second Class',
  market: 'Europe',
  order_region: 'Western Europe',
  order_country: 'France',
  category: 'Sporting Goods',
  customer_segment: 'Consumer'
}
const inputClass = `w-full border border-slate-300
  rounded-lg p-3 outline-none
  focus:ring-2 focus:ring-blue-500`
function LivePrediction() {
  const [form, setForm] = useState({ ...initialForm })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  function updateField(key, value) {
    setForm(previous => ({
      ...previous,
      [key]: value
    }))
    setResult(null)
    setError(null)
  }
  function loadSample() {
    setForm({ ...sampleData })
    setResult(null)
    setError(null)
  }
  function resetForm() {
    setForm({ ...initialForm })
    setResult(null)
    setError(null)
  }
  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const payload = {
        ...form,
        scheduled_shipping_days:
          Number(form.scheduled_shipping_days),
        order_quantity:
          Number(form.order_quantity),
        product_price:
          Number(form.product_price),
        discount_rate:
          Number(form.discount_rate),
        order_region: form.order_region.trim(),
        order_country: form.order_country.trim(),
        category: form.category.trim()
      }
      const response = await predictDisruption(payload)
      setResult(response.data.prediction)
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(
          detail.map(item => item.msg).join('. ')
        )
      } else {
        setError(
          typeof detail === 'string'
            ? detail
            : 'Prediction failed. Check the backend connection.'
        )
      }
    } finally {
      setLoading(false)
    }
  }
  const riskColor = result?.risk_level === 'High'
    ? '#ef4444'
    : result?.risk_level === 'Medium'
    ? '#eab308'
    : '#22c55e'
  const recommendation = result?.risk_level === 'High'
    ? 'Review shipping arrangements immediately. Consider faster shipping and contact the logistics provider.'
    : result?.risk_level === 'Medium'
    ? 'Monitor shipment progress and review the delivery schedule. Prepare a contingency plan.'
    : 'Continue with the planned shipping schedule and routine monitoring.'
  function renderInput(
    label,
    key,
    type = 'text',
    attributes = {}
  ) {
    return (
      <div>
        <label
          htmlFor={key}
          className="block text-sm font-medium mb-2"
        >
          {label}
        </label>
        <input
          id={key}
          type={type}
          value={form[key]}
          onChange={e =>
            updateField(key, e.target.value)
          }
          className={inputClass}
          required
          {...attributes}
        />
      </div>
    )
  }
  function renderSelect(label, key, options) {
    return (
      <div>
        <label
          htmlFor={key}
          className="block text-sm font-medium mb-2"
        >
          {label}
        </label>
        <select
          id={key}
          value={form[key]}
          onChange={e =>
            updateField(key, e.target.value)
          }
          className={inputClass}
          required
        >
          <option value="">Select {label}</option>
          {options.map(option => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    )
  }
  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Live ML Prediction
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Enter order details to generate real-time
          delivery risk predictions.
        </p>
      </div>
      {/* Model information */}
      <div className="bg-blue-50 border border-blue-200
        rounded-xl p-4 flex items-center gap-3">
        <BrainCircuit
          size={30}
          className="text-blue-600 shrink-0"
        />
        <div>
          <p className="font-semibold text-blue-800">
            XGBoost Prediction Engine v2.0
          </p>
          <p className="text-sm text-blue-700 mt-1">
            Generate predictions using the optimized model with a
            validation-selected classification threshold of 0.40.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1
        xl:grid-cols-3 gap-6 items-start">
        {/* Prediction form */}
        <div className="xl:col-span-2 bg-white
          border border-slate-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold
            flex items-center gap-2 mb-6">
            <ClipboardList
              size={22}
              className="text-blue-600"
            />
            Order Information
          </h3>
          <form onSubmit={handleSubmit}>
            <fieldset
              disabled={loading}
              className="min-w-0"
            >
              <div className="grid grid-cols-1
                md:grid-cols-2 gap-5">
                {renderInput(
                  'Order Date',
                  'order_date',
                  'date'
                )}
                {renderInput(
                  'Scheduled Shipping Days',
                  'scheduled_shipping_days',
                  'number',
                  {
                    min: 0,
                    step: 1,
                    placeholder: 'e.g. 2'
                  }
                )}
                {renderInput(
                  'Order Quantity',
                  'order_quantity',
                  'number',
                  {
                    min: 1,
                    step: 1,
                    placeholder: 'e.g. 3'
                  }
                )}
                {renderInput(
                  'Product Price',
                  'product_price',
                  'number',
                  {
                    min: 0.01,
                    step: 0.01,
                    placeholder: 'e.g. 150'
                  }
                )}
                {renderInput(
                  'Discount Rate (0 to 1)',
                  'discount_rate',
                  'number',
                  {
                    min: 0,
                    max: 1,
                    step: 0.01,
                    placeholder: '0.10 = 10%'
                  }
                )}
                {renderSelect(
                  'Shipping Mode',
                  'shipping_mode',
                  [
                    'Standard Class',
                    'First Class',
                    'Second Class',
                    'Same Day'
                  ]
                )}
                {renderSelect(
                  'Market',
                  'market',
                  [
                    'Africa',
                    'Europe',
                    'LATAM',
                    'Pacific Asia',
                    'USCA'
                  ]
                )}
                {renderInput(
                  'Order Region',
                  'order_region',
                  'text',
                  {
                    placeholder: 'e.g. Western Europe'
                  }
                )}
                {renderInput(
                  'Order Country',
                  'order_country',
                  'text',
                  {
                    placeholder: 'e.g. France'
                  }
                )}
                {renderInput(
                  'Product Category',
                  'category',
                  'text',
                  {
                    placeholder: 'e.g. Sporting Goods'
                  }
                )}
                {renderSelect(
                  'Customer Segment',
                  'customer_segment',
                  [
                    'Consumer',
                    'Corporate',
                    'Home Office'
                  ]
                )}
              </div>
              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-blue-600
                hover:bg-blue-700 text-white rounded-lg
                py-3 font-semibold flex items-center
                justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="animate-spin"
                    />
                    Generating Prediction...
                  </>
                ) : (
                  <>
                    <BrainCircuit size={20} />
                    Predict Delivery Risk
                  </>
                )}
              </button>
              <div className="flex gap-3 mt-4 flex-wrap">
                <button
                  type="button"
                  onClick={loadSample}
                  className="flex-1 border border-blue-300
                  text-blue-600 rounded-lg px-4 py-2
                  hover:bg-blue-50 flex items-center
                  justify-center gap-2"
                >
                  <FlaskConical size={17} />
                  Load Sample Data
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 border border-slate-300
                  rounded-lg px-4 py-2 hover:bg-slate-100
                  flex items-center justify-center gap-2"
                >
                  <RotateCcw size={17} />
                  Reset
                </button>
              </div>
            </fieldset>
          </form>
          {error && (
            <div className="mt-5">
              <ErrorMessage message={error} />
            </div>
          )}
        </div>
        {/* Prediction result */}
        <div className="bg-white border
          border-slate-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-5">
            Prediction Result
          </h3>
          {loading ? (
            <div className="flex flex-col items-center
              justify-center py-16 gap-4">
              <LoaderCircle
                size={42}
                className="animate-spin text-blue-600"
              />
              <p className="text-sm text-slate-500">
                Analyzing order details...
              </p>
            </div>
          ) : result ? (
            <div className="space-y-5">
              {/* Risk gauge */}
              <div className="flex justify-center">
                <svg
                  viewBox="0 0 220 140"
                  className="w-full max-w-65"
                  role="img"
                  aria-label={
                    `Late delivery risk ${result.risk_percentage}%`
                  }
                >
                  <path
                    d="M20 110 A90 90 0 0 1 200 110"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  <path
                    d="M20 110 A90 90 0 0 1 200 110"
                    fill="none"
                    stroke={riskColor}
                    strokeWidth="16"
                    strokeLinecap="round"
                    pathLength="100"
                    strokeDasharray={
                      `${result.risk_percentage} 100`
                    }
                  />
                  <text
                    x="110"
                    y="85"
                    textAnchor="middle"
                    fontSize="30"
                    fontWeight="bold"
                    fill="#0f172a"
                  >
                    {Number(result.risk_percentage)
                      .toFixed(2)}%
                  </text>
                  <text
                    x="110"
                    y="105"
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748b"
                  >
                    Late Delivery Risk
                  </text>
                  <text
                    x="20"
                    y="135"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    0%
                  </text>
                  <text
                    x="200"
                    y="135"
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748b"
                  >
                    100%
                  </text>
                </svg>
              </div>
              {/* Result details */}
              <div className="space-y-4
                border-t border-slate-200 pt-5">
                <div className="flex justify-between
                  items-center gap-2 flex-wrap">
                  <span className="text-sm text-slate-500">
                    Prediction
                  </span>
                  <RiskBadge
                    risk={result.prediction_status}
                  />
                </div>
                <div className="flex justify-between
                  items-center">
                  <span className="text-sm text-slate-500">
                    Risk Level
                  </span>
                  <RiskBadge risk={result.risk_level} />
                </div>
                <div className="flex justify-between
                  items-center">
                  <span className="text-sm text-slate-500">
                    Model
                  </span>
                  <span className="font-semibold text-sm">
                    {result.model} v{result.model_version}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">
                    Classification Threshold
                  </span>
                  <span className="font-semibold text-sm">
                    {Number(result.classification_threshold).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between
                  items-center">
                  <span className="text-sm text-slate-500">
                    Risk Score
                  </span>
                  <span className="font-semibold text-sm">
                    {Number(result.risk_probability)
                      .toFixed(4)}
                  </span>
                </div>
              </div>
              {/* Recommended action */}
              <div className={`rounded-lg p-4 border
                ${result.risk_level === 'High'
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : result.risk_level === 'Medium'
                  ? 'bg-yellow-50 border-yellow-200 text-yellow-800'
                  : 'bg-green-50 border-green-200 text-green-800'
                }`}>
                <div className="flex items-center
                  gap-2 font-semibold mb-2">
                  {result.risk_level === 'Low'
                    ? <CheckCircle size={20} />
                    : <AlertTriangle size={20} />
                  }
                  Recommended Action
                </div>
                <p className="text-sm leading-relaxed">
                  {recommendation}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center
              justify-center text-center py-16 gap-4">
              <div className="bg-slate-100
                rounded-full p-5">
                <Truck
                  size={42}
                  className="text-slate-400"
                />
              </div>
              <p className="font-semibold text-slate-700">
                No Prediction Yet
              </p>
              <p className="text-sm text-slate-500">
                Enter order information and click
                Predict Delivery Risk to view the result.
              </p>
            </div>
          )}
        </div>
      </div>
      {/* Risk classification guide */}
      <div className="bg-white border
        border-slate-200 rounded-xl p-5">
        <h3 className="font-semibold mb-4">
          Risk Classification Guide
        </h3>
        <div className="grid grid-cols-1
          md:grid-cols-3 gap-4">
          <div className="bg-green-50 border
            border-green-200 rounded-lg p-4">
            <RiskBadge risk="Low" />
            <p className="font-bold text-green-700 mt-3">
              Below 40%
            </p>
            <p className="text-sm text-green-700 mt-1">
              Routine shipment monitoring.
            </p>
          </div>
          <div className="bg-yellow-50 border
            border-yellow-200 rounded-lg p-4">
            <RiskBadge risk="Medium" />
            <p className="font-bold text-yellow-700 mt-3">
              40% to below 80%
            </p>
            <p className="text-sm text-yellow-700 mt-1">
              Monitor and prepare contingency plans.
            </p>
          </div>
          <div className="bg-red-50 border
            border-red-200 rounded-lg p-4">
            <RiskBadge risk="High" />
            <p className="font-bold text-red-700 mt-3">
              80% and above
            </p>
            <p className="text-sm text-red-700 mt-1">
              Immediate logistics review.
            </p>
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Predictions are generated using a model trained
        on historical supply chain data. The 40% classification threshold
        was selected using validation data. The 80% high-risk boundary
        is an illustrative business rule. Model probabilities
        are estimates, not guaranteed outcomes.
        Use category, country and region values consistent
        with the training dataset.
      </p>
    </div>
  )
}
export default LivePrediction
