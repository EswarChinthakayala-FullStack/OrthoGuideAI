import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import Layout from "./layouts/Layout"
import { Toaster } from "@/components/ui/sonner"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import ForgotPassword from "./pages/ForgotPassword"
import CareTips from "./pages/CareTips"
import Support from "./pages/Support"
import PatientDashboard from "./components/dashboards/PatientDashboard"
import ClinicianDashboard from "./components/dashboards/ClinicianDashboard"
import AdminDashboard from "./components/dashboards/AdminDashboard"
import ProfilePage from "./components/dashboards/ProfilePage"
import NotificationsPage from "./components/dashboards/NotificationsPage"
import SettingsPage from "./components/dashboards/SettingsPage"
import HelpPage from "./components/dashboards/HelpPage"
import PatientProfile from "./pages/patient/PatientProfile"
import PatientNotifications from "./pages/patient/PatientNotifications"
import AIAssistant from "./pages/patient/AIAssistant"
import Reminders from "./pages/patient/Reminders"
import CareGuide from "./pages/patient/CareGuide"
import ReportIssue from "./pages/patient/ReportIssue"
import RegularCheckup from "./pages/patient/RegularCheckup"
import ProgressCheck from "./pages/patient/ProgressCheck"
import ClinicianProfile from "./pages/clinician/ClinicianProfile"
import PatientsList from "./pages/clinician/PatientsList"
import ClinicianSchedule from "./pages/clinician/ClinicianSchedule"
import AdminProfile from "./pages/admin/AdminProfile"
import UserManagement from "./pages/admin/UserManagement"
import SystemAnalytics from "./pages/admin/SystemAnalytics"
import ClinicSettings from "./pages/admin/ClinicSettings"
import { useAuth } from "./hooks/useAuth"

// Protected Route Wrapper with Role check
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, isAuthenticated, loading } = useAuth()
  if (loading) return null
  if (!isAuthenticated) return <Navigate to="/login" />
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" />
  }
  return children
}

// Public Route Wrapper (Redirects if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  return isAuthenticated ? <Navigate to="/dashboard" /> : children
}

// Role-based Dashboard Router
const DashboardRouter = () => {
  const { user } = useAuth()
  if (!user) return null
  if (user.role === "admin") return <AdminDashboard user={user} />
  if (user.role === "clinician") return <ClinicianDashboard user={user} />
  return <PatientDashboard user={user} />
}

