
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL
    || 'http://127.0.0.1:8000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getHealth = () =>
  api.get('/health')

export const getDashboard = () =>
  api.get('/dashboard')

export const getInventory = (params = {}) =>
  api.get('/inventory', { params })

export const getStores = () =>
  api.get('/stores')

export const getProducts = (params = {}) =>
  api.get('/products', { params })

export const getDemandForecast = (params = {}) =>
  api.get('/demand', { params })

export const getStockoutRisk = (params = {}) =>
  api.get('/stockout', { params })

export const getAnomalies = (params = {}) =>
  api.get('/anomalies', { params })

export const getDisruptions = (params = {}) =>
  api.get('/disruptions', { params })

export const getRecommendations = (params = {}) =>
  api.get('/recommendations', { params })

export const predictDisruption = (data) =>
  api.post('/predict/disruption', data)

export default api
