import { Bell, CheckCircle, AlertTriangle, Info, Loader2, Calendar } from "lucide-react"
import { useState, useEffect } from "react"
import { getPatientNotifications, markNotificationRead, markAllNotificationsRead } from "../../api"
import { toast } from "sonner"

export default function PatientNotifications({ user }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    if (!user?.user_id && !user?.id) return;
    try {
      const res = await getPatientNotifications(user.user_id || user.id);
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, [user]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      toast.error("Failed to mark notification as read");
    }
  };

  const handleMarkAllRead = async () => {
    const userId = user.user_id || user.id;
    if (!userId) return;
    try {
      await markAllNotificationsRead({ user_id: userId, role: "patient" });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark all as read");
    }
  };

  if (!user) return null

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-6 animate-fade-up min-h-screen relative">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-50/50 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/30 blur-[100px]"></div>
      </div>

      <div className="flex justify-between items-center bg-white/50 backdrop-blur-md p-6 rounded-3xl border border-white/50 shadow-xl shadow-slate-200/50">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900 leading-tight tracking-tight">Notifications</h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            {unreadCount > 0 ? `You have ${unreadCount} unread alerts.` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button 
            onClick={handleMarkAllRead}
            className="text-sm font-semibold text-green-600 hover:text-green-800 uppercase tracking-widest px-6 py-2 bg-green-50 rounded-full border border-green-100 transition-all hover:scale-105 active:scale-95"
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl shadow-slate-200/50 overflow-hidden divide-y divide-gray-100">
        {loading ? (
          <div className="p-20 flex justify-center">
             <Loader2 className="animate-spin text-green-600 h-8 w-8" />
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((n) => (
            <div 
              key={n.id} 
              onClick={() => !n.is_read && handleMarkRead(n.id)}
              className={`p-6 flex items-start gap-6 transition-all cursor-pointer ${!n.is_read ? "bg-green-50/40 hover:bg-green-100/40" : "hover:bg-gray-50/50 opacity-70"}`}
            >
              <div className={`p-3 rounded-2xl ${
                n.type === "report_issue" ? "bg-red-50 text-red-500 border border-red-100" : 
                n.type === "appointment" ? "bg-blue-50 text-blue-500 border border-blue-100" : 
                "bg-green-50 text-green-500 border border-green-100"
              }`}>
                {n.type === "report_issue" ? <AlertTriangle size={20} /> : n.type === "appointment" ? <Calendar size={20} /> : <CheckCircle size={20} />}
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start mb-1">
                  <p className={`text-base ${!n.is_read ? "font-semibold text-gray-900" : "font-medium text-gray-500"}`}>
                    {n.type.replace('_', ' ').toUpperCase()}
                  </p>
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{n.created_at}</span>
                </div>
                <p className={`text-sm leading-relaxed ${!n.is_read ? "font-medium text-gray-700" : "font-normal text-gray-500"}`}>{n.message}</p>
              </div>
              {!n.is_read && (
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full mt-4 ring-4 ring-green-100 animate-pulse shrink-0" />
              )}
            </div>
          ))
        ) : (
          <div className="p-20 text-center text-gray-400 font-semibold uppercase tracking-widest">
             No notifications yet
          </div>
        )}
      </div>
    </div>
  )
}
