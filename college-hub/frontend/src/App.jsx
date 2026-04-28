import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LandingPage       from './pages/LandingPage'
import LoginPage         from './pages/LoginPage'
import RegisterPage      from './pages/RegisterPage'
import ResourcesPage     from './pages/Resources/ResourcesPage'
import SubjectPage       from './pages/Resources/SubjectPage'
import UnitPage          from './pages/Resources/UnitPage'
import SearchPage        from './pages/Resources/SearchPage'
import UploadPage        from './pages/Upload/UploadPage'
import StudentDashboard  from './pages/Dashboard/StudentDashboard'
import AdminDashboard    from './pages/Dashboard/AdminDashboard'
import AdminResources    from './pages/Dashboard/AdminResources'
import AdminUsers        from './pages/Dashboard/AdminUsers'
import AdminAnalytics    from './pages/Dashboard/AdminAnalytics'
import AdminLogs         from './pages/Dashboard/AdminLogs'
import AdminAcademic     from './pages/Dashboard/AdminAcademic'
import NotFoundPage      from './pages/NotFoundPage'

function Guard({ children, admin = false }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"/></div>
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}

function Public({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/"         element={<LandingPage />} />
        <Route path="/login"    element={<Public><LoginPage /></Public>} />
        <Route path="/register" element={<Public><RegisterPage /></Public>} />
        <Route path="/resources"element={<ResourcesPage />} />
        <Route path="/resources/:branchId/:semId/:subjectId" element={<SubjectPage />} />
        <Route path="/resources/unit/:unitId" element={<UnitPage />} />
        <Route path="/search"   element={<SearchPage />} />
        <Route path="/dashboard" element={<Guard><StudentDashboard /></Guard>} />
        <Route path="/upload"    element={<Guard><UploadPage /></Guard>} />
        <Route path="/admin"           element={<Guard admin><AdminDashboard /></Guard>} />
        <Route path="/admin/resources" element={<Guard admin><AdminResources /></Guard>} />
        <Route path="/admin/users"     element={<Guard admin><AdminUsers /></Guard>} />
        <Route path="/admin/analytics" element={<Guard admin><AdminAnalytics /></Guard>} />
        <Route path="/admin/logs"      element={<Guard admin><AdminLogs /></Guard>} />
        <Route path="/admin/academic"  element={<Guard admin><AdminAcademic /></Guard>} />
        <Route path="*"         element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  )
}
