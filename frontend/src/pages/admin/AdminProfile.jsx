import { useState } from "react"
import { Shield, Mail, Phone, Key, Edit, Server, Loader2 } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { updateAdminProfile } from "@/api"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function AdminProfile() {
  const { user, updateUserData } = useAuth()
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || ""
  })

  if (!user) return null

  const handleUpdate = async () => {
    setIsUpdating(true)
    try {
      const response = await updateAdminProfile({
        id: user.id,
        ...formData
      })
      updateUserData(response.data.user)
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
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 leading-none">System Administrator</h1>
        <p className="text-gray-500 text-sm mt-2">Manage your superuser profile and platform access controls.</p>
      </div>

      {/* Profile Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 bg-gray-800 text-white rounded-full flex items-center justify-center text-3xl font-bold shadow-md">
            {user.name?.charAt(0) || "A"}
          </div>
          <div className="flex-grow text-center sm:text-left">
            <h2 className="text-2xl font-bold text-gray-900">{user.name || "Admin User"}</h2>
            <p className="text-sm text-gray-500 mt-1">Super Admin · ID: <span className="font-mono text-gray-700">{user.id || "N/A"}</span></p>
            <span className="inline-flex items-center gap-1.5 mt-3 text-[10px] font-bold uppercase tracking-wider text-white bg-red-600 px-3 py-1.5 rounded-full shadow-sm">
              <Shield size={12} /> Root Access
            </span>
          </div>
          <button 
            onClick={() => setIsEditDialogOpen(true)}
            className="bg-gray-800 hover:bg-gray-900 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2 shadow-sm"
          >
            <Edit size={14} /> Edit Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-5 pb-3 border-b border-gray-50 flex items-center gap-2">
            <Shield size={16} className="text-gray-700" /> Account Identity
          </h3>
          <div className="space-y-4">
            <InfoRow label="Full Name" value={user.name || "Admin User"} icon={<Shield size={14}/>} color="gray" />
            <InfoRow label="Work Email" value={user.email || "admin@orthoguide.com"} icon={<Mail size={14}/>} color="gray" />
            <InfoRow label="Contact Phone" value={user.phone || "Not Set"} icon={<Phone size={14}/>} color="gray" />
            <InfoRow label="Role Type" value="System Administrator" icon={<Key size={14}/>} color="gray" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-5 pb-3 border-b border-gray-50 flex items-center gap-2">
            <Server size={16} className="text-gray-700" /> Session Information
          </h3>
          <div className="space-y-4">
            <InfoRow label="Account Status" value="Active / Verified" icon={<Server size={14}/>} color="green" />
            <InfoRow label="User ID" value={user.id} icon={<Server size={14}/>} color="gray" />
            <InfoRow label="Access Level" value="Level 10 (Full System)" icon={<Server size={14}/>} color="gray" />
            <InfoRow label="Environmental Guard" value="Enabled" icon={<Shield size={14}/>} color="gray" />
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <DialogHeader>
            <DialogTitle>Edit Admin Profile</DialogTitle>
            <DialogDescription>
              Update your administrative contact details.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button 
                onClick={handleUpdate} 
                className="bg-gray-800" 
                disabled={isUpdating}
            >
              {isUpdating ? <Loader2 className="animate-spin mr-2" size={16}/> : null}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function InfoRow({ icon, label, value, color="green" }) {
  const colorMap = {
    gray: "text-gray-500",
    green: "text-green-600",
    red: "text-red-500"
  }
  
  return (
    <div className="flex items-start gap-3 text-left">
      <div className={`mt-0.5 ${colorMap[color] || "text-gray-500"}`}>{icon}</div>
      <div className="flex-grow">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value}</p>
      </div>
    </div>
  )
}
