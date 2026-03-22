import { Link } from "react-router-dom"
import { HelpCircle, BookOpen, MessageCircle, Phone, Mail, ChevronRight } from "lucide-react"

export default function HelpPage({ user, role }) {
  const faqs = [
    {
      question: "How do I change my aligner tray?",
      answer: "Switch to your next tray as directed by your doctor, usually every 1-2 weeks. Always wash your hands before handling aligners."
    },
    {
      question: "What should I do if my aligner breaks?",
      answer: "Contact your clinic immediately. In the meantime, wear your previous tray to prevent teeth from shifting."
    },
    {
      question: "How do I update my appointment?",
      answer: "Go to your Dashboard and click on 'Manage Appointment' to reschedule or cancel your upcoming visit."
    },
    {
      question: "How can I message my doctor?",
      answer: "Use the 'Message Your Doctor' option in Quick Actions on your dashboard to send a direct message."
    },
    {
      question: "How do I reset my password?",
      answer: "Go to Settings and click on 'Change Password' under the Security section."
    },
  ]

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Help & Support</h1>
        <p className="text-gray-500 text-sm mt-1">Find answers to common questions or contact us.</p>
      </div>

      {/* Quick Help Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/care-tips"
          className="bg-white border border-gray-200 rounded p-5 hover:border-green-200 hover:shadow-sm transition-all group block"
        >
          <BookOpen size={20} className="text-green-600 mb-3" />
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-green-600 transition-colors">Care Tips</h3>
          <p className="text-xs text-gray-400 mt-1">Guides for cleaning and wearing your aligners.</p>
        </Link>
        <div className="bg-white border border-gray-200 rounded p-5 hover:border-green-200 hover:shadow-sm transition-all group cursor-pointer">
          <MessageCircle size={20} className="text-green-600 mb-3" />
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-green-600 transition-colors">Live Chat</h3>
          <p className="text-xs text-gray-400 mt-1">Chat with our support team online.</p>
        </div>
        <div className="bg-white border border-gray-200 rounded p-5 hover:border-green-200 hover:shadow-sm transition-all group cursor-pointer">
          <HelpCircle size={20} className="text-green-600 mb-3" />
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-green-600 transition-colors">Knowledge Base</h3>
          <p className="text-xs text-gray-400 mt-1">Browse detailed articles and tutorials.</p>
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white border border-gray-200 rounded">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">Frequently Asked Questions</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {faqs.map((faq, i) => (
            <div key={i} className="p-5">
              <h4 className="text-sm font-semibold text-gray-900 mb-2">{faq.question}</h4>
              <p className="text-sm text-gray-500 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className="bg-green-50 border border-green-100 rounded p-6">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Still Need Help?</h3>
        <p className="text-sm text-gray-600 mb-4">Our support team is available Monday to Saturday, 9 AM to 6 PM.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a href="tel:+919876543210" className="inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800">
            <Phone size={14} /> +91 98765 43210
          </a>
          <a href="mailto:support@orthoguide.com" className="inline-flex items-center gap-2 text-sm font-medium text-green-700 hover:text-green-800">
            <Mail size={14} /> support@orthoguide.com
          </a>
        </div>
      </div>
    </div>
  )
}
