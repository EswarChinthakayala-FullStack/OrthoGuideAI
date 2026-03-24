import { User, Mail, Phone, MapPin, Calendar, Shield, Edit, Loader2, X } from "lucide-react"
import { usePatientData } from "../../hooks/usePatientData"
import { useState, useEffect } from "react"
import { updatePatientProfile } from "@/api"
import { toast } from "sonner"
import { useAuth } from "@/hooks/useAuth"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function PatientProfile({ user }) {
  const { profileData, loading, error, refresh } = usePatientData(user?.user_id || user?.id);
  const { updateUserData } = useAuth()
  
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: ""
  })

  // Synchronize form data when profileData changes
  useEffect(() => {
    if (profileData) {
      setFormData({
        name: profileData.name || "",
        email: profileData.email || "",
        phone_number: profileData.phone || ""
      })
    }
  }, [profileData])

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
        <button className="text-green-600 hover:underline font-semibold" onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  const handleUpdate = async () => {
    setIsUpdating(true)
    try {
      const response = await updatePatientProfile({
        patient_id: user?.user_id || user?.id,
        ...formData
      })
      
      // Update local state and auth context if needed
      if (refresh) await refresh();
      if (updateUserData) updateUserData({ ...user, ...formData });
      
      toast.success("Profile updated successfully")
      setIsEditDialogOpen(false)
    } catch (err) {
      console.error(err)
      toast.error(err.response?.data?.error || "Failed to update profile")
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-up min-h-screen relative">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-50/50 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/30 blur-[100px]"></div>
      </div>

      <div>
        <h1 className="text-3xl font-semibold text-gray-900 leading-tight tracking-tight">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your personal and clinical details.</p>
      </div>

      {/* Profile Header */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-md p-8 shadow-xl shadow-slate-200/50">
        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="w-28 h-28 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-md flex items-center justify-center text-4xl font-semibold shadow-xl shadow-green-200 rotate-3 hover:rotate-0 transition-transform cursor-default">
            {profileData.name?.charAt(0) || "P"}
          </div>
          <div className="flex-grow text-center sm:text-left">
            <h2 className="text-3xl font-semibold text-gray-900 mb-1">{profileData.name}</h2>
            <p className="text-sm text-gray-500 font-medium">Patient ID: <span className="font-mono text-green-600 font-semibold">{profileData.patient_id}</span></p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
              <span className={`inline-flex text-[10px] font-semibold uppercase tracking-widest px-4 py-2 rounded-full ${profileData.is_active ? 'text-green-700 bg-green-50 border border-green-100' : 'text-red-700 bg-red-50 border border-red-100'}`}>
                {profileData.is_active ? 'Active Treatment' : 'Inactive'}
              </span>
              <span className="inline-flex text-[10px] font-semibold uppercase tracking-widest text-blue-700 bg-blue-50 border border-blue-100 px-4 py-2 rounded-full">
                {profileData.treatment_stage}
              </span>
            </div>
          </div>
          <button 
            onClick={() => setIsEditDialogOpen(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold px-8 py-3.5 rounded-md text-sm transition-all flex items-center gap-2 shadow-xl hover:scale-105 active:scale-95"
          >
            <Edit size={16} /> Edit Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-md p-8 shadow-xl shadow-slate-200/50">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <User size={16} className="text-green-600" /> Personal Information
          </h3>
          <div className="space-y-6">
            <InfoRow label="Full Name" value={profileData.name} icon={<User size={14} />} />
            <InfoRow label="Email Address" value={profileData.email} icon={<Mail size={14} />} />
            <InfoRow label="Phone Number" value={profileData.phone} icon={<Phone size={14} />} />
            <InfoRow label="Current Location" value={profileData.address || "Not Set"} icon={<MapPin size={14} />} />
          </div>
        </div>

        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-md p-8 shadow-xl shadow-slate-200/50">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8 flex items-center gap-2">
            <Shield size={16} className="text-green-600" /> Clinical Status
          </h3>
          <div className="space-y-6">
            <InfoRow label="Assigned Doctor" value={profileData.doctor_name} icon={<User size={14} />} />
            <InfoRow label="Current Phase" value={profileData.treatment_stage} icon={<Calendar size={14} />} />
            <InfoRow label="Treatment Start" value={profileData.start_date} icon={<Calendar size={14} />} />
            <InfoRow label="Status" value={profileData.is_active ? "On Track" : "Inactive"} icon={<Shield size={14} />} />
          </div>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white [&>button]:hidden border-0 shadow-2xl rounded-2xl p-0 overflow-hidden">
          <DialogHeader className="p-6 bg-gradient-to-r from-green-600 to-green-700 text-white">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <Edit size={20} /> Update Personal Profile
              </DialogTitle>
              <button onClick={() => setIsEditDialogOpen(false)} className="text-white/70 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <DialogDescription className="text-green-50/80 mt-1">
              Keep your contact information up to date for clinical follow-ups.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Full Name</label>
              <div className="relative group">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:bg-white focus:border-green-500 transition-all font-medium text-gray-900"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Email Address (Locked)</label>
              <div className="relative group">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  readOnly
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-100 border border-transparent rounded-xl text-sm focus:outline-none cursor-not-allowed font-medium text-gray-500"
                  title="Email cannot be changed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Phone Number</label>
              <div className="relative group">
                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors" />
                <input
                  value={formData.phone_number}
                  onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                  className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:bg-white focus:border-green-500 transition-all font-medium text-gray-900"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="p-6 bg-gray-50/50 border-t border-gray-100 flex items-center justify-end gap-3 sm:flex-row">
            <button
              onClick={() => setIsEditDialogOpen(false)}
              className="px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors shadow-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleUpdate}
              disabled={isUpdating}
              className="px-8 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-lg shadow-green-500/25 disabled:opacity-50"
            >
              {isUpdating ? <Loader2 className="animate-spin" size={16}/> : <Shield size={16}/>}
              Save Profile Changes
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-start gap-4 p-2 hover:bg-white/50 rounded-md transition-colors">
      <div className="p-2 bg-green-50 text-green-600 rounded-md mt-0.5">{icon}</div>
      <div className="flex-grow">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-base font-semibold text-gray-900">{value || "Not Set"}</p>
      </div>
    </div>
  )
}
