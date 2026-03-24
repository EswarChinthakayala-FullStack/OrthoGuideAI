import { useState, useEffect } from "react"
import { BarChart3, TrendingUp, Users, Activity, Settings, Loader2, Download, PieChart as PieChartIcon, Server } from "lucide-react"
import StatCard from "@/components/admin/StatCard"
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
    try {
        const timestamp = new Date().toLocaleString()
        const content = [
            "ORTHOGUIDE SYSTEM ANALYTICS REPORT",
            `Generated: ${timestamp}`,
            "===========================================",
            "",
            "1. PLATFORM OVERVIEW",
            "-------------------------------------------",
            `Total Registered Users:   ${data.total_users}`,
            `Total Active Patients:    ${data.total_patients}`,
            `Registered Clinicians:    ${data.total_clinicians}`,
            `System Administrators:    ${data.total_admins}`,
            `Platform Version:         2.5.0`,
            `Current System Uptime:    ${data.system_uptime}%`,
            "",
            "2. USER GROWTH (YEAR-TO-DATE)",
            "-------------------------------------------",
            ...data.growth.map(g => `${g.month.padEnd(10)} : ${g.users} new registered users`),
            "",
            "3. USER DISTRIBUTION (%)",
            "-------------------------------------------",
            `Patients    : ${((data.total_patients / data.total_users) * 100).toFixed(1)}%`,
            `Clinicians  : ${((data.total_clinicians / data.total_users) * 100).toFixed(1)}%`,
            `Admins      : ${((data.total_admins / data.total_users) * 100).toFixed(1)}%`,
            "",
            "===========================================",
            "             END OF REPORT                 ",
            "==========================================="
        ].join("\n")

        const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.setAttribute("href", url)
        link.setAttribute("download", `orthoguide_full_report_${new Date().toISOString().split('T')[0]}.txt`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        toast.success("Full system report generated successfully")
    } catch (err) {
        console.error(err)
        toast.error("Failed to generate system report")
    }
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
          className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold px-4 py-2 rounded-md text-sm transition-colors shadow-sm flex items-center gap-2"
        >
          <BarChart3 size={16} /> View Full Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Users" value={data.total_users.toString()} change="+12%" icon={<Users size={20} />} active />
        <StatCard title="Total Patients" value={data.total_patients.toString()} change="+8%" icon={<Activity size={20} />} />
        <StatCard title="Total Clinicians" value={data.total_clinicians.toString()} change="+3%" icon={<TrendingUp size={20} />} />
        
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-md p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-gray-900">User Growth (YTD)</h3>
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
          <div className="bg-white border border-gray-200 rounded-md p-6 shadow-sm h-full">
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
               <div className="bg-gray-900 rounded-md p-4 shadow-sm text-white relative overflow-hidden mt-auto">
                 <div className="relative z-10">
                   <h3 className="text-xs font-bold mb-1">Export Data Dump</h3>
                   <p className="text-[10px] text-gray-400 leading-relaxed mb-3">Download full platform logs for auditing.</p>
                   <button 
                    onClick={handleRequestExport}
                    className="w-full py-1.5 bg-white text-gray-900 font-bold rounded-md hover:bg-gray-100 transition-colors text-xs flex items-center justify-center gap-2"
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


