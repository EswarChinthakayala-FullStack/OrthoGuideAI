import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import Layout from "./layouts/Layout"
import { Toaster } from "@/components/ui/sonner"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import ForgotPassword from "./pages/ForgotPassword"
import Signup from "./pages/Signup"
import CareTips from "./pages/CareTips"
import GetStarted from "./pages/GetStarted"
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
import ClinicianProfile from "./pages/clinician/ClinicianProfile"
import PatientsList from "./pages/clinician/PatientsList"
import ClinicianSchedule from "./pages/clinician/ClinicianSchedule"
import AdminProfile from "./pages/admin/AdminProfile"
import UserManagement from "./pages/admin/UserManagement"
import SystemAnalytics from "./pages/admin/SystemAnalytics"
import ClinicSettings from "./pages/admin/ClinicSettings"
import { useAuth } from "./hooks/useAuth"

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return null
  return isAuthenticated ? children : <Navigate to="/login" />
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
        {/* Public pages with navbar and footer */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="get-started" element={<GetStarted />} />
          <Route path="care-tips" element={<CareTips />} />
          <Route path="support" element={<Support />} />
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
          <Route path="patient/profile" element={<PatientProfileWrapper />} />
          <Route path="patient/notifications" element={<PatientNotificationsWrapper />} />
          <Route path="patient/ai-assistant" element={<AIAssistantWrapper />} />
          <Route path="patient/reminders" element={<RemindersWrapper />} />
          <Route path="patient/care-guide" element={<CareGuideWrapper />} />
          <Route path="patient/report-issue" element={<ReportIssueWrapper />} />
          <Route path="patient/regular-checkup" element={<RegularCheckupWrapper />} />
          
          {/* Clinician Specific Routes */}
          <Route path="clinician/profile" element={<ClinicianProfileWrapper />} />
          <Route path="clinician/patients" element={<PatientsListWrapper />} />
          <Route path="clinician/schedule" element={<ClinicianScheduleWrapper />} />

          {/* Admin Specific Routes */}
          <Route path="admin/profile" element={<AdminProfileWrapper />} />
          <Route path="admin/users" element={<UserManagementWrapper />} />
          <Route path="admin/analytics" element={<SystemAnalyticsWrapper />} />
          <Route path="admin/settings" element={<ClinicSettingsWrapper />} />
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
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-20 text-center bg-gray-50">
      <h1 className="text-6xl font-bold text-gray-200 mb-4">404</h1>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Page Not Found</h2>
      <p className="text-gray-500 text-sm mb-8 px-4">The page you are looking for does not exist.</p>
      <a href="/" className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2.5 rounded text-sm transition-colors">
        Go Home
      </a>
    </div>
  )
}

export default App
