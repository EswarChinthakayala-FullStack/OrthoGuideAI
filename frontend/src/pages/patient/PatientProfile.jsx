import { User, Mail, Phone, MapPin, Calendar, Shield, Edit, Loader2 } from "lucide-react"
import { usePatientData } from "../../hooks/usePatientData"

export default function PatientProfile({ user }) {
  const { profileData, loading, error } = usePatientData(user?.user_id || user?.id);

  if (!user) return null

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-green-600" />
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center space-y-4">
        <p className="text-gray-500 font-medium text-lg">Failed to load profile details.</p>
        <button className="text-green-600 hover:underline font-bold" onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up min-h-screen relative">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-50/50 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/30 blur-[100px]"></div>
      </div>

      <div>
        <h1 className="text-3xl font-black text-gray-900 leading-tight tracking-tight">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your personal and clinical details.</p>
      </div>

      {/* Profile Header */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-xl shadow-slate-200/50">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="w-28 h-28 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-3xl flex items-center justify-center text-4xl font-black shadow-xl shadow-green-200 rotate-3 hover:rotate-0 transition-transform cursor-default">
            {profileData.name?.charAt(0) || "P"}
          </div>
          <div className="flex-grow text-center sm:text-left">
            <h2 className="text-3xl font-black text-gray-900 mb-1">{profileData.name}</h2>
            <p className="text-sm text-gray-500 font-medium">Patient ID: <span className="font-mono text-green-600 font-bold">{profileData.patient_id}</span></p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
              <span className={`inline-flex text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full ${profileData.is_active ? 'text-green-700 bg-green-50 border border-green-100' : 'text-red-700 bg-red-50 border border-red-100'}`}>
                {profileData.is_active ? 'Active Treatment' : 'Inactive'}
              </span>
               <span className="inline-flex text-[10px] font-black uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-100 px-4 py-2 rounded-full">
                {profileData.treatment_stage}
              </span>
            </div>
          </div>
          <button className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 py-3.5 rounded-2xl text-sm transition-all flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95">
            <Edit size={16} /> Edit Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-xl shadow-slate-200/50">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <User size={16} className="text-green-600" /> Personal Information
          </h3>
          <div className="space-y-6">
            <InfoRow label="Full Name" value={profileData.name} icon={<User size={14}/>} />
            <InfoRow label="Email Address" value={profileData.email} icon={<Mail size={14}/>} />
            <InfoRow label="Phone Number" value={profileData.phone} icon={<Phone size={14}/>} />
            <InfoRow label="Current Location" value={profileData.address || "New Delhi, India"} icon={<MapPin size={14}/>} />
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-xl shadow-slate-200/50">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <Shield size={16} className="text-green-600" /> Clinical Status
          </h3>
          <div className="space-y-6">
            <InfoRow label="Assigned Doctor" value={profileData.doctor_name} icon={<User size={14}/>} />
            <InfoRow label="Current Phase" value={profileData.treatment_stage} icon={<Calendar size={14}/>} />
            <InfoRow label="Treatment Start" value={profileData.start_date} icon={<Calendar size={14}/>} />
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
               <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Compliance Rate</p>
                  <p className="text-lg font-black text-gray-900">{profileData.compliance}%</p>
               </div>
               <div className="w-12 h-12 rounded-full border-4 border-green-500 border-t-transparent animate-spin ml-4 hover:animate-none transition-all duration-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-4 p-2 hover:bg-white/50 rounded-2xl transition-colors">
      <div className="p-2 bg-green-50 text-green-600 rounded-xl mt-0.5">{icon}</div>
      <div className="flex-grow">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-base font-bold text-gray-900">{value || "Not Set"}</p>
      </div>
    </div>
  )
}
