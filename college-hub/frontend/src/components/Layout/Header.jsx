import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { notifAPI } from '../../services/api'
import { BookOpen, Upload, LayoutDashboard, LogOut, User, Bell, Menu, X, ChevronDown, Shield, Search } from 'lucide-react'
import logo from "../../assets/gpc-logo.png"; // ✅ ADD

export default function Header() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [mob, setMob] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifs, setNotifs] = useState([])
  const [unread, setUnread] = useState(0)
  const uRef = useRef(null); const nRef = useRef(null)

  useEffect(() => {
    if (user) notifAPI.getAll().then(r => { setNotifs(r.data); setUnread(r.data.filter(n=>!n.is_read).length) }).catch(()=>{})
  }, [user, pathname])

  useEffect(() => {
    const h = e => {
      if (uRef.current && !uRef.current.contains(e.target)) setUserMenu(false)
      if (nRef.current && !nRef.current.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const active = to => pathname === to || (to !== '/' && pathname.startsWith(to))

  const navLinks = !user ? [
    { to:'/resources', icon:BookOpen, label:'Browse' },
    { to:'/search',    icon:Search,   label:'Search' },
  ] : isAdmin ? [
    { to:'/admin',           icon:Shield,        label:'Dashboard' },
    { to:'/admin/resources', icon:BookOpen,       label:'Resources' },
    { to:'/admin/users',     icon:User,           label:'Users' },
    { to:'/admin/analytics', icon:LayoutDashboard,label:'Analytics' },
    { to:'/admin/academic',  icon:BookOpen,       label:'Academic' },
  ] : [
    { to:'/dashboard', icon:LayoutDashboard, label:'Dashboard' },
    { to:'/resources', icon:BookOpen,        label:'Browse' },
    { to:'/search',    icon:Search,          label:'Search' },
    { to:'/upload',    icon:Upload,          label:'Upload' },
  ]

  const markRead = async id => {
    await notifAPI.markRead(id)
    setNotifs(p => p.map(n => n.id===id?{...n,is_read:true}:n))
    setUnread(p => Math.max(0,p-1))
  }

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 flex items-center justify-center shadow-sm overflow-hidden bg-white">
              {/* OLD icon safe rakha (comment) */}
              {/* <BookOpen className="w-5 h-5 text-white" /> */}
              
              {/* ✅ NEW LOGO */}
              <img src={logo} alt="GPC Logo" className="w-full h-full object-contain" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-slate-800 leading-tight">GPC Waidhan</p>
              <p className="text-xs text-slate-500 leading-tight">RGPV Affiliated</p>
            </div>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, icon:Icon, label }) => (
              <Link key={to} to={to} className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${active(to)?'bg-blue-50 text-blue-700 font-semibold':'text-slate-600 hover:text-blue-700 hover:bg-slate-50'}`}>
                <Icon className="w-4 h-4"/>{label}
              </Link>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-xl border border-blue-100">
              <div className="w-5 h-5 rounded bg-blue-600 flex items-center justify-center"><span className="text-white text-[8px] font-bold">R</span></div>
              <span className="text-xs font-semibold text-blue-700">RGPV</span>
            </div>

            {user && (
              <>
                {/* Bell */}
                <div className="relative" ref={nRef}>
                  <button onClick={() => setNotifOpen(p=>!p)} className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors">
                    <Bell className="w-5 h-5"/>
                    {unread>0 && <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unread>9?'9+':unread}</span>}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                        <span className="font-semibold text-slate-800 text-sm">Notifications</span>
                        {unread>0 && <button onClick={()=>{notifAPI.markAllRead();setNotifs(p=>p.map(n=>({...n,is_read:true})));setUnread(0)}} className="text-xs text-blue-600 hover:underline">Mark all read</button>}
                      </div>

                      <div className="max-h-72 overflow-y-auto">
                        {notifs.length===0 ? <p className="text-center text-sm text-slate-400 py-8">No notifications</p>
                        : notifs.map(n => (
                          <div key={n.id} onClick={() => !n.is_read && markRead(n.id)}
                            className={`px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 ${!n.is_read?'bg-blue-50/50':''}`}>
                            <div className="flex items-start gap-2">
                              {!n.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"/>}
                              <div>
                                <p className={`text-sm font-medium ${!n.is_read?'text-slate-800':'text-slate-600'}`}>{n.title}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* User menu */}
                <div className="relative" ref={uRef}>
                  <button onClick={() => setUserMenu(p=>!p)} className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-xl hover:bg-slate-100 transition-colors">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-sky-500 flex items-center justify-center text-white text-sm font-bold">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[90px] truncate">{user.full_name?.split(' ')[0]}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500"/>
                  </button>

                  {userMenu && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-800">{user.full_name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full font-medium ${user.role==='admin'?'bg-purple-100 text-purple-700':'bg-blue-100 text-blue-700'}`}>{user.role}</span>
                      </div>

                      <button onClick={() => { logout(); navigate('/') }} className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        <LogOut className="w-4 h-4"/> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {!user && <Link to="/login" className="btn-primary text-sm px-4 py-2">Login</Link>}

            <button className="md:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-600" onClick={() => setMob(p=>!p)}>
              {mob ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
            </button>
          </div>

        </div>
      </div>

      {mob && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3">
          {navLinks.map(({ to, icon:Icon, label }) => (
            <Link key={to} to={to} onClick={() => setMob(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-sm font-medium ${active(to)?'bg-blue-50 text-blue-700':'text-slate-700 hover:bg-slate-50'}`}>
              <Icon className="w-4 h-4"/>{label}
            </Link>
          ))}
          {user && <button onClick={() => { logout(); navigate('/') }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full mt-1"><LogOut className="w-4 h-4"/>Sign Out</button>}
          {!user && <Link to="/login" className="btn-primary w-full justify-center mt-2">Login</Link>}
        </div>
      )}
    </header>
  )
}