import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { toast } from "sonner"
import api from "../api"
import Logo from "../components/Logo"
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from "lucide-react"

export default function ForgotPassword() {
  const [step, setStep] = useState(1) // 1: Email, 2: OTP, 3: New Password, 4: Success
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault()
    if (!email) {
      toast.error("Please enter your email")
      return
    }
    
    setIsLoading(true)
    try {
      const { data } = await api.post("/send_otp", { email })
      toast.success(data.message || "OTP sent successfully!")
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to send OTP")
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    if (!otp) {
      toast.error("Please enter the OTP")
      return
    }
    
    setIsLoading(true)
    try {
      const { data } = await api.post("/verify_otp", { email, otp })
      toast.success(data.message || "OTP verified!")
      setStep(3)
    } catch (err) {
      toast.error(err.response?.data?.error || "Invalid OTP")
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!newPassword || newPassword !== confirmPassword) {
      toast.error("Passwords do not match!")
      return
    }
    
    setIsLoading(true)
    try {
      const { data } = await api.post("/reset_password", { email, new_password: newPassword })
      toast.success(data.message || "Password reset successfully!")
      setStep(4)
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to reset password")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md animate-fade-up border border-gray-200 rounded p-8 bg-white">
        <div className="text-center mb-8">
          <Logo size={48} className="justify-center mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mt-2">Reset Password</h2>
          {step === 1 && <p className="text-gray-500 text-sm mt-1">Enter your email to receive a code.</p>}
          {step === 2 && <p className="text-gray-500 text-sm mt-1">Enter the 6-digit code sent to {email}</p>}
          {step === 3 && <p className="text-gray-500 text-sm mt-1">Create a new secure password.</p>}
        </div>

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex. youremail@domain.com"
                className="w-full border border-gray-200 rounded px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3 rounded text-sm transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? "Sending..." : "Send Secure Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">6-Digit Code</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                className="w-full tracking-widest text-center text-lg border border-gray-200 rounded px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3 rounded text-sm transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? "Verifying..." : "Verify Code"}
            </button>
            <div className="text-center mt-4">
              <button 
                type="button" 
                onClick={handleSendOtp} 
                disabled={isLoading}
                className="text-sm text-green-600 hover:underline"
              >
                Resend Code
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full border border-gray-200 rounded px-4 py-3 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full border border-gray-200 rounded px-4 py-3 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-3 rounded text-sm transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}
        
        {step === 4 && (
          <div className="text-center space-y-4">
            <CheckCircle2 size={64} className="mx-auto text-green-500 mb-2" />
            <p className="text-gray-600 mb-6">Your password has been reset successfully.</p>
            <Link to="/login" className="block w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded text-sm transition-colors">
              Go to Login
            </Link>
          </div>
        )}

        {step !== 4 && (
          <div className="text-center mt-6">
            <Link to="/login" className="text-sm text-gray-500 hover:text-gray-700 font-medium">
              Back to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
