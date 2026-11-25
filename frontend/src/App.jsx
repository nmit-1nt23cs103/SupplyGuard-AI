
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import MainLayout from './layouts/MainLayout'

import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import DemandForecast from './pages/DemandForecast'
import StockoutRisk from './pages/StockoutRisk'
import AnomalyDetection from './pages/AnomalyDetection'
import DeliveryRisk from './pages/DeliveryRisk'
import ReorderRecommendations from './pages/ReorderRecommendations'
import LivePrediction from './pages/LivePrediction'

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<MainLayout />}>

          <Route index element={<Dashboard />} />

          <Route
            path="inventory"
            element={<Inventory />}
          />

          <Route
            path="demand"
            element={<DemandForecast />}
          />

          <Route
            path="stockout"
            element={<StockoutRisk />}
          />

          <Route
            path="anomalies"
            element={<AnomalyDetection />}
          />

          <Route
            path="disruptions"
            element={<DeliveryRisk />}
          />

          <Route
            path="recommendations"
            element={<ReorderRecommendations />}
          />

          <Route
            path="prediction"
            element={<LivePrediction />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  )
}

export default App
