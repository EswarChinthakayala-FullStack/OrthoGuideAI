import { User, Mail, Phone, MapPin, Building, Award, Edit, Save, X, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { getClinicianProfile, updateClinicianProfile } from "@/api"
import { toast } from "sonner"

export default function ClinicianProfile({ user }) {
  const [profileData, setProfileData] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone_number: "",
    role: "",
    specialization: "Orthodontics",
    clinic_name: "City Orthodontics",
    location: "",
    license_number: ""
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getClinicianProfile(user.user_id)
        setProfileData(res.data)
        setFormData({
          name: res.data.name || "",
          email: res.data.email || "",
          phone_number: res.data.phone_number || "",
          role: res.data.role || "Clinician",
          specialization: res.data.specialization || "Orthodontics",
          clinic_name: "City Orthodontics",
          location: res.data.clinic_address || "",
          license_number: res.data.license_number || ""
        })
      } catch (err) {
        console.error(err)
        toast.error("Failed to load profile")
      } finally {
        setLoading(false)
      }
    }
    if (user) fetchProfile()
  }, [user])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await updateClinicianProfile({
        clinician_id: user.user_id,
        name: formData.name,
        email: formData.email,
        phone_number: formData.phone_number,
        role: formData.role,
        specialization: formData.specialization,
        clinic_address: formData.location,
        license_number: formData.license_number
      })
      setProfileData({ ...profileData, ...formData })
      setIsEditing(false)
      toast.success("Profile updated successfully")
    } catch (err) {
      toast.error("Failed to update profile")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="animate-spin text-green-600 w-8 h-8" />
      </div>
    )
  }

  if (!profileData) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Doctor Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your professional details and clinic info.</p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2"
          >
            <Edit size={16} /> Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2"
            >
              <X size={16} /> Cancel
            </button>
            <button
              onClick={handleSave}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2"
            >
              <Save size={16} /> Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Profile Header Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 bg-green-600 text-white rounded-2xl flex items-center justify-center text-3xl font-bold shadow-lg">
            {profileData.name?.charAt(0) || "D"}
          </div>
          <div className="text-center sm:text-left flex-1">
            <h2 className="text-2xl font-bold text-gray-900">Dr. {profileData.name}</h2>
            <p className="text-sm text-gray-500 font-medium mt-1">
              {profileData.role || "Orthodontist"} <span className="text-gray-300 mx-2">|</span>
              <span className="font-mono text-green-600">{profileData.clinician_id || user.user_id}</span>
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
              <span className="text-xs font-medium text-green-700 bg-green-50 px-3 py-1 rounded-lg">
                Verified Provider
              </span>
              <span className="text-xs font-medium text-blue-700 bg-blue-50 px-3 py-1 rounded-lg">
                Clinic Admin
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Details */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
            <User size={18} className="text-green-600" /> Professional Details
          </h3>
          <div className="space-y-4">
            <EditField
              isEditing={isEditing}
              label="Full Name"
              value={formData.name}
              icon={<User size={16} />}
              onChange={(v) => setFormData({ ...formData, name: v })}
            />
            <EditField
              isEditing={isEditing}
              label="Email Address"
              value={formData.email}
              icon={<Mail size={16} />}
              onChange={(v) => setFormData({ ...formData, email: v })}
            />
            <EditField
              isEditing={isEditing}
              label="Phone Number"
              value={formData.phone_number}
              icon={<Phone size={16} />}
              onChange={(v) => setFormData({ ...formData, phone_number: v })}
            />
            <EditField
              isEditing={isEditing}
              label="Specialization"
              value={formData.specialization}
              icon={<Award size={16} />}
              onChange={(v) => setFormData({ ...formData, specialization: v })}
            />
          </div>
        </div>

        {/* Clinic Info */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2">
            <Building size={18} className="text-green-600" /> Practice Info
          </h3>
          <div className="space-y-4">
            <EditField
              isEditing={isEditing}
              label="Practice Name"
              value={formData.clinic_name}
              icon={<Building size={16} />}
              onChange={(v) => setFormData({ ...formData, clinic_name: v })}
            />
            <EditField
              isEditing={isEditing}
              label="Primary Location"
              value={formData.location}
              icon={<MapPin size={16} />}
              onChange={(v) => setFormData({ ...formData, location: v })}
            />
            <EditField
              isEditing={isEditing}
              label="License Number"
              value={formData.license_number}
              icon={<Award size={16} />}
              onChange={(v) => setFormData({ ...formData, license_number: v })}
            />
            <div className="pt-2">
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">Clinic Status</p>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-gray-800">Operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function EditField({ isEditing, label, value, icon, onChange }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-green-600 mt-0.5">{icon}</div>
      <div className="flex-1">
        <p className="text-xs font-medium text-gray-500 uppercase mb-1">{label}</p>
        {isEditing ? (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
          />
        ) : (
          <p className="text-sm font-semibold text-gray-900">{value || "Not set"}</p>
        )}
      </div>
    </div>
  )
}
