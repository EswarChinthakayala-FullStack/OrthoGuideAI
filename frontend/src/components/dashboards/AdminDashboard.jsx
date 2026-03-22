import { Users, Activity, Server, Shield, Settings, UserPlus, ChevronRight, Database, FileText, BarChart3, Loader2 } from "lucide-react"
import { useAdminData } from "@/hooks/useDashboardData"
import { Link } from "react-router-dom"

export default function AdminDashboard({ user }) {
  const { users, loading } = useAdminData();

  if (!user) return null;

  if (loading) {
    return <div className="min-h-[400px] flex items-center justify-center"><Loader2 className="animate-spin text-gray-800" size={32} /></div>
  }
  const recentActivity = users.slice(0, 5).map(u => ({
    user: `${u.name} (${u.id})`,
    action: `New ${u.role} registered`,
    time: "Recently"
  }));

  if (recentActivity.length === 0) {
    recentActivity.push({ user: "System", action: "No recent user activity", time: "Now" });
  }

  const systemServices = [
    { name: "Web Application", status: "Running", icon: <Server size={16} /> },
    { name: "Database Server", status: "Running", icon: <Database size={16} /> },
    { name: "API Backend", status: "Running", icon: <Activity size={16} /> },
    { name: "Security Layer", status: "Active", icon: <Shield size={16} /> },
  ]

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-500 text-sm mt-1">Manage users, settings, and system health.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/dashboard/admin/users" className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded text-sm transition-colors flex items-center gap-2">
            <UserPlus size={16} /> Manage Users
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={users.length.toString()} icon={<Users size={18} />} />
        <StatCard label="Total Clinicians" value={users.filter(u => u.role === 'clinician').length.toString()} icon={<Activity size={18} />} />
        <StatCard label="Total Patients" value={users.filter(u => u.role === 'patient').length.toString()} icon={<BarChart3 size={18} />} />
        <StatCard label="System Uptime" value="99.9%" icon={<Server size={18} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <Link to="/dashboard/admin/users" className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1">
              View All <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-gray-50">
            {recentActivity.map((item, i) => (
              <div key={i} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-50 text-green-600 rounded flex items-center justify-center font-semibold text-sm">
                    {item.user.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.user}</p>
                    <p className="text-xs text-gray-400">{item.action}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white border border-gray-200 rounded">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">System Status</h3>
            <p className="text-xs text-gray-400 mt-0.5">All services operational</p>
          </div>

          <div className="p-6 space-y-4">
            {systemServices.map((service, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center gap-3">
                  <div className="text-green-600">{service.icon}</div>
                  <span className="text-sm font-medium text-gray-700">{service.name}</span>
                </div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded">
                  {service.status}
                </span>
              </div>
            ))}
          </div>

          {/* Quick Links */}
          <div className="p-6 border-t border-gray-100 space-y-2">
            <QuickLink to="/dashboard/admin/users" icon={<Users size={16} />} label="Manage Users" />
            <QuickLink to="/dashboard/admin/analytics" icon={<FileText size={16} />} label="View Analytics" />
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white border border-gray-200 rounded p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-500 font-medium">{label}</span>
        <div className="text-green-600">{icon}</div>
      </div>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  )
}

function QuickLink({ icon, label, to }) {
  return (
    <Link to={to} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-green-50 hover:text-green-600 rounded transition-colors text-left">
      {icon} {label}
    </Link>
  )
}
