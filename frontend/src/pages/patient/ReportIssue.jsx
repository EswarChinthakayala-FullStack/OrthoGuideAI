import { AlertTriangle, FileText, Send, Camera, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { reportIssue, getPatientIssues } from "../../api"
import { toast } from "sonner"

export default function ReportIssue({ user }) {
  const [issueType, setIssueType] = useState("Lost/Broken Aligner Tray")
  const [description, setDescription] = useState("")
  const [status, setStatus] = useState("idle") // idle, loading, success, error
  const [pastIssuesCount, setPastIssuesCount] = useState(0)
  const [loadingIssues, setLoadingIssues] = useState(true)

  useEffect(() => {
    const fetchPastIssues = async () => {
      if (!user?.user_id && !user?.id) return;
      try {
        const res = await getPatientIssues(user.user_id || user.id);
        setPastIssuesCount(res.data?.length || 0);
      } catch (err) {
        console.error("Failed to fetch past issues:", err);
      } finally {
        setLoadingIssues(false);
      }
    };
    fetchPastIssues();
  }, [user]);

  if (!user) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!description.trim()) return

    setStatus("loading")
    try {
      await reportIssue({
        patient_id: user.user_id || user.id,
        issue_type: issueType,
        description: description,
        photo_url: ""
      })
      setStatus("success")
      setDescription("")
      setPastIssuesCount(prev => prev + 1)
      toast.success("Issue submitted successfully!")
    } catch (err) {
      console.error(err)
      setStatus("error")
      toast.error("Failed to submit issue")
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
        <h1 className="text-3xl font-black text-gray-900 leading-tight tracking-tight">Report an Issue</h1>
        <p className="text-gray-500 text-sm font-medium mt-1">Let us know if you are experiencing pain, lost an aligner, or broke an attachment.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl shadow-slate-200/50 p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
            <AlertTriangle size={200} />
          </div>

          <form className="space-y-6 relative z-10" onSubmit={handleSubmit}>
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Issue Category</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full p-4 bg-gray-50/50 border border-gray-200 rounded-2xl text-sm font-bold focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500/50 transition-all cursor-pointer"
              >
                <option>Lost/Broken Aligner Tray</option>
                <option>Severe Pain or Discomfort</option>
                <option>Broken Attachment/Button</option>
                <option>Aligner Doesn't Fit Properly</option>
                <option>Other Technical Issue</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Description</label>
              <textarea
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="What happened and when? The more detail, the faster we can help."
                className="w-full p-5 bg-gray-50/50 border border-gray-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500/50 transition-all placeholder:text-gray-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Visual Evidence (Optional)</label>
              <div className="group border-3 border-dashed border-gray-100 hover:border-green-200 rounded-3xl p-10 flex flex-col items-center justify-center text-gray-400 bg-gray-50/30 hover:bg-green-50/30 transition-all cursor-pointer">
                <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm group-hover:scale-110 transition-transform mb-4">
                  <Camera size={32} className="text-gray-300 group-hover:text-green-500 transition-colors" />
                </div>
                <span className="text-sm font-bold text-gray-600">Click to upload photo</span>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mt-2">PNG, JPG up to 10MB</span>
              </div>
            </div>

            {status === "success" && (
              <div className="p-4 bg-green-50/80 backdrop-blur-sm text-green-700 text-sm font-bold rounded-2xl border border-green-200/50 flex items-center gap-3">
                <CheckCircle size={18} /> Issue submitted! We'll be in touch.
              </div>
            )}

            {status === "error" && (
              <div className="p-4 bg-red-50/80 backdrop-blur-sm text-red-700 text-sm font-bold rounded-2xl border border-red-200/50 flex items-center gap-3">
                <AlertTriangle size={18} /> Submission failed. Please try again.
              </div>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className={`w-full bg-slate-900 hover:bg-slate-800 text-white font-black px-10 py-4.5 rounded-2xl text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-slate-200 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-3 ${status === "loading" ? "opacity-70 pointer-events-none" : ""}`}
            >
              {status === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {status === "loading" ? "Submitting Report..." : "Submit Formal Report"}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl p-8 text-white shadow-xl shadow-orange-100">
            <h3 className="text-sm font-black flex items-center gap-2 mb-4 uppercase tracking-widest">
              <AlertTriangle size={20} /> Urgent Medical Care
            </h3>
            <p className="text-xs leading-relaxed font-bold opacity-90">
              If you are experiencing severe pain, bleeding, or a medical emergency, do not wait for a response here.
            </p>
            <div className="mt-6 pt-6 border-t border-white/20">
              <p className="text-[10px] uppercase font-black tracking-widest opacity-70 mb-2">Clinic Emergency Line</p>
              <p className="text-2xl font-black">+91 98765 43210</p>
            </div>
          </div>

          <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl p-8 shadow-xl shadow-slate-200/50">
            <h3 className="text-sm font-black text-gray-900 mb-4 uppercase tracking-widest">Resolution Process</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-medium mb-6">
              Your clinician will review this report within 24 hours. They may contact you to schedule an emergency visit or send you instructions via the app.
            </p>
            <button className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-green-600 hover:text-green-700 transition-colors">
              <div className="p-2 bg-green-50 rounded-lg"><FileText size={16} /></div>
              {loadingIssues ? "Loading..." : `View Past Reports (${pastIssuesCount})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CheckCircle({ size }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}