function App() {
  return (
    <Router>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Public pages - Restricted if logged in */}
        <Route path="/" element={<Layout />}>
          <Route index element={<PublicRoute><Home /></PublicRoute>} />
          <Route path="login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="care-tips" element={<PublicRoute><CareTips /></PublicRoute>} />
          <Route path="support" element={<PublicRoute><Support /></PublicRoute>} />
        </Route>

        {/* Dashboard with Sidebar (Nested Routes) */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardRouter />} />
          <Route path="profile" element={<ProfileWrapper />} />
          <Route path="notifications" element={<NotificationsWrapper />} />
          <Route path="settings" element={<SettingsWrapper />} />
          <Route path="help" element={<HelpWrapper />} />
          
          {/* Patient Specific Routes */}
          <Route path="patient/profile" element={<ProtectedRoute requiredRole="patient"><PatientProfileWrapper /></ProtectedRoute>} />
          <Route path="patient/notifications" element={<ProtectedRoute requiredRole="patient"><PatientNotificationsWrapper /></ProtectedRoute>} />
          <Route path="patient/ai-assistant" element={<ProtectedRoute requiredRole="patient"><AIAssistantWrapper /></ProtectedRoute>} />
          <Route path="patient/reminders" element={<ProtectedRoute requiredRole="patient"><RemindersWrapper /></ProtectedRoute>} />
          <Route path="patient/care-guide" element={<ProtectedRoute requiredRole="patient"><CareGuideWrapper /></ProtectedRoute>} />
          <Route path="patient/report-issue" element={<ProtectedRoute requiredRole="patient"><ReportIssueWrapper /></ProtectedRoute>} />
          <Route path="patient/regular-checkup" element={<ProtectedRoute requiredRole="patient"><RegularCheckupWrapper /></ProtectedRoute>} />
          <Route path="patient/progress-check" element={<ProtectedRoute requiredRole="patient"><ProgressCheckWrapper /></ProtectedRoute>} />
          
          {/* Clinician Specific Routes */}
          <Route path="clinician/profile" element={<ProtectedRoute requiredRole="clinician"><ClinicianProfileWrapper /></ProtectedRoute>} />
          <Route path="clinician/patients" element={<ProtectedRoute requiredRole="clinician"><PatientsListWrapper /></ProtectedRoute>} />
          <Route path="clinician/schedule" element={<ProtectedRoute requiredRole="clinician"><ClinicianScheduleWrapper /></ProtectedRoute>} />

          {/* Admin Specific Routes */}
          <Route path="admin/profile" element={<ProtectedRoute requiredRole="admin"><AdminProfileWrapper /></ProtectedRoute>} />
          <Route path="admin/users" element={<ProtectedRoute requiredRole="admin"><UserManagementWrapper /></ProtectedRoute>} />
          <Route path="admin/analytics" element={<ProtectedRoute requiredRole="admin"><SystemAnalyticsWrapper /></ProtectedRoute>} />
          <Route path="admin/settings" element={<ProtectedRoute requiredRole="admin"><ClinicSettingsWrapper /></ProtectedRoute>} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

// Wrappers to pass user/role to components
const ProfileWrapper = () => {
  const { user } = useAuth()
  return <ProfilePage user={user} role={user?.role} />
}
const NotificationsWrapper = () => {
  const { user } = useAuth()
  return <NotificationsPage user={user} role={user?.role} />
}
const SettingsWrapper = () => {
  const { user } = useAuth()
  return <SettingsPage user={user} role={user?.role} />
}
const HelpWrapper = () => {
  const { user } = useAuth()
  return <HelpPage user={user} role={user?.role} />
}

// Patient route wrappers
const PatientProfileWrapper = () => {
  const { user } = useAuth()
  return <PatientProfile user={user} />
}
const PatientNotificationsWrapper = () => {
  const { user } = useAuth()
  return <PatientNotifications user={user} />
}
const AIAssistantWrapper = () => {
  const { user } = useAuth()
  return <AIAssistant user={user} />
}
const RemindersWrapper = () => {
  const { user } = useAuth()
  return <Reminders user={user} />
}
const CareGuideWrapper = () => {
  const { user } = useAuth()
  return <CareGuide user={user} />
}
const ReportIssueWrapper = () => {
  const { user } = useAuth()
  return <ReportIssue user={user} />
}
const RegularCheckupWrapper = () => {
  const { user } = useAuth()
  return <RegularCheckup user={user} />
}
const ProgressCheckWrapper = () => {
  const { user } = useAuth()
  return <ProgressCheck user={user} />
}

// Clinician route wrappers
const ClinicianProfileWrapper = () => {
  const { user } = useAuth()
  return <ClinicianProfile user={user} />
}
const PatientsListWrapper = () => {
  const { user } = useAuth()
  return <PatientsList user={user} />
}
const ClinicianScheduleWrapper = () => {
  const { user } = useAuth()
  return <ClinicianSchedule user={user} />
}

// Admin route wrappers
const AdminProfileWrapper = () => {
  const { user } = useAuth()
  return <AdminProfile user={user} />
}
const UserManagementWrapper = () => {
  const { user } = useAuth()
  return <UserManagement user={user} />
}
const SystemAnalyticsWrapper = () => {
  const { user } = useAuth()
  return <SystemAnalytics user={user} />
}
const ClinicSettingsWrapper = () => {
  const { user } = useAuth()
  return <ClinicSettings user={user} />
}

function NotFound() {
  const { isAuthenticated } = useAuth()
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20 text-center bg-gray-50">
      <h1 className="text-6xl font-bold text-gray-200 mb-4">404</h1>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Page Not Found</h2>
      <p className="text-gray-500 text-sm mb-8 px-4">The page you are looking for does not exist.</p>
      <Link to={isAuthenticated ? "/dashboard" : "/"} className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2.5 rounded text-sm transition-colors">
        Go Home
      </Link>
    </div>
  )
}

export default App
