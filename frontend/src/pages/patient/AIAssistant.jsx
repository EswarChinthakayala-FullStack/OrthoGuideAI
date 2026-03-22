import { useState, useRef, useEffect } from "react"
import { Send, Bot, User, Sparkles, Loader2 } from "lucide-react"
import { patientChatbot, getChatHistory } from "../../api"
import ReactMarkdown from "react-markdown"

export default function AIAssistant({ user }) {
  const [messages, setMessages] = useState([
    { sender: "ai", text: `Hello ${user?.name || 'there'}! I am your OrthoGuide AI Assistant. How can I help you with your treatment today?` }
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    const fetchHistory = async () => {
      const patientId = user?.patient_id || user?.user_id || user?.id
      if (!patientId) return
      
      try {
        const res = await getChatHistory(patientId)
        if (res.data && res.data.length > 0) {
          const formattedHistory = res.data.map(msg => ({
            sender: msg.sender === 'patient' ? 'user' : 'ai',
            text: msg.message
          }))
          setMessages(formattedHistory)
        }
      } catch (err) {
        console.error("Error fetching chat history:", err)
      }
    }
    
    fetchHistory()
  }, [user])

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  if (!user) return null

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = input.trim()
    setMessages(prev => [...prev, { sender: "user", text: userMsg }])
    setInput("")
    setIsLoading(true)

    try {
      const res = await patientChatbot({ message: userMsg, patient_id: user.patient_id || user.user_id || user.id })
      setMessages(prev => [...prev, { sender: "ai", text: res.data.answer }])
    } catch (err) {
      setMessages(prev => [...prev, {
        sender: "ai",
        text: "I'm having trouble connecting right now. Please try again or contact support if the issue persists."
      }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-up relative">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-green-50/50 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-blue-50/30 blur-[100px]"></div>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-black text-gray-900 leading-tight tracking-tight flex items-center gap-3">
          <div className="p-2 bg-green-600 text-white rounded-2xl shadow-lg shadow-green-200">
            <Bot size={28} />
          </div>
          AI Assistant
        </h1>
        <p className="text-gray-500 text-sm font-medium mt-2">Ask questions about your aligners, pain, or treatment timeline.</p>
      </div>

      <div className="flex-grow bg-white/70 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden">
        {/* Chat window */}
        <div className="flex-grow p-8 overflow-y-auto space-y-8 bg-gray-50/30 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex gap-5 max-w-[85%] ${msg.sender === "user" ? "ml-auto flex-row-reverse" : ""}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${msg.sender === "ai" ? "bg-white text-green-600 border border-green-100" : "bg-slate-900 text-white"
                } transform ${msg.sender === 'ai' ? 'rotate-[-6deg]' : 'rotate-[6deg]'}`}>
                {msg.sender === "ai" ? <Sparkles size={18} /> : <User size={18} />}
              </div>
              <div className={`p-5 rounded-3xl text-[15px] font-medium leading-relaxed shadow-sm ${msg.sender === "ai"
                  ? "bg-white border border-gray-100 text-gray-700 rounded-tl-none shadow-slate-200/50"
                  : "bg-slate-900 text-white rounded-tr-none shadow-slate-900/20"
                }`}>
                {msg.sender === "ai" ? (
                  <div className="markdown-content">
                    <ReactMarkdown>
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                ) : (
                  msg.text
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-5">
              <div className="w-10 h-10 rounded-2xl bg-white border border-green-100 flex items-center justify-center text-green-600 shadow-lg animate-pulse rotate-[-6deg]">
                <Loader2 size={18} className="animate-spin" />
              </div>
              <div className="bg-white/50 backdrop-blur-sm px-6 py-4 rounded-3xl rounded-tl-none border border-gray-100">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input */}
        <div className="p-6 bg-white border-t border-gray-100">
          <form onSubmit={handleSend} className="relative flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="How can I keep my aligners clean?"
              className="flex-grow px-8 py-4.5 bg-gray-100/50 border border-gray-200 rounded-2xl text-[15px] font-medium focus:outline-none focus:ring-4 focus:ring-green-500/10 focus:border-green-500/50 transition-all placeholder:text-gray-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="px-6 h-[52px] flex items-center justify-center bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-green-200 hover:scale-105 active:scale-95 gap-2"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
