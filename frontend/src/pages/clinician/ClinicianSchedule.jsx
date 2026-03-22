import { Calendar as CalendarIcon, Clock, Plus, X, Loader2, Video, Edit } from "lucide-react"
import { useClinicianData } from "@/hooks/useDashboardData"
import { useState } from "react"
import { toast } from "sonner"
import { clinicianAddSchedule, rescheduleAppointment } from "@/api"

export default function ClinicianSchedule({ user }) {
  const clinicianId = user?.clinician_id || user?.user_id;
  const { schedule, patients, loading, refresh } = useClinicianData(clinicianId);
  const [showAddModal, setShowAddModal] = useState(false)
  const [showRescheduleModal, setShowRescheduleModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [newAppt, setNewAppt] = useState({
    patient_id: "",
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: "10:00",
    appointment_type: "Checkup"
  })
  const [rescheduleData, setRescheduleData] = useState({
    date: "",
    time: ""
  })

  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (!newAppt.patient_id) {
      toast.error("Please select a patient");
      return;
    }

    setIsSubmitting(true);
    try {
      await clinicianAddSchedule({ clinician_id: clinicianId, ...newAppt });
      toast.success("Appointment scheduled!");
      setShowAddModal(false);
      setNewAppt({
        patient_id: "",
        appointment_date: new Date().toISOString().split('T')[0],
        appointment_time: "10:00",
        appointment_type: "Checkup"
      });
      if (refresh) refresh();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to schedule");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRescheduleClick = (apt) => {
    setSelectedAppointment(apt);
    setRescheduleData({
      date: apt.appointment_date || "",
      time: apt.appointment_time || ""
    });
    setShowRescheduleModal(true);
  }

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    setIsSubmitting(true);
    try {
      await rescheduleAppointment({
        appointment_id: selectedAppointment.id || selectedAppointment.appointment_id,
        date: rescheduleData.date,
        time: rescheduleData.time
      });
      toast.success("Appointment rescheduled!");
      setShowRescheduleModal(false);
      setSelectedAppointment(null);
      if (refresh) refresh();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to reschedule");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!user) return null

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-green-600 w-8 h-8" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Schedule & Appointments</h1>
          <p className="text-gray-500 text-sm mt-1">Your schedule for {todayStr}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 shadow-lg shadow-green-500/20"
        >
          <Plus size={18} /> New Appointment
        </button>
      </div>

      {/* Schedule List */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {!schedule || schedule.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-16 h-16 bg-gray-100 text-gray-300 rounded-2xl flex items-center justify-center mb-4">
              <CalendarIcon size={32} />
            </div>
            <p className="text-gray-500 font-medium">No appointments scheduled today</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-3 text-green-600 text-sm font-medium hover:underline flex items-center gap-1"
            >
              <Plus size={14} /> Add your first appointment
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {schedule.map((apt, i) => (
              <div key={i} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center bg-green-50 text-green-700 px-4 py-2 rounded-xl min-w-[80px]">
                    <span className="text-xs font-medium opacity-60">Time</span>
                    <span className="text-sm font-bold">{apt.appointment_time}</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{apt.patient_name}</h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        <Clock size={12} /> {apt.appointment_type}
                      </span>
                      <span className={`text-xs font-medium px-2 py-1 rounded ${apt.status === "scheduled" ? "bg-blue-50 text-blue-700" : "bg-green-50 text-green-700"
                        }`}>
                        {apt.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 sm:ml-auto">
                  <button
                    onClick={() => handleRescheduleClick(apt)}
                    className="px-3 py-2 text-xs font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Edit size={14} /> Reschedule
                  </button>
                  <button className="px-3 py-2 bg-green-50 text-green-700 hover:bg-green-100 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                    <Video size={14} /> Start
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Appointment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <CalendarIcon size={20} className="text-green-600" /> New Appointment
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSchedule} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Select Patient *</label>
                <select
                  required
                  value={newAppt.patient_id}
                  onChange={(e) => setNewAppt({ ...newAppt, patient_id: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                >
                  <option value="">Choose a patient...</option>
                  {(patients || []).map(p => (
                    <option key={p.patient_id} value={p.patient_id}>{p.name} ({p.patient_id})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Date *</label>
                  <input
                    type="date"
                    required
                    value={newAppt.appointment_date}
                    onChange={(e) => setNewAppt({ ...newAppt, appointment_date: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Time *</label>
                  <input
                    type="time"
                    required
                    value={newAppt.appointment_time}
                    onChange={(e) => setNewAppt({ ...newAppt, appointment_time: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Type</label>
                <select
                  value={newAppt.appointment_type}
                  onChange={(e) => setNewAppt({ ...newAppt, appointment_type: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                >
                  <option>Checkup</option>
                  <option>Emergency</option>
                  <option>Consultation</option>
                  <option>Procedure</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowRescheduleModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <CalendarIcon size={20} className="text-green-600" /> Reschedule Appointment
              </h3>
              <button onClick={() => setShowRescheduleModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReschedule} className="p-5 space-y-4">
              <div className="bg-gray-50 p-3 rounded-xl">
                <p className="text-xs font-medium text-gray-500 uppercase">Patient</p>
                <p className="text-sm font-bold text-gray-900">{selectedAppointment?.patient_name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">New Date *</label>
                  <input
                    type="date"
                    required
                    value={rescheduleData.date}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">New Time *</label>
                  <input
                    type="time"
                    required
                    value={rescheduleData.time}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, time: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowRescheduleModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Edit size={16} />}
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
