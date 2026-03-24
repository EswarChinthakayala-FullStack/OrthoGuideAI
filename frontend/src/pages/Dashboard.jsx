import { useAuth } from "@/hooks/useAuth"
import { useNavigate, Link, NavLink, Outlet } from "react-router-dom"
import { useState, useEffect } from "react"
import { LogOut, Bell, Home, User, Settings, HelpCircle, LayoutDashboard, Menu, X, Bot, Clock, BookOpen, AlertTriangle, Calendar, Users, BarChart3, Building, Shield } from "lucide-react"
import Logo from "../components/Logo"
import { getUnreadNotificationsCount } from "../api"

export default function Dashboard() {
  const { user, logout, loading } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (user) {
      const fetchUnread = async () => {
        try {
          const res = await getUnreadNotificationsCount(user.user_id || user.id, user.role || 'patient');
          setUnreadCount(res.data.count);
        } catch (err) {
          console.error("Error fetching unread count:", err);
        }
      };

      fetchUnread();
      
      // Listen for custom event from children
      window.addEventListener('notificationsUpdated', fetchUnread);
      
      const interval = setInterval(fetchUnread, 30000); 
      return () => {
        clearInterval(interval);
        window.removeEventListener('notificationsUpdated', fetchUnread);
      };
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-3 border-green-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-gray-500">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  const role = user.role || "patient"
  const roleLabel = role === "clinician" ? "Doctor" : role === "admin" ? "Admin" : "Patient"

  const baseLinks = [
    { to: "/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard", end: true },
  ]

  const patientLinks = [
    { to: "/dashboard/patient/profile", icon: <User size={18} />, label: "Profile" },
    { to: "/dashboard/patient/notifications", icon: <Bell size={18} />, label: "Notifications" },
    { to: "/dashboard/patient/ai-assistant", icon: <Bot size={18} />, label: "AI Assistant" },
    { to: "/dashboard/patient/reminders", icon: <Clock size={18} />, label: "Reminders" },
    { to: "/dashboard/patient/care-guide", icon: <BookOpen size={18} />, label: "Care Guide" },
    { to: "/dashboard/patient/report-issue", icon: <AlertTriangle size={18} />, label: "Report Issue" },
    { to: "/dashboard/patient/regular-checkup", icon: <Calendar size={18} />, label: "Checkup" },
  ]

  const clinicianLinks = [
    { to: "/dashboard/clinician/profile", icon: <User size={18} />, label: "Profile" },
    { to: "/dashboard/clinician/patients", icon: <Users size={18} />, label: "Patients" },
    { to: "/dashboard/clinician/schedule", icon: <Calendar size={18} />, label: "Schedule" },
    { to: "/dashboard/notifications", icon: <Bell size={18} />, label: "Notifications" },
    { to: "/dashboard/settings", icon: <Settings size={18} />, label: "Settings" },
  ]

  const adminLinks = [
    { to: "/dashboard/admin/profile", icon: <Shield size={18} />, label: "Admin Profile" },
    { to: "/dashboard/admin/users", icon: <Users size={18} />, label: "User Management" },
    { to: "/dashboard/admin/analytics", icon: <BarChart3 size={18} />, label: "Analytics" },
    { to: "/dashboard/notifications", icon: <Bell size={18} />, label: "System Alerts" },
  ]

  const genericLinks = [
    { to: "/dashboard/profile", icon: <User size={18} />, label: "Profile" },
    { to: "/dashboard/notifications", icon: <Bell size={18} />, label: "Notifications" },
    { to: "/dashboard/settings", icon: <Settings size={18} />, label: "Settings" },
    { to: "/dashboard/help", icon: <HelpCircle size={18} />, label: "Help" },
  ]

  const sidebarLinks = role === "patient" 
    ? [...baseLinks, ...patientLinks] 
    : role === "clinician"
    ? [...baseLinks, ...clinicianLinks]
    : role === "admin"
    ? [...baseLinks, ...adminLinks]
    : [...baseLinks, ...genericLinks]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform lg:translate-x-0 lg:static ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center gap-2 px-6 border-b border-gray-100">
            <Logo size={28} />
            <button onClick={() => setSidebarOpen(false)} className="ml-auto lg:hidden text-gray-400">
              <X size={18} />
            </button>
          </div>

          {/* User Info */}
          <div className="px-6 py-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-md flex items-center justify-center font-semibold text-lg">
                {user.name?.charAt(0) || "U"}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900 line-clamp-1">{user.name}</p>
                <p className="text-xs text-gray-400 font-medium">{roleLabel}</p>
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex-grow px-4 py-4 space-y-1">
            {sidebarLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `
                  w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md transition-all
                  ${isActive 
                    ? "bg-green-600 text-white font-semibold shadow-sm" 
                    : "text-gray-600 hover:bg-green-50 hover:text-green-600"
                  }
                `}
              >
                {link.icon}
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Bottom */}
          <div className="px-4 pb-6 space-y-2 mt-auto">
            <button
              onClick={() => { logout(); navigate("/"); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 rounded-md transition-colors"
            >
              <LogOut size={18} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/20 z-40 lg:hidden" />
      )}

      {/* Main Content */}
      <div className="flex-grow flex flex-col min-h-screen max-h-screen overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-600 p-1">
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                {roleLabel} Console
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <NavLink
              to={role === "patient" ? "/dashboard/patient/notifications" : "/dashboard/notifications"}
              className={({ isActive }) => `p-2 rounded-full transition-colors relative ${
                isActive ? "text-green-600 bg-green-50" : "text-gray-400 hover:text-green-600 hover:bg-gray-50"
              }`}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[8px] font-bold flex items-center justify-center rounded-full ring-2 ring-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>
            <div className="w-px h-6 bg-gray-200 hidden sm:block" />
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-xs font-semibold text-gray-900">{user.name}</span>
                <span className="text-[10px] text-gray-400 capitalize">{role}</span>
              </div>
              <NavLink 
                to={role === "patient" ? "/dashboard/patient/profile" : role === "clinician" ? "/dashboard/clinician/profile" : role === "admin" ? "/dashboard/admin/profile" : "/dashboard/profile"}
                className={({ isActive }) => `w-8 h-8 md:w-9 md:h-9 text-white rounded-full flex items-center justify-center font-semibold text-sm shadow-sm hover:scale-105 transition-transform ${
                  isActive ? "bg-green-700 ring-2 ring-green-200" : "bg-green-600"
                }`}
              >
                {user.name?.charAt(0) || "U"}
              </NavLink>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-grow p-6 lg:p-8 overflow-y-auto bg-gray-50/50">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
