import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, ScanLine, Files, BarChart2, GitCompare,
  PenLine, Quote, Bot, FileText, GitBranch, Settings,
  ShieldCheck, LogOut, Bell, Search
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const NAV = [
  { label: 'Main', items: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/scan',      icon: ScanLine,        label: 'New Scan' },
    { to: '/documents', icon: Files,           label: 'Documents' },
    { to: '/results',   icon: BarChart2,        label: 'Results' },
  ]},
  { label: 'Tools', items: [
    { to: '/comparison',  icon: GitCompare, label: 'Comparison' },
    { to: '/paraphrase',  icon: PenLine,    label: 'Paraphrase Check' },
    { to: '/citation',    icon: Quote,      label: 'Citation Check' },
    { to: '/ai-detect',   icon: Bot,        label: 'AI Detector' },
  ]},
  { label: 'Output', items: [
    { to: '/reports',  icon: FileText,  label: 'Reports' },
    { to: '/pipeline', icon: GitBranch, label: 'Pipeline' },
    { to: '/settings', icon: Settings,  label: 'Settings' },
  ]},
]

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-100">
          <ShieldCheck size={24} className="text-brand" />
          <div>
            <div className="font-semibold text-sm text-gray-900">PlagiarismShield</div>
            <div className="text-xs text-gray-400">Similarity Checker</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
          {NAV.map((section) => (
            <div key={section.label}>
              <div className="px-2 mb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                {section.label}
              </div>
              {section.items.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors mb-0.5 ${
                      isActive
                        ? 'bg-blue-50 text-brand font-medium'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`
                  }
                >
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Upgrade banner */}
        <div className="m-3 p-3 rounded-xl bg-gradient-to-br from-brand to-success text-white">
          <div className="text-xs font-semibold mb-1">Upgrade to Pro</div>
          <div className="text-[10px] opacity-80 mb-2 leading-relaxed">Unlimited scans, deep search & priority support</div>
          <button className="w-full bg-white text-brand text-xs font-semibold rounded-lg py-1.5">
            Upgrade Now
          </button>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-3 text-sm text-gray-500 hover:text-red-500 border-t border-gray-100 transition-colors"
        >
          <LogOut size={15} /> Sign out
        </button>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6 gap-4 flex-shrink-0">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search documents..."
              className="w-full pl-8 pr-4 py-1.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-gray-50 text-gray-500">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center text-xs font-semibold">
              {user?.full_name?.[0] ?? 'U'}
            </div>
            <div className="text-sm">
              <div className="font-medium text-gray-900 leading-none">{user?.full_name ?? 'User'}</div>
              <div className="text-xs text-gray-400">Administrator</div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
