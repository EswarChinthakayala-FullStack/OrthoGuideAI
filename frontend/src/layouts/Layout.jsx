import { Outlet, Link, useLocation } from "react-router-dom"
import { useState } from "react"
import { Menu, X, Phone, Mail, MapPin } from "lucide-react"
import Logo from "../components/Logo"

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Get Started", path: "/get-started" },
  { label: "Care Tips", path: "/care-tips" },
  { label: "Support", path: "/support" },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const isDashboard = location.pathname.startsWith("/dashboard")

  // Hide layout chrome on dashboard pages
  if (isDashboard) return <Outlet />

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* ═══════ NAVBAR ═══════ */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="section-container flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <Logo size={32} />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-green-600 ${
                  location.pathname === link.path ? "text-green-600" : "text-gray-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-green-600 transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link to="/get-started" className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded transition-colors">
              Get Started
            </Link>
          </div>

          {/* Mobile Toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-gray-700 p-2">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 animate-fade-in">
            <div className="section-container py-4 space-y-1">
              {navLinks.map(link => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMenuOpen(false)}
                  className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-green-50 hover:text-green-600 rounded transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-3 border-t border-gray-100 mt-2 space-y-2">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm font-medium text-gray-700 hover:bg-green-50 rounded">
                  Sign In
                </Link>
                <Link to="/get-started" onClick={() => setMenuOpen(false)} className="block px-4 py-3 text-sm font-semibold text-white bg-green-600 rounded text-center">
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ═══════ PAGE CONTENT ═══════ */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="bg-gray-900 text-white">
        <div className="section-container py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Brand */}
            <div className="space-y-4">
              <Logo size={32} textColor="text-white" />
              <p className="text-gray-400 text-sm leading-relaxed">
                Making orthodontic care simple, smart, and accessible for everyone.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-3">
                {navLinks.map(link => (
                  <li key={link.path}>
                    <Link to={link.path} className="text-sm text-gray-400 hover:text-green-400 transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* For Users */}
            <div>
              <h4 className="text-sm font-semibold mb-4">For Users</h4>
              <ul className="space-y-3">
                <li><Link to="/login" className="text-sm text-gray-400 hover:text-green-400 transition-colors">Patient Login</Link></li>
                <li><Link to="/login" className="text-sm text-gray-400 hover:text-green-400 transition-colors">Doctor Login</Link></li>
                <li><Link to="/login" className="text-sm text-gray-400 hover:text-green-400 transition-colors">Admin Login</Link></li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-semibold mb-4">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-sm text-gray-400"><Phone size={14} /> +91 98765 43210</li>
                <li className="flex items-center gap-2 text-sm text-gray-400"><Mail size={14} /> support@orthoguide.com</li>
                <li className="flex items-center gap-2 text-sm text-gray-400"><MapPin size={14} /> Hyderabad, India</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} OrthoGuide. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
