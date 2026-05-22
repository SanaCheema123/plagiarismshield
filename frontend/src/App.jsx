import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/common/Layout'
import Dashboard from './pages/Dashboard'
import NewScan from './pages/NewScan'
import Documents from './pages/Documents'
import Results from './pages/Results'
import Comparison from './pages/Comparison'
import ParaphraseCheck from './pages/ParaphraseCheck'
import CitationCheck from './pages/CitationCheck'
import AIDetector from './pages/AIDetector'
import Reports from './pages/Reports'
import Pipeline from './pages/Pipeline'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Register from './pages/Register'
import { useAuthStore } from './store/authStore'

function PrivateRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="scan" element={<NewScan />} />
        <Route path="documents" element={<Documents />} />
        <Route path="results/:id?" element={<Results />} />
        <Route path="comparison" element={<Comparison />} />
        <Route path="paraphrase" element={<ParaphraseCheck />} />
        <Route path="citation" element={<CitationCheck />} />
        <Route path="ai-detect" element={<AIDetector />} />
        <Route path="reports" element={<Reports />} />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
