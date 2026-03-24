import { Camera, Image, CheckCircle, Loader2, ArrowLeft, Upload } from "lucide-react"
import { useState } from "react"
import { reportIssue } from "../../api"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"

export default function ProgressCheck({ user }) {
  const navigate = useNavigate()
  const [photo, setPhoto] = useState(null)
  const [status, setStatus] = useState("idle") // idle, loading, success, error
  const [description, setDescription] = useState("")

  if (!user) return null

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setPhoto(URL.createObjectURL(file))
      toast.success("Photo captured successfully!")
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!photo) {
      toast.error("Please provide at least one photo of your teeth.")
      return
    }

    setStatus("loading")
    try {
      await reportIssue({
        patient_id: user.user_id || user.id,
        issue_type: "Progress Check",
        description: description || "Routine virtual progress check images submitted.",
        photo_url: "mock_image_url_placeholder" // In a real app, you'd upload to S3 first
      })
      setStatus("success")
      toast.success("Progress photos submitted! Your doctor will review them soon.")
    } catch (err) {
      console.error(err)
      setStatus("error")
      toast.error("Failed to submit progress check.")
    }
  }

  return (
    <div className="space-y-6 animate-fade-up max-w-6xl mx-auto min-h-screen pb-20">
      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-50/50 blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-green-50/30 blur-[100px]"></div>
      </div>

      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors uppercase tracking-widest"
      >
        <ArrowLeft size={14} /> Back to Dashboard
      </button>

      <div>
        <h1 className="text-3xl font-semibold text-gray-900 leading-tight tracking-tight flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-md text-blue-600"><Camera size={28} /></div>
          Virtual Progress Check
        </h1>
        <p className="text-gray-500 text-sm font-medium mt-2">Submit your alignment photos to help your doctor monitor the treatment progress remotely.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-md shadow-2xl shadow-slate-200/50 p-8 relative overflow-hidden">
            <form className="space-y-8" onSubmit={handleSubmit}>
              <div className="space-y-4">
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Capture Frontal View</label>
                {!photo ? (
                  <div className="group relative border-2 border-dashed border-gray-100 hover:border-blue-200 rounded-md p-16 flex flex-col items-center justify-center text-gray-400 bg-gray-50/30 hover:bg-blue-50/30 transition-all cursor-pointer">
                    <input 
                      type="file" 
                      accept="image/*" 
                      capture="environment" 
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10" 
                    />
                    <div className="p-4 bg-white border border-gray-100 rounded-md shadow-sm group-hover:scale-110 transition-transform mb-4">
                      <Camera size={32} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <span className="text-sm font-semibold text-gray-600">Click to capture / upload</span>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mt-2">Smile naturally with teeth together</span>
                  </div>
                ) : (
                  <div className="relative group">
                    <img 
                      src={photo} 
                      alt="Progress" 
                      className="w-full h-[400px] object-cover rounded-md border border-white shadow-xl" 
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-md flex items-center justify-center gap-4 backdrop-blur-sm">
                       <label className="p-4 bg-white rounded-full cursor-pointer shadow-xl hover:scale-110 transition-transform">
                          <Upload size={24} className="text-blue-600" />
                          <input type="file" className="hidden" onChange={handleFileChange} />
                       </label>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">Additional Notes (Optional)</label>
                <textarea
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us if anything feels unusual or tight..."
                  className="w-full p-5 bg-gray-50/50 border border-gray-200 rounded-md text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all"
                />
              </div>

              {status === "success" ? (
                 <div className="bg-green-50 text-green-700 p-6 rounded-md flex items-center gap-4 animate-fade-up">
                    <div className="p-2 bg-green-100 rounded-md"><CheckCircle size={20} /></div>
                   <div className="text-sm">
                      <p className="font-semibold text-green-900">Success!</p>
                      <p className="opacity-80">Your photos have been sent to your doctor.</p>
                   </div>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className={`w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold px-10 py-5 rounded-md text-[10px] uppercase tracking-[0.2em] transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 active:scale-[0.98] ${status === "loading" ? "opacity-70 pointer-events-none" : ""}`}
                >
                  {status === "loading" ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {status === "loading" ? "Submitting Photos..." : "Submit Progress Check"}
                </button>
              )}
            </form>
          </div>
        </div>

        <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-md p-8 text-white shadow-xl shadow-blue-100 ring-1 ring-white/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none -rotate-12 group-hover:scale-110 transition-transform">
               <Image size={100} />
            </div>
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-4 uppercase tracking-widest">
              <Camera size={20} /> How to Take Photos
            </h3>
            <ul className="text-xs space-y-4 font-medium opacity-90">
              <li className="flex gap-3">
                 <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">1</div>
                 Use good lighting (sit near a window)
              </li>
              <li className="flex gap-3">
                 <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">2</div>
                 Keep your teeth together and smile wide
              </li>
              <li className="flex gap-3">
                 <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">3</div>
                 Keep the camera at tooth level
              </li>
            </ul>
          </div>

          <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-md p-8 shadow-xl shadow-slate-200/50">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-widest">Why virtual checks?</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-medium">
               Virtual check-ins allow us to spot issues early without you having to come into the office. This keeps your treatment on track and saves you time!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
