import { Bell, CheckCircle, AlertTriangle, Info, Clock, Loader2, Check } from "lucide-react"
import { useState, useEffect } from "react"
import { getSystemAlerts, getPatientNotifications, resolveSystemAlert, markNotificationRead } from "@/api"
import { toast } from "sonner"

export default function NotificationsPage({ user, role }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      if (role === "admin") {
        const res = await getSystemAlerts()
        setItems(res.data)
      } else {
        const res = await getPatientNotifications(user.user_id)
        setItems(res.data)
      }
    } catch (err) {
      console.error(err)
      toast.error("Failed to load notifications")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) fetchData()
  }, [user, role])

  const handleAction = async (id) => {
    try {
      if (role === "admin") {
        await resolveSystemAlert(id)
        toast.success("Alert marked as resolved")
      } else {
        await markNotificationRead(id)
      }
      fetchData()
    } catch (err) {
      toast.error("Action failed")
    }
  }

  const getIcon = (type) => {
    const t = type?.toLowerCase()
    if (t?.includes("urgent") || t?.includes("critical") || t?.includes("warning")) 
      return <AlertTriangle size={18} className="text-red-500" />
    if (t?.includes("success")) 
      return <CheckCircle size={18} className="text-green-500" />
    return <Info size={18} className="text-blue-500" />
  }

  if (loading) {
    return <div className="min-h-[400px] flex items-center justify-center"><Loader2 className="animate-spin text-gray-800" size={32} /></div>
  }

  const unreadCount = items.filter(n => role === "admin" ? n.status !== "Resolved" : !n.read).length

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{role === "admin" ? "System Alerts" : "Notifications"}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {role === "admin" 
              ? `There are ${unreadCount} pending system alerts.` 
              : `You have ${unreadCount} unread notifications.`}
          </p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-100">
          {items.length === 0 ? (
            <div className="p-10 text-center text-gray-500">No {role === "admin" ? "alerts" : "notifications"} found.</div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className={`p-5 flex items-start gap-4 transition-colors ${
                  (role === "admin" ? item.status !== "Resolved" : !item.read) ? "bg-green-50/20" : "hover:bg-gray-50"
                }`}
              >
                <div className="mt-0.5">
                  {getIcon(item.type)}
                </div>
                <div className="flex-grow">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className={`text-sm ${(role === "admin" ? item.status !== "Resolved" : !item.read) ? "font-bold text-gray-900" : "font-medium text-gray-700"}`}>
                        {role === "admin" ? `Issue: ${item.type}` : item.title}
                      </h3>
                      {role === "admin" && (
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-tighter">
                          Patient ID: {item.patient_id}
                        </p>
                      )}
                    </div>
                    {role === "admin" && item.status !== "Resolved" && (
                      <button 
                        onClick={() => handleAction(item.id)}
                        className="text-[10px] bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-2 rounded uppercase transition-colors flex items-center gap-1"
                      >
                        <Check size={10} /> Resolve
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">{item.message}</p>
                  <div className="flex items-center gap-1.5 mt-3">
                    <Clock size={12} className="text-gray-300" />
                    <span className="text-[11px] text-gray-400">{item.time}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
