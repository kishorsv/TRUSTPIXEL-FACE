import { ReactNode, useState } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderOpen,
  History,
  Settings,
  BookOpen,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Shield,
  Search,
  Zap,
  Brain,
  FileText,
  User,
  Bell,
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui/Badge';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'New Investigation', href: '/investigations/new', icon: Search },
  { name: 'History', href: '/investigations', icon: History },
  { name: 'Models & Methodology', href: '/transparency', icon: BookOpen },
  { name: 'Settings', href: '/settings', icon: Settings },
];

const userNavigation = [
  { name: 'Profile', href: '/settings?tab=profile', icon: User },
  { name: 'Security', href: '/settings?tab=security', icon: Shield },
  { name: 'Notifications', href: '/settings?tab=notifications', icon: Bell },
];

export function Layout({ children }: { children?: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-midnight-950">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen w-64 glass-panel-dark border-r border-glass-border transform transition-transform duration-300 ease-expo lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Main navigation"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 px-6 py-6 border-b border-glass-border">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center shadow-glow">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <motion.div
                className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-midnight-950"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            <div>
              <h1 className="text-display-sm font-display text-white">TRUSTPIXEL</h1>
              <p className="text-caption text-deep-400">Digital Forensics</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" aria-label="Primary">
            <ul className="space-y-1" role="list">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href ||
                  (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
                return (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive: active }) => cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-body-sm font-medium transition-all duration-200',
                        active
                          ? 'bg-electric-500/10 text-electric-400 border border-electric-500/20'
                          : 'text-deep-300 hover:bg-deep-800/50 hover:text-white'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-electric-400')} aria-hidden="true" />
                      <span>{item.name}</span>
                      {isActive && <motion.span className="ml-auto w-1.5 h-1.5 bg-electric-500 rounded-full animate-pulse" />}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Quick stats */}
          <div className="px-4 py-4 border-t border-glass-border">
            <div className="grid grid-cols-3 gap-3">
              <QuickStat label="Cases" value="12" icon={FolderOpen} />
              <QuickStat label="Processing" value="3" icon={Brain} />
              <QuickStat label="Reports", value="8" icon={FileText} />
            </div>
          </div>

          {/* User menu */}
          <div className="px-4 py-4 border-t border-glass-border">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-body-sm font-medium text-deep-300 hover:bg-deep-800/50 hover:text-white transition-colors"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="truncate font-medium">{user?.email || 'User'}</p>
                <p className="text-caption text-deep-500">{user?.role || 'Investigator'}</p>
              </div>
              <ChevronDown className={cn('w-4 h-4 text-deep-500 transition-transform', userMenuOpen && 'rotate-180')} />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 overflow-hidden"
                >
                  <div className="space-y-1">
                    {userNavigation.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-body-sm text-deep-300 hover:bg-deep-800/50 hover:text-white transition-colors"
                      >
                        <item.icon className="w-4 h-4" aria-hidden="true" />
                        <span>{item.name}</span>
                      </NavLink>
                    ))}
                    <hr className="border-glass-border my-2" />
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-body-sm text-coral-400 hover:bg-coral-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64 min-h-screen">
        {/* Top bar */}
        <header className="sticky top-0 z-30 glass-panel-dark border-b border-glass-border backdrop-blur-xl">
          <div className="flex items-center justify-between h-16 px-4 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-deep-300 hover:bg-deep-800/50 hover:text-white transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 lg:hidden" />

            <div className="flex items-center gap-4">
              {/* Global search */}
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-deep-500" aria-hidden="true" />
                <input
                  type="search"
                  placeholder="Search investigations, evidence, reports..."
                  className="w-72 pl-10 pr-4 py-2 bg-deep-900/50 border border-deep-700 rounded-xl text-white placeholder-deep-500 focus:border-electric-500 focus:ring-2 focus:ring-electric-500/20 focus:bg-deep-900 text-body-sm"
                  aria-label="Global search"
                />
              </div>

              {/* Notifications */}
              <button className="relative p-2 rounded-xl text-deep-300 hover:bg-deep-800/50 hover:text-white transition-colors" aria-label="Notifications">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-coral-500 rounded-full" />
              </button>

              {/* Theme toggle */}
              <button className="p-2 rounded-xl text-deep-300 hover:bg-deep-800/50 hover:text-white transition-colors" aria-label="Toggle theme">
                <Zap className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8" id="main-content" role="main">
          <AnimatePresence mode="wait">
            {children || <Outlet />}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function QuickStat({ label, value, icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="glass-panel-light p-3 rounded-xl text-center">
      <icon className="w-5 h-5 mx-auto text-electric-400 mb-1" aria-hidden="true" />
      <p className="text-display-sm font-display text-white">{value}</p>
      <p className="text-caption text-deep-400">{label}</p>
    </div>
  );
}