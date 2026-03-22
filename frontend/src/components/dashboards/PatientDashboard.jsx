import { Calendar, Activity, MessageSquare, Clock, FileText, Bell, Loader2 } from "lucide-react"
import { Link } from "react-router-dom"
import { usePatientData } from "../../hooks/usePatientData"

export default function PatientDashboard({ user }) {
  const { dashboardData, loading, error } = usePatientData(user?.user_id || user?.id);

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-green-600" />
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center space-y-4">
        <p className="text-gray-500 font-medium text-lg">Failed to load health overview.</p>
        <button className="text-green-600 hover:underline font-bold" onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up min-h-screen relative">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-50/50 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/30 blur-[100px]"></div>
      </div>

      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 leading-tight">Welcome back, {dashboardData.name || user.name}</h1>
        <p className="text-gray-500 text-sm mt-1">Here is an overview of your treatment progress.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Treatment Phase" value={dashboardData.treatment_phase} icon={<Activity size={18} />} />
        <StatCard label="Current Tray" value={`${dashboardData.current_tray} / ${dashboardData.total_trays}`} icon={<FileText size={18} />} />
        <StatCard label="Next Appointment" value={dashboardData.next_appointment?.date ? new Date(dashboardData.next_appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'None'} icon={<Calendar size={18} />} />
        <StatCard label="Compliance" value={dashboardData.compliance} icon={<Clock size={18} />} />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress */}
        <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-slate-200/50 rounded-2xl p-8">
          <h3 className="text-xl font-black text-gray-900 mb-6">Treatment Progress</h3>
          <div className="mb-6">
            <div className="flex justify-between items-end mb-2.5">
              <div>
                <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Overall Progress</span>
                <p className="text-3xl font-black text-gray-900">{dashboardData.progress_percent}%</p>
              </div>
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${dashboardData.progress_percent > 30 ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                On Track
              </span>
            </div>
            <div className="w-full bg-gray-100/50 rounded-full h-4 overflow-hidden p-1">
              <div
                className="bg-gradient-to-r from-green-400 to-green-600 h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${dashboardData.progress_percent}%` }}
              />
            </div>
          </div>

          {dashboardData.compliance && parseInt(dashboardData.compliance) >= 80 && (
            <div className="p-4 bg-green-50/50 border border-green-100/50 rounded-xl mb-8">
              <p className="text-sm text-green-800 font-medium">
                ✨ Great job! Your compliance is at {dashboardData.compliance}. Keep up the excellent work!
              </p>
            </div>
          )}
          {dashboardData.compliance && parseInt(dashboardData.compliance) < 80 && (
            <div className="p-4 bg-amber-50/50 border border-amber-100/50 rounded-xl mb-8">
              <p className="text-sm text-amber-800 font-medium">
                💡 Tip: Your compliance is at {dashboardData.compliance}. Try to wear aligners for 22+ hours daily.
              </p>
            </div>
          )}

          <div className="border-t border-gray-100 mt-6 pt-6">
            <h4 className="text-sm font-black text-gray-700 uppercase tracking-widest mb-6">Treatment Timeline</h4>
            <div className="space-y-6">
              {dashboardData.timeline?.length > 0 ? (
                dashboardData.timeline.map((item, idx) => (
                  <TimelineItem key={idx} phase={item.phase} status={item.status} active={item.active} />
                ))
              ) : (
                <p className="text-sm text-gray-500">No treatment timeline available.</p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Next Visit */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-slate-200/50 rounded-2xl p-6">
            <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest mb-4">Upcoming Visit</h3>
            <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-center shadow-lg shadow-green-200">
              <p className="text-3xl font-black text-white mb-1">
                {dashboardData.next_appointment?.date ? new Date(dashboardData.next_appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Pending'}
              </p>
              <p className="text-green-50 text-sm font-medium">
                {dashboardData.next_appointment?.time || ''} with {dashboardData.doctor_name}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-slate-200/50 rounded-2xl p-6">
            <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-2">
              <ActionButton to="/dashboard/patient/ai-assistant" icon={<MessageSquare size={16} />} label="Message Doctor / AI" />
              <ActionButton to="/dashboard/patient/notifications" icon={<Bell size={16} />} label="View Notifications" />
              <ActionButton to="/dashboard/patient/care-guide" icon={<FileText size={16} />} label="Care Instructions" />
              <ActionButton to="/dashboard/patient/report-issue" icon={<Activity size={16} />} label="Report Issue" />
            </div>
          </div>

          {/* Daily Advice Card - Dynamic from Database */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:rotate-12 transition-transform">
              <Activity size={40} />
            </div>
            <h3 className="text-sm font-black mb-3 uppercase tracking-widest text-green-400">Daily Pro Tip</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              {dashboardData.daily_tip || "Keep wearing your aligners consistently for the best treatment outcome!"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl shadow-slate-200/50 rounded-2xl p-6 hover:translate-y-[-2px] transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{label}</span>
        <div className="p-2 bg-green-50 text-green-600 rounded-lg">{icon}</div>
      </div>
      <p className="text-2xl font-black text-gray-900 tracking-tight">{value}</p>
    </div>
  )
}

function TimelineItem({ phase, status, active }) {
  return (
    <div className="flex items-start gap-4">
      <div className={`mt-1.5 w-3 h-3 rounded-full shrink-0 ${active ? "bg-green-500 ring-4 ring-green-100" :
        status === "Completed" ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]" : "bg-slate-200"
        }`} />
      <div className="flex-grow flex items-center justify-between">
        <div>
          <span className={`text-sm ${active ? "font-black text-gray-900" : "font-bold text-gray-600"}`}>{phase}</span>
          {active && <p className="text-[10px] text-green-600 font-bold uppercase tracking-wider mt-0.5">Active Step</p>}
        </div>
        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${active ? "text-green-600 bg-green-50 border border-green-100" :
          status === "Completed" ? "text-green-500" : "text-gray-300"
          }`}>{status}</span>
      </div>
    </div>
  )
}

function ActionButton({ icon, label, to }) {
  return (
    <Link to={to} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 hover:bg-green-600 hover:text-white rounded-xl transition-all duration-300 group">
      <span className="p-1.5 bg-gray-50 group-hover:bg-green-500/20 rounded-lg transition-colors">{icon}</span>
      {label}
    </Link>
  )
}
