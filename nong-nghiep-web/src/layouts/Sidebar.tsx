import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/pos', label: 'Bán hàng', icon: '🛒' },
  { to: '/inventory', label: 'Kho hàng', icon: '📦' },
  { to: '/lab', label: 'Phối thuốc', icon: '🧪' },
  { to: '/history', label: 'Lịch sử', icon: '📋' },
]

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-full w-[var(--sidebar-width)] bg-white border-r border-gray-200 hidden md:flex flex-col z-50">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-xl font-bold text-green-700">Nông Nghiệp</h1>
        <p className="text-sm text-gray-500">Phần mềm quản lý</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-green-50 text-green-700'
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
