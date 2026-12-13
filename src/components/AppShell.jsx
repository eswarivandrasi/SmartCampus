import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  SearchCheck,
  Briefcase,
  ShieldCheck,
  Bell,
  LogOut,
  RotateCcw,
  Menu,
  X,
  CheckCheck,
  AlertTriangle,
  Sparkles,
  Home,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SmartCampusLogo } from './Logo';
import { LanguageSwitcher, formatRelativeTime } from './Badges';

export function AppShell({ children, title }) {
  const {
    currentUser,
    logout,
    resetDemoData,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    t,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const role = currentUser?.role || 'Student';
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    ...(role === 'Student'
      ? [
          { to: '/student', label: t.nav.dashboard, icon: LayoutDashboard },
          { to: '/submit', label: t.nav.submitComplaint, icon: PlusCircle },
          { to: '/track', label: t.nav.trackComplaints, icon: SearchCheck },
        ]
      : []),
    ...(role === 'Department Staff'
      ? [
          { to: '/staff', label: t.nav.staffWorkspace, icon: Briefcase },
          { to: '/track', label: t.nav.trackComplaints, icon: SearchCheck },
          { to: '/submit', label: t.nav.submitComplaint, icon: PlusCircle },
        ]
      : []),
    ...(role === 'Administrator'
      ? [
          { to: '/admin', label: t.nav.adminConsole, icon: ShieldCheck },
          { to: '/staff', label: t.nav.staffWorkspace, icon: Briefcase },
          { to: '/track', label: t.nav.trackComplaints, icon: SearchCheck },
          { to: '/submit', label: t.nav.submitComplaint, icon: PlusCircle },
        ]
      : []),
  ];

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const handleNotificationClick = (notif) => {
    markNotificationRead(notif.id);
    setNotifOpen(false);
    if (notif.complaintId) {
      navigate(`/track/${notif.complaintId}`);
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-slate-200">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/" className="focus:outline-none">
          <SmartCampusLogo dark />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-4">
        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-navy-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {currentUser?.avatarInitials || 'SC'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {currentUser?.name || 'Guest User'}
              </p>
              <p className="text-xs text-emerald-400 font-medium truncate">
                {currentUser?.role || 'Student'}
              </p>
            </div>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span className="truncate">{currentUser?.studentId || 'DEMO'}</span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-medium">
              Demo Mode
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            location.pathname === item.to ||
            (item.to === '/track' && location.pathname.startsWith('/track'));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active
                  ? 'bg-emerald-500 text-navy-950 font-semibold shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/10">
          <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Quick Switch
          </p>
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <Home className="w-4 h-4" />
            <span>Landing Page</span>
          </Link>
          <Link
            to="/auth"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Switch Demo Role</span>
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <button
          type="button"
          onClick={resetDemoData}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.nav.resetDemo}</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-navy-900 truncate">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher compact />

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-navy-900 hover:bg-slate-50 transition cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                    <span className="text-sm font-bold text-navy-900">
                      {t.nav.notifications} ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        {t.nav.markAllRead}
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-500">
                        {t.nav.noNotifications}
                      </div>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleNotificationClick(n)}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer ${
                            !n.read ? 'bg-emerald-50/40' : ''
                          }`}
                        >
                          <div
                            className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                              n.type === 'escalation'
                                ? 'bg-rose-500'
                                : !n.read
                                ? 'bg-emerald-500'
                                : 'bg-slate-300'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-navy-900 truncate flex items-center gap-1">
                                {n.type === 'escalation' && (
                                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                )}
                                {n.title}
                              </p>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {formatRelativeTime(n.timestamp)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
