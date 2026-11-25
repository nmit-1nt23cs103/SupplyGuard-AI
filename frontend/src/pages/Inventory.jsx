
import { useEffect, useState } from 'react'

import {
  Database,
  Store,
  Package,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import {
  getInventory,
  getStores,
  getProducts
} from '../services/api'

import StatCard from '../components/StatCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const PAGE_SIZE = 20

function Inventory() {

  const [records, setRecords] = useState([])
  const [stores, setStores] = useState([])
  const [products, setProducts] = useState([])

  const [store, setStore] = useState('')
  const [product, setProduct] = useState('')

  const [filters, setFilters] = useState({
    store_id: '',
    product_id: ''
  })

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)

  useEffect(() => {

    let active = true

    async function loadOptions() {
      try {
        const [storeResponse, productResponse] =
          await Promise.all([
            getStores(),
            getProducts()
          ])

        if (!active) return

        setStores(storeResponse.data.stores)
        setProducts(productResponse.data.products)

      } catch {
        if (active) {
          setError('Unable to load filter options.')
        }
      }
    }

    loadOptions()

    return () => { active = false }

  }, [retry])

  useEffect(() => {

    let active = true

    async function loadInventory() {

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

        const response = await getInventory(params)

        if (!active) return

        setRecords(response.data.data)
        setTotal(response.data.total_records)

      } catch {

        if (active) {
          setError('Unable to load inventory records.')
        }

      } finally {

        if (active) setLoading(false)

      }

    }

    loadInventory()

    return () => { active = false }

  }, [page, filters, retry])

  function applyFilters() {

    setPage(1)

    setFilters({
      store_id: store,
      product_id: product
    })

  }

  function resetFilters() {

    setStore('')
    setProduct('')
    setPage(1)

    setFilters({
      store_id: '',
      product_id: ''
    })

  }

  const totalPages = Math.max(
    1,
    Math.ceil(total / PAGE_SIZE)
  )

  return (

    <div className="space-y-6">

      <div>

        <h2 className="text-2xl font-bold text-slate-900">
          Inventory Management
        </h2>

        <p className="text-sm text-slate-500 mt-1">
          Monitor historical inventory and product sales across stores.
        </p>

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1
        md:grid-cols-3 gap-5">

        <StatCard
          title="Matching Records"
          value={total.toLocaleString('en-IN')}
          icon={Database}
          color="blue"
          subtitle="Records matching applied filters"
        />

        <StatCard
          title="Total Stores"
          value={stores.length}
          icon={Store}
          color="green"
          subtitle="Available retail stores"
        />

        <StatCard
          title="Total Products"
          value={products.length}
          icon={Package}
          color="purple"
          subtitle="Available product IDs"
        />

      </div>

      {/* Filters */}

      <div className="bg-white rounded-xl
        border border-slate-200 p-5">

        <div className="flex items-center gap-2 mb-5">

          <Filter size={20} className="text-blue-600" />

          <h3 className="font-semibold text-slate-800">
            Inventory Filters
          </h3>

        </div>

        <div className="grid grid-cols-1
          md:grid-cols-2 gap-5">

          <div>

            <label className="block text-sm font-medium mb-2">
              Select Store
            </label>

            <select
              value={store}
              onChange={e => setStore(e.target.value)}
              className="w-full border border-slate-300
              rounded-lg p-3 bg-white"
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
              rounded-lg p-3 bg-white"
            >

              <option value="">All Products</option>

              {products.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}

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
            hover:bg-slate-100 px-5 py-2
            rounded-lg flex items-center gap-2"
          >
            <RotateCcw size={16} />
            Reset Filters
          </button>

        </div>

      </div>

      {/* Inventory table */}

      <div className="bg-white rounded-xl
        border border-slate-200 overflow-hidden">

        <div className="p-5 border-b border-slate-200">

          <h3 className="text-lg font-semibold">
            Inventory Records
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            {total.toLocaleString('en-IN')} matching records
          </p>

        </div>

        {loading ? (

          <LoadingSpinner message="Loading inventory..." />

        ) : error ? (

          <div className="p-5">

            <ErrorMessage
              message={error}
              onRetry={() => setRetry(n => n + 1)}
            />

          </div>

        ) : records.length === 0 ? (

          <p className="p-10 text-center text-slate-500">
            No matching inventory records found.
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left
              whitespace-nowrap">

              <thead className="bg-slate-50
                text-slate-600 border-b border-slate-200">

                <tr>

                  {[
                    'Date',
                    'Store ID',
                    'Product ID',
                    'Category',
                    'Region',
                    'Inventory',
                    'Units Sold',
                    'Units Ordered',
                    'Price',
                    'Discount'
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

                {records.map(item => (

                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >

                    <td className="px-5 py-4">
                      {String(item.date).slice(0, 10)}
                    </td>

                    <td className="px-5 py-4
                      font-medium text-blue-600">
                      {item.store_id}
                    </td>

                    <td className="px-5 py-4 font-medium">
                      {item.product_id}
                    </td>

                    <td className="px-5 py-4">
                      {item.category}
                    </td>

                    <td className="px-5 py-4">
                      {item.region}
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      {item.inventory_level}
                    </td>

                    <td className="px-5 py-4 text-green-700">
                      {item.units_sold}
                    </td>

                    <td className="px-5 py-4">
                      {item.units_ordered}
                    </td>

                    <td className="px-5 py-4">
                      {Number(item.price).toFixed(2)}
                    </td>

                    <td className="px-5 py-4">
                      {item.discount}%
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

            Showing {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            {' – '}
            {Math.min(page * PAGE_SIZE, total)}
            {' of '}
            {total.toLocaleString('en-IN')} records

          </p>

          <div className="flex items-center gap-3">

            <button
              disabled={page === 1 || loading}
              onClick={() => setPage(p => p - 1)}
              className="border border-slate-300
              rounded-lg p-2 hover:bg-slate-100
              disabled:opacity-40"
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
              rounded-lg p-2 hover:bg-slate-100
              disabled:opacity-40"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

    </div>

  )
}

export default Inventory
