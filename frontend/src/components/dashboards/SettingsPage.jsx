import { useState, useEffect } from "react"
import { Bell, Lock, Save, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { getNotificationSettings, updateNotificationSettings } from "@/api"

export default function SettingsPage({ user, role }) {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Patient notification settings from database
  const [settings, setSettings] = useState({
    oral_hygiene: true,
    appliance_care: true,
    appointment: true
  })

  useEffect(() => {
    if (role === "patient" && user?.patient_id) {
      fetchNotificationSettings()
    } else {
      setLoading(false)
    }
  }, [role, user])

  const fetchNotificationSettings = async () => {
    try {
      const res = await getNotificationSettings(user.patient_id)
      if (res.data) {
        setSettings({
          oral_hygiene: res.data.oral_hygiene ?? true,
          appliance_care: res.data.appliance_care ?? true,
          appointment: res.data.appointment ?? true
        })
      }
    } catch (err) {
      console.error("Failed to load settings:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = (field) => {
    setSettings(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const handleSave = async () => {
    if (role !== "patient") return

    setSaving(true)
    try {
      await updateNotificationSettings({
        patient_id: user.patient_id,
        ...settings
      })
      toast.success("Settings saved successfully!")
    } catch (err) {
      toast.error("Failed to save settings")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="animate-spin text-green-600 w-8 h-8" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account preferences.</p>
      </div>

      {/* Patient Notification Settings - from Database */}
      {role === "patient" && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <Bell size={18} className="text-green-600" />
            <h3 className="text-sm font-semibold text-gray-700">Notification Preferences</h3>
          </div>
          <div className="space-y-4">
            <ToggleRow
              label="Oral Hygiene Reminders"
              description="Receive reminders for daily oral care routines."
              checked={settings.oral_hygiene}
              onChange={() => handleToggle('oral_hygiene')}
            />
            <ToggleRow
              label="Appliance Care Alerts"
              description="Get notified about appliance maintenance and cleaning."
              checked={settings.appliance_care}
              onChange={() => handleToggle('appliance_care')}
            />
            <ToggleRow
              label="Appointment Reminders"
              description="Receive notifications about upcoming appointments."
              checked={settings.appointment}
              onChange={() => handleToggle('appointment')}
            />
          </div>

          {/* Save Button for Patients */}
          <div className="flex justify-end mt-6 pt-4 border-t border-gray-100">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Security Settings */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Lock size={18} className="text-green-600" />
          <h3 className="text-sm font-semibold text-gray-700">Security</h3>
        </div>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="text-sm font-medium text-gray-900">Change Password</p>
              <p className="text-xs text-gray-400 mt-0.5">Update your account password.</p>
            </div>
            <button className="text-sm text-green-600 font-medium hover:text-green-700">Change</button>
          </div>
        </div>
      </div>

      {/* For Clinicians and Admins - Show appropriate message */}
      {(role === "clinician" || role === "admin") && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="text-center py-4">
            <p className="text-gray-500 text-sm">
              {role === "admin"
                ? "Admin settings are managed in the Clinic Settings page."
                : "Your notification preferences are managed by the clinic."}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={onChange}
        className={`w-11 h-6 rounded-full transition-colors relative ${checked ? "bg-green-500" : "bg-gray-300"
          }`}
      >
        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? "left-5.5" : "left-0.5"
          }`} />
      </button>
    </div>
  )
}
