import { Routes, Route, Navigate } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { RequestLeavePage } from './pages/RequestLeavePage'
import { MyRequestsPage } from './pages/MyRequestsPage'
import { ApprovalsPage } from './pages/ApprovalsPage'
import { useAppContext } from './context/AppContext'

export default function App() {
  const { role } = useAppContext()

  return (
    <div className="app-root">
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/request" replace />} />
          <Route path="/request" element={<RequestLeavePage />} />
          <Route path="/my-requests" element={<MyRequestsPage />} />
          <Route path="/approvals" element={role === 'APPROVER' ? <ApprovalsPage /> : <Navigate to="/request" replace />} />
          <Route path="*" element={<div className="card"><h2>Page not found</h2></div>} />
        </Routes>
      </main>
    </div>
  )
}