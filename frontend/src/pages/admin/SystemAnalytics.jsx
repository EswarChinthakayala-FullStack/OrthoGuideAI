import { useState, useEffect } from "react"
import { BarChart3, TrendingUp, Users, Activity, Settings, Loader2, Download, PieChart as PieChartIcon } from "lucide-react"
import { getAnalyticsOverview, getAllUsers } from "@/api"
import { toast } from "sonner"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts"

export default function SystemAnalytics({ user }) {
  const [data, setData] = useState(null)
  const [allUsers, setAllUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState("2026")

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [analyticsRes, usersRes] = await Promise.all([
          getAnalyticsOverview(),
          getAllUsers()
        ])
        setData(analyticsRes.data)
        setAllUsers(usersRes.data)
      } catch (err) {
        console.error(err)
        toast.error("Failed to load analytics data")
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  if (!user) return null

  if (loading || !data) {
    return <div className="min-h-[400px] flex items-center justify-center"><Loader2 className="animate-spin text-gray-800" size={32} /></div>
  }

  const COLORS = ['#1f2937', '#10b981', '#ef4444', '#3b82f6'];
  
  const roleData = [
    { name: 'Patients', value: data.total_patients },
    { name: 'Clinicians', value: data.total_clinicians },
    { name: 'Admins', value: data.total_admins },
  ];

  const handleRequestExport = () => {
    try {
        const headers = ["ID", "Name", "Email", "Role", "Status"];
        const rows = allUsers.map(u => [u.id, u.name, u.email, u.role, u.status]);
        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `system_dump_${new Date().toISOString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("System data dump exported successfully");
    } catch (err) {
        toast.error("Failed to export system data");
    }
  };

  const handleViewFullReport = () => {
    toast.info("Generating full system report... this feature will be available in the next update.");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-none">System Analytics</h1>
          <p className="text-gray-500 text-sm mt-2">Platform usage, growth metrics, and general performance.</p>
        </div>
        <button 
          onClick={handleViewFullReport}
          className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold px-4 py-2 rounded-lg text-sm transition-colors shadow-sm flex items-center gap-2"
        >
          <BarChart3 size={16} /> View Full Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Users" value={data.total_users.toString()} change="+12%" icon={<Users size={20} />} active />
        <StatCard title="Total Patients" value={data.total_patients.toString()} change="+8%" icon={<Activity size={20} />} />
        <StatCard title="Total Clinicians" value={data.total_clinicians.toString()} change="+3%" icon={<TrendingUp size={20} />} />
        <StatCard title="System Uptime" value={data.system_uptime + "%"} change="0%" icon={<Settings size={20} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-gray-900">User Growth (YTD)</h3>
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="text-xs font-semibold text-gray-500 bg-gray-50 border border-gray-200 rounded p-1.5 focus:outline-none"
            >
              <option>2026</option>
              <option>2025</option>
            </select>
          </div>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.growth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="users" fill="#1f2937" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm h-full">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                <PieChartIcon size={16} /> User Distribution
            </h3>
            <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={roleData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {roleData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{fontSize: '12px'}} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-50 flex flex-col gap-3">
               <div className="bg-gray-900 rounded-xl p-4 shadow-sm text-white relative overflow-hidden mt-auto">
                 <div className="relative z-10">
                   <h3 className="text-xs font-bold mb-1">Export Data Dump</h3>
                   <p className="text-[10px] text-gray-400 leading-relaxed mb-3">Download full platform logs for auditing.</p>
                   <button 
                    onClick={handleRequestExport}
                    className="w-full py-1.5 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition-colors text-xs flex items-center justify-center gap-2"
                   >
                     <Download size={14} /> Request Export
                   </button>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, change, icon, active }) {
  const isPositive = change.startsWith("+")
  return (
    <div className={`border rounded-xl p-6 shadow-sm transition-all ${active ? "bg-gray-900 text-white border-gray-900" : "bg-white border-gray-200"}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2 rounded-lg ${active ? "bg-gray-800 text-white" : "bg-gray-50 text-gray-600"}`}>
          {icon}
        </div>
        {change !== "0%" && (
          <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${isPositive ? (active ? "bg-green-500/20 text-green-400" : "bg-green-50 text-green-600") : "bg-red-50 text-red-600"}`}>
            {change}
          </span>
        )}
      </div>
      <div>
        <p className={`text-3xl font-bold mb-1 ${active ? "text-white" : "text-gray-900"}`}>{value}</p>
        <p className={`text-sm font-medium ${active ? "text-gray-400" : "text-gray-500"}`}>{title}</p>
      </div>
    </div>
  )
}
