import { AlertTriangle, FileText, Send, Loader2 } from "lucide-react"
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
        <h1 className="text-3xl font-semibold text-gray-900 leading-tight tracking-tight">Report an Issue</h1>
        <p className="text-gray-500 text-sm font-medium mt-1">Let us know if you are experiencing pain, lost an aligner, or broke an attachment.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-md shadow-2xl shadow-slate-200/50 p-8 relative overflow-hidden">
          <form className="space-y-6 relative z-10" onSubmit={handleSubmit}>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Issue Category</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full p-4 bg-gray-50/50 border border-gray-200 rounded-md text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500/50 transition-all cursor-pointer"
              >
                <option>Lost/Broken Aligner Tray</option>
                <option>Severe Pain or Discomfort</option>
                <option>Broken Attachment/Button</option>
                <option>Aligner Doesn't Fit Properly</option>
                <option>Other Technical Issue</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Description</label>
              <textarea
                rows="7"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                placeholder="What happened and when? The more detail, the faster we can help."
                className="w-full p-5 bg-gray-50/50 border border-gray-200 rounded-md text-sm font-medium focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500/50 transition-all placeholder:text-gray-400"
              />
            </div>

            {status === "success" && (
              <div className="p-4 bg-green-50/80 backdrop-blur-sm text-green-700 text-sm font-semibold rounded-md border border-green-200/50 flex items-center gap-3">
                <CheckCircle size={18} /> Issue submitted! We'll be in touch.
              </div>
            )}

            {status === "error" && (
              <div className="p-4 bg-red-50/80 backdrop-blur-sm text-red-700 text-sm font-semibold rounded-md border border-red-200/50 flex items-center gap-3">
                <AlertTriangle size={18} /> Submission failed. Please try again.
              </div>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className={`w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold px-10 py-5 rounded-md text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-slate-200 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 ${status === "loading" ? "opacity-70 pointer-events-none" : ""}`}
            >
              {status === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {status === "loading" ? "Submitting Report..." : "Submit Formal Report"}
            </button>
          </form>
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
