import { Routes, Route } from 'react-router-dom'
import { ProtectedRoute } from './components/features/auth/ProtectedRoute'
import { AdminRoute } from './components/features/auth/AdminRoute'
import { AppShell } from './components/layout/AppShell'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import RoundPage from './pages/RoundPage'
import HistoryPage from './pages/HistoryPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import AquariumsManager from './pages/admin/AquariumsManager'
import ZonesManager from './pages/admin/ZonesManager'
import OperatorsManager from './pages/admin/OperatorsManager'
import CountersManager from './pages/admin/CountersManager'
import StatsPage from './pages/admin/StatsPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
        <Route index element={<HomePage />} />
        <Route path="round" element={<RoundPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="admin/aquariums" element={<AdminRoute><AquariumsManager /></AdminRoute>} />
        <Route path="admin/zones" element={<AdminRoute><ZonesManager /></AdminRoute>} />
        <Route path="admin/operators" element={<AdminRoute><OperatorsManager /></AdminRoute>} />
        <Route path="admin/counters" element={<AdminRoute><CountersManager /></AdminRoute>} />
        <Route path="admin/stats" element={<AdminRoute><StatsPage /></AdminRoute>} />
      </Route>
    </Routes>
  )
}
