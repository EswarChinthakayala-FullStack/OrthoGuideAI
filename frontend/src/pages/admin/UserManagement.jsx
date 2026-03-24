import { Search, Filter, Shield, User, Activity, Edit2, Key, Loader2, Download, UserPlus, Trash2, Server, BarChart3 } from "lucide-react"
import { useAdminData } from "@/hooks/useDashboardData"
import { useState, useEffect } from "react"
import { adminDeleteUser, adminUpdateUser, adminResetPassword, getAnalyticsOverview, adminCreateUser } from "@/api"
import StatCard from "@/components/admin/StatCard"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function UserManagement({ user }) {
  const { users: usersList, loading, refresh } = useAdminData();
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");

  // Action states
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUpdatePasswordDialogOpen, setIsUpdatePasswordDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [manualPassword, setManualPassword] = useState("");
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await getAnalyticsOverview();
        setAnalytics(res.data);
      } catch (err) {
        console.error("Failed to load analytics", err);
      }
    };
    fetchAnalytics();
  }, []);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    status: ""
  });

  // New User form state
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    id: "",
    name: "",
    email: "",
    phone_number: "",
    role: "patient",
    role_type: "Assistant"
  });

  if (!user) return null

  if (loading) {
    return <div className="min-h-[400px] flex items-center justify-center"><Loader2 className="animate-spin text-gray-800" size={32} /></div>
  }

  const filteredUsers = (usersList || []).filter(u => {
    const matchesSearch =
      !searchTerm ||
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id?.toLowerCase().includes(searchTerm.toLowerCase());

    let matchesRole = true;
    if (roleFilter !== "All Roles") {
      const normalizedRoleFilter = roleFilter === "Patients" ? "patient" : roleFilter === "Clinicians" ? "clinician" : "admin";
      matchesRole = u.role?.toLowerCase() === normalizedRoleFilter;
    }

    return matchesSearch && matchesRole;
  });

  const handleEditClick = (u) => {
    setSelectedUser(u);
    setEditForm({
      name: u.name || "",
      email: u.email || "",
      status: u.status || "Active"
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateUser = async () => {
    setIsActionLoading(true);
    try {
      await adminUpdateUser({
        id: selectedUser.id,
        role: selectedUser.role,
        ...editForm
      });
      toast.success(`${selectedUser.role} updated successfully`);
      setIsEditDialogOpen(false);
      refresh();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to update user");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCreateUser = async () => {
    if (!newUserForm.id || !newUserForm.name || !newUserForm.email) {
      toast.error("Fixed fields (ID, Name, Email) are required");
      return;
    }
    setIsActionLoading(true);
    try {
      await adminCreateUser({ ...newUserForm, creator_name: user?.name || "System Admin" });
      toast.success(`${newUserForm.role} created successfully`);
      setIsAddUserDialogOpen(false);
      setNewUserForm({
        id: "",
        name: "",
        email: "",
        phone_number: "",
        role: "patient",
        role_type: "Assistant"
      });
      refresh();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || "Failed to create user");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setIsActionLoading(true);
    try {
      await adminDeleteUser(selectedUser.role, selectedUser.id);
      toast.success(`${selectedUser.name} deleted successfully`);
      setIsDeleteDialogOpen(false);
      refresh();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete user");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!manualPassword) {
      toast.error("Please enter a new password");
      return;
    }
    setIsActionLoading(true);
    try {
      const res = await adminResetPassword({
        id: selectedUser.id,
        role: selectedUser.role,
        new_password: manualPassword
      });
      toast.success(res.data.message);
      setIsUpdatePasswordDialogOpen(false);
      setManualPassword("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update password");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleExport = () => {
    try {
      const headers = ["ID", "Name", "Email", "Role", "Status", "Created At"];
      const rows = filteredUsers.map(u => [u.id, u.name, u.email, u.role, u.status, u.createdAt]);
      const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `orthoguide_users_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("User list exported successfully");
    } catch (err) {
      toast.error("Failed to export CSV");
    }
  };

  const handleNewUser = () => {
    setIsAddUserDialogOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-none">User Management</h1>
          <p className="text-gray-500 text-sm mt-2">Manage patients, clinicians, and administrative accounts.</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleExport}
            className="flex-grow sm:flex-none bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold px-5 py-2.5 rounded-md text-sm transition-colors shadow-sm flex items-center gap-2 justify-center"
          >
            <Download size={16} /> Export CSV
          </button>
          <button
            onClick={handleNewUser}
            className="flex-grow sm:flex-none bg-gray-800 hover:bg-gray-900 text-white font-semibold px-5 py-2.5 rounded-md text-sm transition-colors shadow-sm flex items-center gap-2 justify-center"
          >
            <UserPlus size={16} /> + New User
          </button>
        </div>
      </div>

      {/* Quick Stats Headers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total Users"
          value={analytics?.total_users.toString() || usersList.length.toString()}
          icon={<User size={20} />}
          active
        />
        <StatCard
          title="Active Patients"
          value={analytics?.total_patients.toString() || usersList.filter(u => u.role === 'patient').length.toString()}
          icon={<Shield size={20} />}
        />
        <StatCard
          title="Clinicians"
          value={analytics?.total_clinicians.toString() || usersList.filter(u => u.role === 'clinician').length.toString()}
          icon={<Activity size={20} />}
        />

      </div>

      <div className="bg-white border border-gray-200 rounded-md shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row items-center gap-4 bg-gray-50/50">
          <div className="relative w-full md:w-auto flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search by name, ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-500/20 focus:border-gray-500 transition-colors"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="flex-grow md:flex-none text-sm font-medium text-gray-700 bg-white border border-gray-200 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors focus:outline-none"
            >
              <option>All Roles</option>
              <option>Patients</option>
              <option>Clinicians</option>
              <option>Admins</option>
            </select>
            <button
              onClick={() => {
                refresh();
                toast.success("User list refreshed and filters applied");
              }}
              className="flex items-center justify-center gap-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 px-4 py-2 rounded-md hover:bg-gray-50 transition-colors shrink-0"
            >
              <Filter size={16} /> Filter
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">User Details</th>
                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest hidden sm:table-cell">Role</th>
                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest hidden md:table-cell">Created At</th>
                <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredUsers.map((u, i) => (
                <tr key={u.id || i} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4 flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${u.role === "admin" ? "bg-red-100 text-red-700" :
                        u.role === "clinician" ? "bg-blue-100 text-blue-700" :
                          "bg-green-100 text-green-700"
                      }`}>
                      {u.role === "admin" ? <Shield size={16} /> : u.role === "clinician" ? <Activity size={16} /> : <User size={16} />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <span className="text-sm font-semibold capitalize text-gray-700">{u.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${u.status === "Active" ? "bg-green-50 text-green-700 border border-green-100" :
                        u.status === "Inactive" ? "bg-gray-100 text-gray-600 border border-gray-200" :
                          "bg-red-50 text-red-700 border border-red-100"
                      }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell text-xs text-gray-500 font-medium">
                    {u.createdAt}
                  </td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleEditClick(u)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                      title="Edit User"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUser(u);
                        setIsUpdatePasswordDialogOpen(true);
                      }}
                      className="p-1.5 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors"
                      title="Update Password"
                    >
                      <Key size={16} />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedUser(u);
                        setIsDeleteDialogOpen(true);
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500 font-medium text-sm">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Make changes to the user's profile here. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">Name</Label>
              <Input
                id="name"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <Input
                id="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="col-span-3"
              />
            </div>
            {selectedUser?.role !== 'admin' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">Status</Label>
                <div className="col-span-3">
                  <Select
                    value={editForm.status}
                    onValueChange={(val) => setEditForm({ ...editForm, status: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleUpdateUser}
              className="bg-gray-800"
              disabled={isActionLoading}
            >
              {isActionLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user account
              <strong> {selectedUser?.name} </strong> and remove their data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isActionLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteConfirm();
              }}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
              disabled={isActionLoading}
            >
              {isActionLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Delete Account
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Update Password Dialog */}
      <Dialog open={isUpdatePasswordDialogOpen} onOpenChange={setIsUpdatePasswordDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <DialogHeader>
            <DialogTitle>Update User Password</DialogTitle>
            <DialogDescription>
              Enter a new password for <strong>{selectedUser?.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="new-password" className="text-right">Password</Label>
              <Input
                id="new-password"
                type="text"
                placeholder="Enter new password"
                value={manualPassword}
                onChange={(e) => setManualPassword(e.target.value)}
                className="col-span-3"
              />
            </div>
            <p className="text-xs text-gray-500 italic">This will update the password immediately. The user will need this new password to log in next time.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsUpdatePasswordDialogOpen(false);
              setManualPassword("");
            }}>Cancel</Button>
            <Button
              onClick={handleUpdatePassword}
              className="bg-orange-600 hover:bg-orange-700"
              disabled={isActionLoading}
            >
              {isActionLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add New User Dialog */}
      <Dialog open={isAddUserDialogOpen} onOpenChange={setIsAddUserDialogOpen}>
        <DialogContent className="sm:max-w-[425px] bg-white">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>
              Create a new user account here. Temporary password will be their phone number or '123456'.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="new-id" className="text-right">User ID</Label>
              <Input
                id="new-id"
                placeholder="e.g. PA005, CL003"
                value={newUserForm.id}
                onChange={(e) => setNewUserForm({ ...newUserForm, id: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="new-name" className="text-right">Name</Label>
              <Input
                id="new-name"
                value={newUserForm.name}
                onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="new-email" className="text-right">Email</Label>
              <Input
                id="new-email"
                type="email"
                value={newUserForm.email}
                onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="new-phone" className="text-right">Phone</Label>
              <Input
                id="new-phone"
                value={newUserForm.phone_number}
                onChange={(e) => setNewUserForm({ ...newUserForm, phone_number: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="new-role" className="text-right">Role</Label>
              <div className="col-span-3">
                <Select
                  value={newUserForm.role}
                  onValueChange={(val) => setNewUserForm({ ...newUserForm, role: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="patient">Patient</SelectItem>
                    <SelectItem value="clinician">Clinician</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {newUserForm.role === 'clinician' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role-type" className="text-right">Staff Type</Label>
                <div className="col-span-3">
                  <Select
                    value={newUserForm.role_type}
                    onValueChange={(val) => setNewUserForm({ ...newUserForm, role_type: val })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Assistant">Assistant</SelectItem>
                      <SelectItem value="Dentist">Dentist</SelectItem>
                      <SelectItem value="Receptionist">Receptionist</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddUserDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCreateUser}
              className="bg-green-700 hover:bg-green-800"
              disabled={isActionLoading}
            >
              {isActionLoading ? <Loader2 className="animate-spin mr-2" size={16} /> : null}
              Create User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
