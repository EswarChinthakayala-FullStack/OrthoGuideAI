import { Search, MoreVertical, UserPlus, Loader2, X, Eye, Edit, Trash2, MessageSquare, User, Send } from "lucide-react"
import { useClinicianData } from "@/hooks/useDashboardData"
import { useState, useMemo } from "react"
import { toast } from "sonner"
import {
  clinicianAddPatient,
  getPatientProfileById,
  updatePatientTreatment,
  clinicianDeactivatePatient,
  sendMessageToPatient
} from "@/api"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"

export default function PatientsList({ user }) {
  const clinicianId = user?.clinician_id || user?.user_id;
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showAddModal, setShowAddModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPatientModal, setShowPatientModal] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientDetails, setPatientDetails] = useState(null)
  const [loadingPatient, setLoadingPatient] = useState(false)
  const [openPopover, setOpenPopover] = useState(null)

  // Edit Patient Modal State
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [editForm, setEditForm] = useState({
    stage: "",
    status: "on track",
    notes: ""
  })
  const [isEditing, setIsEditing] = useState(false)

  // Send Message Modal State
  const [showMessageModal, setShowMessageModal] = useState(false)
  const [messagingPatient, setMessagingPatient] = useState(null)
  const [messageText, setMessageText] = useState("")
  const [isSending, setIsSending] = useState(false)

  // Deactivate Modal State
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [deactivatingPatient, setDeactivatingPatient] = useState(null)
  const [isDeactivating, setIsDeactivating] = useState(false)

  const [newPatient, setNewPatient] = useState({
    patient_id: "",
    name: "",
    email: "",
    phone_number: "",
    treatment_stage: "Initial Consultation"
  })

  const { patients, loading, refresh } = useClinicianData(clinicianId);

  const filteredPatients = useMemo(() => {
    return (patients || []).filter(p => {
      const matchesSearch =
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.patient_id?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && p.is_active) ||
        (statusFilter === "inactive" && !p.is_active) ||
        (statusFilter === "urgent" && p.status === "critical");

      return matchesSearch && matchesStatus;
    });
  }, [patients, searchTerm, statusFilter]);

  if (!user) return null

  const handleAddPatient = async (e) => {
    e.preventDefault();
    if (!newPatient.patient_id || !newPatient.name) {
      toast.error("Please fill in required fields (ID and Name)");
      return;
    }

    setIsSubmitting(true);
    try {
      await clinicianAddPatient({ clinician_id: clinicianId, ...newPatient, creator_name: user?.name || "Your Clinician" });
      toast.success("Patient added successfully!");
      setShowAddModal(false);
      setNewPatient({ patient_id: "", name: "", email: "", phone_number: "", treatment_stage: "Pre-treatment" });
      if (refresh) refresh();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to add patient";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewProfile = async (patient) => {
    setLoadingPatient(true);
    setSelectedPatient(patient);
    setShowPatientModal(true);
    setOpenPopover(null);
    try {
      const res = await getPatientProfileById(patient.patient_id);
      setPatientDetails(res.data);
    } catch (err) {
      toast.error("Failed to load patient details");
    } finally {
      setLoadingPatient(false);
    }
  }

  // Open Edit Modal
  const handleEditClick = (patient) => {
    setEditingPatient(patient);
    setEditForm({
      stage: patient.treatment_stage || "Initial Consultation",
      status: patient.status || "on track",
      notes: ""
    });
    setShowEditModal(true);
    setOpenPopover(null);
  };

  // Save Edit
  const handleSaveEdit = async () => {
    if (!editingPatient) return;
    setIsEditing(true);
    try {
      await updatePatientTreatment({
        patient_id: editingPatient.patient_id,
        stage: editForm.stage,
        status: editForm.status,
        notes: editForm.notes,
        clinician_id: clinicianId
      });
      toast.success("Patient updated successfully!");
      setShowEditModal(false);
      setEditingPatient(null);
      if (refresh) refresh();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to update patient";
      toast.error(msg);
    } finally {
      setIsEditing(false);
    }
  };

  // Open Send Message Modal
  const handleMessageClick = (patient) => {
    setMessagingPatient(patient);
    setMessageText("");
    setShowMessageModal(true);
    setOpenPopover(null);
  };

  // Send Message
  const handleSendMessage = async () => {
    if (!messagingPatient || !messageText.trim()) return;
    setIsSending(true);
    try {
      await sendMessageToPatient({
        patient_id: messagingPatient.patient_id,
        message: messageText
      });
      toast.success("Message sent to patient!");
      setShowMessageModal(false);
      setMessagingPatient(null);
      setMessageText("");
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to send message";
      toast.error(msg);
    } finally {
      setIsSending(false);
    }
  };

  // Open Deactivate Modal
  const handleDeactivateClick = (patient) => {
    setDeactivatingPatient(patient);
    setShowDeactivateModal(true);
    setOpenPopover(null);
  };

  // Confirm Deactivate
  const handleConfirmDeactivate = async () => {
    if (!deactivatingPatient) return;
    setIsDeactivating(true);
    try {
      await clinicianDeactivatePatient({
        patient_id: deactivatingPatient.patient_id
      });
      toast.success("Patient deactivated successfully!");
      setShowDeactivateModal(false);
      setDeactivatingPatient(null);
      if (refresh) refresh();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to deactivate patient";
      toast.error(msg);
    } finally {
      setIsDeactivating(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-gray-900">My Patients</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all active patients assigned to your clinic.</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 shadow-lg shadow-green-500/20"
        >
          <UserPlus size={18} /> Add Patient
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search patients by name or ID..."
              className="w-full pl-10 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-gray-200 text-sm font-medium text-gray-700 px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 min-w-[160px]"
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive</option>
            <option value="urgent">Critical Attention</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Stage</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPatients.length > 0 ? (
                filteredPatients.map((p, i) => (
                  <tr key={p.patient_id || i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-semibold text-sm">
                          {p.name?.charAt(0) || "P"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{p.name || "Unknown"}</p>
                          <p className="text-xs text-gray-500 font-mono">{p.patient_id || p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 hidden md:table-cell">
                      <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded">
                        {p.treatment_stage || "Baseline"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${p.status === "critical" || p.status === "attention"
                          ? "bg-red-50 text-red-700"
                          : "bg-green-50 text-green-700"
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${p.status === 'critical' ? 'bg-red-500' : 'bg-green-500'}`} />
                        {p.status || (p.is_active ? "On Track" : "Inactive")}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleViewProfile(p)}
                          className="p-2 hover:bg-green-50 text-gray-400 hover:text-green-600 rounded-lg transition-colors"
                          title="View Profile"
                        >
                          <Eye size={18} />
                        </button>
                        <Popover open={openPopover === p.patient_id} onOpenChange={(open) => setOpenPopover(open ? p.patient_id : null)}>
                          <PopoverTrigger asChild>
                            <button
                              className="p-2 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg transition-colors"
                            >
                              <MoreVertical size={18} />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent className="w-48 p-1" align="end">
                            <button
                              onClick={() => handleMessageClick(p)}
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-md flex items-center gap-2"
                            >
                              <MessageSquare size={16} /> Send Message
                            </button>
                            <button
                              onClick={() => handleEditClick(p)}
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-md flex items-center gap-2"
                            >
                              <Edit size={16} /> Edit Patient
                            </button>
                            <button
                              onClick={() => handleDeactivateClick(p)}
                              className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 rounded-md flex items-center gap-2"
                            >
                              <Trash2 size={16} /> Deactivate
                            </button>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-gray-100 text-gray-300 rounded-full flex items-center justify-center mb-3">
                        <Search size={24} />
                      </div>
                      <p className="text-gray-500 font-medium">No patients found</p>
                      <button
                        onClick={() => { setSearchTerm(""); setStatusFilter("all") }}
                        className="mt-2 text-green-600 text-sm font-medium hover:underline"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Patient Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <UserPlus size={20} className="text-green-600" /> Add New Patient
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddPatient} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Patient ID *</label>
                  <input
                    required
                    value={newPatient.patient_id}
                    onChange={(e) => setNewPatient({ ...newPatient, patient_id: e.target.value })}
                    placeholder="P1001"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Name *</label>
                  <input
                    required
                    value={newPatient.name}
                    onChange={(e) => setNewPatient({ ...newPatient, name: e.target.value })}
                    placeholder="Full Name"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Email</label>
                <input
                  type="email"
                  value={newPatient.email}
                  onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                  placeholder="patient@example.com"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Phone</label>
                <input
                  value={newPatient.phone_number}
                  onChange={(e) => setNewPatient({ ...newPatient, phone_number: e.target.value })}
                  placeholder="+91 00000 00000"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase mb-1.5">Treatment Stage</label>
                <select
                  value={newPatient.treatment_stage}
                  onChange={(e) => setNewPatient({ ...newPatient, treatment_stage: e.target.value })}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                >
                  <option>Initial Consultation</option>
                  <option>Bonding/ First Trays</option>
                  <option>Alignment Phase</option>
                  <option>Bite Correction</option>
                  <option>Finishing & Detailing</option>
                  <option>Debonding & Retention</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-xl text-sm">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                  Add Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Patient Details Modal */}
      {showPatientModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { setShowPatientModal(false); setSelectedPatient(null); setPatientDetails(null); }}>
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <User size={20} className="text-green-600" /> Patient Details
              </h3>
              <button className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              {loadingPatient ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-green-600 w-8 h-8" />
                </div>
              ) : patientDetails ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                    <div className="w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center text-xl font-bold">
                      {patientDetails.name?.charAt(0) || "P"}
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">{patientDetails.name}</h4>
                      <p className="text-sm text-gray-500 font-mono">{patientDetails.patient_id}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-xs font-medium text-gray-500 uppercase">Stage</p>
                      <p className="text-sm font-semibold text-gray-900">{patientDetails.treatment_stage || "N/A"}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-xs font-medium text-gray-500 uppercase">Status</p>
                      <p className="text-sm font-semibold text-gray-900">{patientDetails.status || "Active"}</p>
                    </div>
                  </div>

                  {patientDetails.next_appointment && (
                    <div className="bg-green-50 p-3 rounded-xl border border-green-100">
                      <p className="text-xs font-medium text-green-600 uppercase">Next Appointment</p>
                      <p className="text-sm font-semibold text-gray-900">{patientDetails.next_appointment.date} at {patientDetails.next_appointment.time}</p>
                    </div>
                  )}

                  {patientDetails.latest_note && (
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-xs font-medium text-gray-500 uppercase">Latest Note</p>
                      <p className="text-sm text-gray-700">{patientDetails.latest_note}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-4">No patient details available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit size={20} className="text-green-600" /> Edit Patient
            </DialogTitle>
            <DialogDescription>
              Update treatment stage and status for {editingPatient?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Treatment Stage</label>
              <select
                value={editForm.stage}
                onChange={(e) => setEditForm({ ...editForm, stage: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <option>Initial Consultation</option>
                <option>Bonding/ First Trays</option>
                <option>Alignment Phase</option>
                <option>Bite Correction</option>
                <option>Finishing & Detailing</option>
                <option>Debonding & Retention</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20"
              >
                <option value="on track">On Track</option>
                <option value="attention">Needs Attention</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (optional)</label>
              <textarea
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                placeholder="Add notes about this update..."
                rows={3}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <button
              onClick={() => setShowEditModal(false)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={isEditing}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {isEditing ? <Loader2 size={16} className="animate-spin" /> : <Edit size={16} />}
              Save Changes
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Message Modal */}
      <Dialog open={showMessageModal} onOpenChange={setShowMessageModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare size={20} className="text-green-600" /> Send Message
            </DialogTitle>
            <DialogDescription>
              Send a message to {messagingPatient?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Type your message to the patient..."
                rows={4}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <button
              onClick={() => setShowMessageModal(false)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSendMessage}
              disabled={isSending || !messageText.trim()}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {isSending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Send Message
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deactivate Confirmation Modal */}
      <Dialog open={showDeactivateModal} onOpenChange={setShowDeactivateModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 size={20} /> Deactivate Patient
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to deactivate {deactivatingPatient?.name}? This action can be reversed later by an administrator.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="bg-red-50 border border-red-100 rounded-xl p-4">
              <p className="text-sm text-red-700">
                <strong>Patient ID:</strong> {deactivatingPatient?.patient_id}<br />
                <strong>Name:</strong> {deactivatingPatient?.name}
              </p>
            </div>
          </div>

          <DialogFooter>
            <button
              onClick={() => setShowDeactivateModal(false)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDeactivate}
              disabled={isDeactivating}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-50"
            >
              {isDeactivating ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              Deactivate Patient
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
