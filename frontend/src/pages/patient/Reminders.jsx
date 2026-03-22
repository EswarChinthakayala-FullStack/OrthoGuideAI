import { Bell, Clock, Calendar, CheckCircle, Shield, Loader2, Save } from "lucide-react"
import { useState, useEffect } from "react"
import { getNotificationSettings, updateNotificationSettings, getPatientDashboardData } from "../../api"
import { toast } from "sonner"

export default function Reminders({ user }) {
  const [settings, setSettings] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.patient_id) return;
      try {
        const [settingsRes, dashboardRes] = await Promise.all([
          getNotificationSettings(user.patient_id),
          getPatientDashboardData(user.patient_id)
        ]);
        setSettings(settingsRes.data);
        setDashboardData(dashboardRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleToggle = async (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    setSettings(newSettings);
    setSaving(true);
    try {
      await updateNotificationSettings({
        patient_id: user.patient_id,
        ...newSettings
      });
      toast.success("Settings updated");
    } catch (err) {
      toast.error("Failed to update settings");
      setSettings(settings);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null

  return (
    <div className="space-y-6 animate-fade-up min-h-screen relative">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-50/50 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/30 blur-[100px]"></div>
      </div>

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black text-gray-900 leading-tight tracking-tight">Stay Notified</h1>
          <p className="text-gray-500 text-sm font-medium mt-1">Manage your treatment reminders and alerts.</p>
        </div>
        {saving && (
          <div className="flex items-center gap-2 text-green-600 font-black text-[10px] uppercase tracking-widest bg-green-50 px-4 py-2 rounded-full border border-green-100 shadow-sm animate-pulse">
            <Save size={12} /> Saving...
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Settings Column */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl shadow-slate-200/50 p-8">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <Shield size={16} className="text-green-600" /> Reminder Preferences
          </h3>

          {loading ? (
            <div className="p-20 flex justify-center"><Loader2 className="animate-spin text-green-600" /></div>
          ) : (
            <div className="space-y-4">
              <ToggleRow
                label="Oral Hygiene"
                description="Daily reminders to brush and floss your teeth."
                active={settings?.oral_hygiene}
                onToggle={() => handleToggle('oral_hygiene')}
              />
              <ToggleRow
                label="Appliance Care"
                description="Prompts to clean and check your aligners."
                active={settings?.appliance_care}
                onToggle={() => handleToggle('appliance_care')}
              />
              <ToggleRow
                label="Appointments"
                description="Notifications for upcoming clinic visits."
                active={settings?.appointment}
                onToggle={() => handleToggle('appointment')}
              />
            </div>
          )}
        </div>

        {/* Reminders Column - Using Real Data */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl shadow-slate-200/50 p-8">
          <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <Clock size={16} className="text-green-600" /> Next Treatment Steps
          </h3>

          <div className="space-y-4">
            {/* Next Appointment from Database */}
            {dashboardData?.next_appointment ? (
              <ReminderCard
                type="appointment"
                text={`Clinic Visit with ${dashboardData.doctor_name || 'Your Doctor'}`}
                time={`${new Date(dashboardData.next_appointment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${dashboardData.next_appointment.time}`}
                icon={<Calendar size={18} />}
              />
            ) : (
              <ReminderCard
                type="info"
                text="No upcoming appointments"
                time="Contact your doctor to schedule"
                icon={<Calendar size={18} />}
              />
            )}

            {/* Current Tray from Database */}
            {dashboardData?.current_tray && (
              <ReminderCard
                type="urgent"
                text={`Current Aligner Tray #${dashboardData.current_tray} of ${dashboardData.total_trays || '?'}`}
                time={dashboardData.next_tray_change ? `Next change: ${new Date(dashboardData.next_tray_change).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : "Check with your doctor"}
                icon={<Clock size={18} />}
              />
            )}

            {/* Compliance Rate from Database */}
            {dashboardData?.compliance_rate !== undefined && (
              <ReminderCard
                type="routine"
                text={`Treatment Compliance: ${dashboardData.compliance_rate}%`}
                time={dashboardData.compliance_rate >= 80 ? "Great job keeping on track!" : "Try to wear aligners more consistently"}
                icon={<CheckCircle size={18} />}
              />
            )}

            {/* Show empty state if no data */}
            {!dashboardData?.next_appointment && !dashboardData?.current_tray && (
              <div className="text-center py-8 text-gray-400">
                <p className="text-sm">No treatment data available yet.</p>
                <p className="text-xs mt-1">Your doctor will assign your treatment plan soon.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ToggleRow({ label, description, active, onToggle }) {
  return (
    <div className="flex items-center justify-between p-5 bg-gray-50/50 border border-gray-100 rounded-2xl hover:bg-white transition-all shadow-sm">
      <div className="flex-grow pr-4">
        <p className="text-sm font-black text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 font-medium mt-1">{description}</p>
      </div>
      <button
        onClick={onToggle}
        className={`w-14 h-8 rounded-full relative transition-all duration-300 ${active ? 'bg-green-600' : 'bg-gray-200'}`}
      >
        <div className={`absolute top-1 left-1 bg-white w-6 h-6 rounded-full shadow-md transition-all duration-300 ${active ? 'translate-x-6' : 'translate-x-0'}`} />
      </button>
    </div>
  )
}

function ReminderCard({ type, text, time, icon }) {
  return (
    <div className="flex items-start gap-5 p-6 bg-gray-50/50 border border-gray-100 rounded-3xl hover:border-green-200 transition-all hover:translate-y-[-2px] hover:shadow-lg hover:shadow-green-100/50">
      <div className={`mt-1 p-3 rounded-2xl shadow-xl ${type === "urgent" ? "bg-amber-50 text-amber-500 shadow-amber-100 border border-amber-100" :
          type === "appointment" ? "bg-blue-50 text-blue-500 shadow-blue-100 border border-blue-100" :
            type === "info" ? "bg-gray-50 text-gray-400 shadow-gray-100 border border-gray-100" :
              "bg-green-50 text-green-500 shadow-green-100 border border-green-100"
        }`}>
        {icon}
      </div>
      <div>
        <p className="text-[15px] font-black text-gray-900 tracking-tight">{text}</p>
        <div className="flex items-center gap-2 mt-2">
          <Bell size={12} className="text-gray-400" />
          <span className="text-[10px] font-black uppercase tracking-[0.1em] text-gray-500">{time}</span>
        </div>
      </div>
    </div>
  )
}
