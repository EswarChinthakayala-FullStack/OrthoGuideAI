import { Calendar, UserCheck, Video, CheckCircle, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { getPatientAppointments } from "../../api"
import { usePatientData } from "../../hooks/usePatientData"

export default function RegularCheckup({ user }) {
  const { profileData, loading: profileLoading } = usePatientData(user?.user_id || user?.id);
  const [appointments, setAppointments] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!user?.user_id && !user?.id) return;
      try {
        const res = await getPatientAppointments(user.user_id || user.id);
        setAppointments(res.data);
      } catch (err) {
        console.error("Failed to fetch appointments:", err);
        setError("Failed to load appointments");
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [user]);

  if (!user) return null;

  // Get next upcoming appointment
  const nextAppointment = appointments.upcoming?.[0];

  // Get clinic info from profile
  const clinicAddress = profileData?.clinic_address || "City Orthodontics, Suite 305";
  const doctorName = nextAppointment?.clinician_name || profileData?.doctor_name || "Your Doctor";

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 leading-none flex items-center gap-2">
          <Calendar className="text-green-600" size={24} /> Regular Checkups
        </h1>
        <p className="text-gray-500 text-sm mt-2">Manage your physical and virtual checkup schedule.</p>
      </div>

      {loading || profileLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-green-600 h-8 w-8" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
          {error}
        </div>
      ) : (
        <>
          {/* Next Appt */}
          {nextAppointment ? (
            <div className="bg-green-600 rounded-xl overflow-hidden shadow-sm flex flex-col md:flex-row items-center border border-green-700">
              <div className="p-8 md:w-2/3 text-white">
                <span className="inline-block px-3 py-1 bg-green-500 rounded-full text-xs font-bold tracking-widest uppercase mb-4 shadow-sm">Upcoming Visit</span>
                <h2 className="text-3xl font-bold leading-tight mb-2">
                  {new Date(nextAppointment.date).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}, {nextAppointment.time}
                </h2>
                <p className="text-green-100 flex items-center gap-2 mt-4">
                  <UserCheck size={18} />
                  {nextAppointment.type || 'In-person Checkup'} with {doctorName}
                </p>
              </div>
              <div className="bg-green-700 p-8 w-full md:w-1/3 flex flex-col items-center justify-center text-center">
                <p className="text-[10px] uppercase tracking-widest text-green-300 font-bold mb-2">Location</p>
                <p className="text-sm font-semibold text-white">{clinicAddress}</p>
                <button className="mt-6 w-full py-2 bg-white text-green-700 font-bold rounded-lg hover:bg-green-50 transition-colors shadow-sm">
                  Reschedule
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="text-lg font-bold text-blue-900 mb-2">No Upcoming Appointments</h3>
              <p className="text-sm text-blue-800">You don't have any scheduled appointments. Contact your clinician to schedule your next checkup.</p>
            </div>
          )}

          {/* Virtual Monitoring */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex flex-col md:flex-row items-center gap-6">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">
              <Video size={28} />
            </div>
            <div className="flex-grow">
              <h3 className="text-lg font-bold text-gray-900 mb-1">Submit Progress Photos</h3>
              <p className="text-sm text-gray-500">Your doctor requested a remote progress check. Please upload your current teeth alignment photos.</p>
            </div>
            <button className="bg-blue-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-sm whitespace-nowrap">
              Start Checkup
            </button>
          </div>

          {/* History */}
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100 uppercase tracking-widest">Past Checkups</h3>
            {appointments.past && appointments.past.length > 0 ? (
              <div className="space-y-4 text-sm">
                {appointments.past.map((apt, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="text-green-500" size={16} />
                      <span className="font-semibold text-gray-800">{apt.type || 'Checkup'}</span>
                    </div>
                    <span className="text-gray-500 font-medium">
                      {new Date(apt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No past appointments found.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
