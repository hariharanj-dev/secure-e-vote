import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import Register from './pages/Register'
import PrePoll from './pages/PrePoll'
import Login from './pages/Login'
import CastVote from './pages/CastVote'
import AdminDashboard from './pages/AdminDashboard'
import CandidateAnalysis from './pages/CandidateAnalysis' // ✅ Candidate Analysis page
import { setAuthToken } from './api/client'
import {
  FaVoteYea,
  FaBars,
  FaTimes,
  FaPoll,
  FaUserCheck,
  FaUserPlus,
  FaUserShield,
  FaChartBar,
} from 'react-icons/fa'
import 'leaflet/dist/leaflet.css'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('voter_token'))
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setAuthToken(token)
    if (token) localStorage.setItem('voter_token', token)
    else localStorage.removeItem('voter_token')
  }, [token])

  return (
    <div className="min-h-screen bg-gray-50 font-[Poppins] text-gray-800 relative overflow-x-hidden">
      {/* --- HEADER --- */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-cyan-700 shadow-lg border-b border-indigo-600/30">
        <nav className="max-w-7xl mx-auto flex justify-between items-center py-4 px-6">
          {/* Brand Logo & Title */}
          <div
            className="flex items-center gap-3 cursor-pointer select-none"
            onClick={() => navigate('/')}
          >
            <FaVoteYea className="text-cyan-300 text-3xl drop-shadow-md hover:scale-110 transition-transform duration-200" />
            <h1 className="text-2xl font-bold text-white tracking-wide hover:text-cyan-200 transition duration-200">
              E-Vote System
            </h1>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            <NavLink to="/prepoll" label="Poll" currentPath={location.pathname} />
            <NavLink to="/login" label="Voter Login" currentPath={location.pathname} />
            <NavLink to="/register" label="Register" currentPath={location.pathname} />
            <NavLink to="/admin" label="Admin" highlight currentPath={location.pathname} />
            <NavLink
              to="/candidate-analysis"
              label="Candidate Analysis"
              currentPath={location.pathname}
            />
          </div>

          {/* Sidebar Toggle (Mobile) */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-white text-2xl focus:outline-none"
          >
            {sidebarOpen ? <FaTimes /> : <FaBars />}
          </button>
        </nav>
      </header>

      {/* --- SIDEBAR --- */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 backdrop-blur-2xl bg-gradient-to-b from-indigo-900/95 via-indigo-800/90 to-cyan-800/90 text-white transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out z-40 md:hidden shadow-2xl rounded-r-2xl border-r border-cyan-500/30`}
      >
        {/* Sidebar Header */}
        <div className="flex justify-between items-center p-5 border-b border-indigo-700/40">
          <div className="flex items-center gap-3">
            <FaVoteYea className="text-cyan-300 text-2xl" />
            <h2 className="text-lg font-semibold tracking-wide">E-Vote Menu</h2>
          </div>
          <FaTimes
            className="text-2xl cursor-pointer hover:text-cyan-300 transition-transform hover:rotate-90"
            onClick={() => setSidebarOpen(false)}
          />
        </div>

        {/* Sidebar Links */}
        <div className="flex flex-col space-y-3 p-6">
          <SideLink
            icon={<FaPoll />}
            to="/prepoll"
            label="Poll"
            currentPath={location.pathname}
            setSidebarOpen={setSidebarOpen}
          />
          <SideLink
            icon={<FaUserCheck />}
            to="/login"
            label="Voter Login"
            currentPath={location.pathname}
            setSidebarOpen={setSidebarOpen}
          />
          <SideLink
            icon={<FaUserPlus />}
            to="/register"
            label="Register"
            currentPath={location.pathname}
            setSidebarOpen={setSidebarOpen}
          />
          <SideLink
            icon={<FaUserShield />}
            to="/admin"
            label="Admin"
            highlight
            currentPath={location.pathname}
            setSidebarOpen={setSidebarOpen}
          />
          <SideLink
            icon={<FaChartBar />}
            to="/candidate-analysis"
            label="Candidate Analysis"
            currentPath={location.pathname}
            setSidebarOpen={setSidebarOpen}
          />
        </div>

        {/* Footer inside Sidebar */}
        <div className="absolute bottom-4 w-full text-center text-xs text-cyan-200/70">
          © {new Date().getFullYear()} E-Vote System
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="max-w-7xl mx-auto pt-28 pb-10 px-6">
        <Routes>
          <Route path="/" element={<PrePoll />} />
          <Route path="/prepoll" element={<PrePoll />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login setToken={setToken} />} />
          <Route path="/cast" element={<CastVote token={token} setToken={setToken} />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/candidate-analysis" element={<CandidateAnalysis />} />
        </Routes>
      </main>

      {/* --- FOOTER --- */}
      <footer className="text-center py-6 border-t border-gray-200 text-sm text-gray-500 bg-gray-50">
        © {new Date().getFullYear()} E-Vote System — Secure. Simple. Smart.
      </footer>
    </div>
  )
}

/* --- NAVLINK COMPONENT (Desktop) --- */
const NavLink = ({ to, label, highlight = false, currentPath }) => {
  const isActive = currentPath === to
  return (
    <Link
      to={to}
      className={`relative text-sm font-medium tracking-wide transition-all duration-200 ${
        isActive
          ? 'text-cyan-300 font-semibold after:content-[""] after:absolute after:w-full after:h-[2px] after:bg-cyan-400 after:bottom-[-4px] after:left-0'
          : highlight
          ? 'text-cyan-200'
          : 'text-gray-100 hover:text-cyan-200 hover:after:w-full after:content-[""] after:absolute after:w-0 after:h-[2px] after:bg-cyan-400 after:bottom-[-4px] after:left-0 after:transition-all after:duration-300'
      }`}
    >
      {label}
    </Link>
  )
}

/* --- SIDELINK COMPONENT (Mobile Sidebar) --- */
const SideLink = ({ to, label, icon, highlight = false, currentPath, setSidebarOpen }) => {
  const isActive = currentPath === to
  return (
    <Link
      to={to}
      onClick={() => setSidebarOpen(false)}
      className={`flex items-center gap-3 py-2.5 text-base font-medium rounded-lg transition-all duration-300 pl-3 pr-2 group ${
        isActive
          ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/40'
          : highlight
          ? 'text-cyan-200'
          : 'hover:bg-cyan-700/40 hover:pl-5 hover:shadow-lg hover:shadow-cyan-900/30'
      }`}
    >
      <span
        className={`text-cyan-300 text-lg group-hover:text-white transition-colors duration-200 ${
          isActive ? 'text-white' : ''
        }`}
      >
        {icon}
      </span>
      <span className={`group-hover:text-white ${isActive ? 'text-white' : ''}`}>{label}</span>
    </Link>
  )
}
