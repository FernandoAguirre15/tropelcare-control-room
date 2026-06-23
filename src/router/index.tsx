import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'
import TropelsPage from '../pages/TropelsPage'
import TropelDetailPage from '../pages/TropelDetailPage'
import SignalsFeedPage from '../pages/SignalsFeedPage'
import SignalDetailPage from '../pages/SignalDetailPage'
import SectorStoryPage from '../pages/SectorStoryPage'
import Layout from '../components/Layout'

function PrivateRoutes() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bunker-950 flex items-center justify-center">
        <span className="text-neon-green font-mono animate-pulse">
          Initializing console...
        </span>
      </div>
    )
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<PrivateRoutes />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tropels" element={<TropelsPage />} />
            <Route path="/tropels/:id" element={<TropelDetailPage />} />
            <Route path="/signals" element={<SignalsFeedPage />} />
            <Route path="/signals/:id" element={<SignalDetailPage />} />
            <Route path="/sectors/:id/story" element={<SectorStoryPage />} />
          </Route>
        </Route>

        {/* Redirige la raíz al dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
