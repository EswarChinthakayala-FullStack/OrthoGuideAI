import { Users, Calendar, AlertTriangle, MessageSquare, Plus, ChevronRight, Clock, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { getClinicianDashboard } from "@/api"
import { Link } from "react-router-dom"
import { toast } from "sonner"

export default function ClinicianDashboard({ user }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getClinicianDashboard(user.user_id)
        setData(res.data)
      } catch (err) {
        console.error(err)
        toast.error("Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }
    if (user) fetchDashboard()
  }, [user])

  if (!user) return null;

  if (loading) {
    return <div className="min-h-[400px] flex items-center justify-center"><Loader2 className="animate-spin text-gray-800" size={32} /></div>
  }

  const { 
    total_patients = 0, 
    appointments_today = 0, 
    need_attention = 0, 
    recent_patients = [], 
    today_schedule = [] 
  } = (data || {})

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Welcome */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-none">Welcome, Dr. {user.name}</h1>
          <p className="text-gray-500 text-sm mt-2">Here is your clinic overview for today.</p>
        </div>
        <Link to="/dashboard/clinician/patients" className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-lg text-sm transition-colors flex items-center gap-2 shadow-sm">
          <Plus size={16} /> Add Patient
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Patients" value={String(total_patients ?? 0)} icon={<Users size={18} />} />
        <StatCard label="Appointments Today" value={String(appointments_today ?? 0)} icon={<Calendar size={18} />} />
        <StatCard label="Need Attention" value={String(need_attention ?? 0)} icon={<AlertTriangle size={18} />} color={need_attention > 0 ? "yellow" : "green"} />
        <StatCard label="System Status" value="Active" icon={<MessageSquare size={18} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient List */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Recent Patients</h3>
            <Link to="/dashboard/clinician/patients" className="text-sm text-green-600 font-bold hover:text-green-700 flex items-center gap-1 transition-colors">
              View All <ChevronRight size={14} />
            </Link>
          </div>

          <div className="divide-y divide-gray-50 border-b border-gray-50">
            {recent_patients.length === 0 ? (
              <div className="p-10 text-center text-gray-500">No patients assigned yet.</div>
            ) : (
              recent_patients.map((p, i) => (
                <div key={i} className="p-5 flex items-center justify-between hover:bg-gray-50/80 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-50 text-green-600 rounded-lg flex items-center justify-center font-bold text-sm shadow-sm transition-transform group-hover:scale-105">
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{p.name}</p>
                      <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">{p.patient_id} · {p.treatment_stage}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${
                      p.status === "critical" || p.status === "attention"
                        ? "bg-red-50 text-red-600" 
                        : "bg-green-50 text-green-600"
                    }`}>
                      {p.status}
                    </span>
                    <span className="text-xs text-gray-400 font-medium hidden sm:inline">{p.updated_at}</span>
                    <ChevronRight size={16} className="text-gray-300 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">Today's Schedule</h3>
            <p className="text-xs text-gray-400 mt-1 font-medium">{appointments_today} appointments for today</p>
          </div>

          <div className="p-6 space-y-6">
            {today_schedule.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-sm text-gray-400">No scheduled visits today.</p>
              </div>
            ) : (
              today_schedule.map((apt, i) => (
                <div key={i} className="flex items-start gap-4 group cursor-pointer">
                  <div className="flex flex-col items-center pt-1 shrink-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                    {i < today_schedule.length - 1 && <div className="w-px h-12 bg-gray-100 mt-1" />}
                  </div>
                  <div className="pb-1">
                    <p className="text-xs text-green-600 font-bold uppercase tracking-wider">{apt.time}</p>
                    <p className="text-sm font-bold text-gray-800 mt-0.5">{apt.patient_name}</p>
                    <p className="text-[11px] text-gray-400 font-medium">{apt.type}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, color = "green" }) {
  return (
    <div className="bg-white border border-gray-200 rounded p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-500 font-medium">{label}</span>
        <div className={color === "yellow" ? "text-yellow-500" : "text-green-600"}>{icon}</div>
      </div>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  )
}
