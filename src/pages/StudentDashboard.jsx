import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  Loader2,
  CheckCircle2,
  PlusCircle,
  SearchCheck,
  Bell,
  ArrowRight,
  Building2,
  User,
  AlertTriangle,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import {
  PriorityBadge,
  StatusBadge,
  EscalationBadge,
  formatRelativeTime,
} from '../components/Badges';
import { useApp } from '../context/AppContext';

export function StudentDashboard() {
  const { currentUser, complaints, notifications, markNotificationRead, t } = useApp();
  const navigate = useNavigate();
  const [quickTrackId, setQuickTrackId] = useState('');

  const studentId = currentUser?.studentId || 'CS24B1042';
  const myComplaints = complaints.filter(
    (c) =>
      c.studentId === studentId ||
      c.studentName?.toLowerCase() === currentUser?.name?.toLowerCase()
  );

  const totalCount = myComplaints.length;
  const pendingCount = myComplaints.filter((c) =>
    ['Submitted', 'Classified', 'Assigned'].includes(c.status)
  ).length;
  const inProgressCount = myComplaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = myComplaints.filter((c) => c.status === 'Resolved').length;

  const studentNotifs = notifications
    .filter((n) => !n.targetRoles || n.targetRoles.includes('Student'))
    .slice(0, 6);

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!quickTrackId.trim()) return;
    navigate(`/track/${quickTrackId.trim().toUpperCase()}`);
  };

  const stats = [
    {
      label: t.dashboard.totalSubmitted,
      value: totalCount,
      icon: FileText,
      tone: 'bg-navy-50 text-navy-700',
    },
    {
      label: t.dashboard.pendingRequests,
      value: pendingCount,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: t.dashboard.inProgress,
      value: inProgressCount,
      icon: Loader2,
      tone: 'bg-sky-50 text-sky-700',
    },
    {
      label: t.dashboard.resolvedRequests,
      value: resolvedCount,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <AppShell title={t.nav.dashboard}>
      <div className="space-y-6">
        {/* Welcome & Quick Action Banner */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 text-white p-6 sm:p-7 shadow-lg relative overflow-hidden">
            <div className="absolute right-0 top-0 w-56 h-56 bg-emerald-500/15 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-semibold">
                  <User className="w-3.5 h-3.5" />
                  {currentUser?.studentId || 'CS24B1042'} • {currentUser?.department || 'B.Tech CS'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                  {t.dashboard.welcomeBack}, {currentUser?.name || 'Aarav Sharma'}!
                </h2>
                <p className="text-sm text-slate-300 max-w-xl">
                  {t.dashboard.quickSubmitDesc}
                </p>
              </div>
              <Link
                to="/submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-sm shadow-md shrink-0 transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>{t.dashboard.quickSubmit}</span>
              </Link>
            </div>
          </div>

          {/* Student Profile & Quick Track Card */}
          <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.dashboard.trackById}
              </p>
              <form onSubmit={handleQuickTrack} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={quickTrackId}
                  onChange={(e) => setQuickTrackId(e.target.value)}
                  placeholder="SC-2026-1001"
                  className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <SearchCheck className="w-4 h-4 text-emerald-400" />
                </button>
              </form>
            </div>
            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between">
              <span>{currentUser?.email || 'aarav.sharma@smartcampus.edu'}</span>
              <span className="font-semibold text-emerald-700">{currentUser?.year || 'Active'}</span>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-2xs flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{s.label}</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1">
                    {s.value}
                  </p>
                </div>
                <div className={`w-11 h-11 rounded-xl ${s.tone} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Complaint Activity + Notifications */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display font-bold text-navy-900 text-base">
                {t.dashboard.recentActivity}
              </h3>
              <Link
                to="/track"
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {myComplaints.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <FileText className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm text-slate-600">{t.dashboard.emptyComplaints}</p>
                <Link
                  to="/submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-semibold"
                >
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  <span>{t.dashboard.quickSubmit}</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {myComplaints.map((c) => (
                  <div
                    key={c.id}
                    className="p-5 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-navy-700 bg-navy-50 px-2 py-0.5 rounded-md">
                          {c.id}
                        </span>
                        <PriorityBadge priority={c.priority} />
                        <StatusBadge status={c.status} />
                        {c.escalated && <EscalationBadge />}
                      </div>
                      <h4 className="font-semibold text-navy-900 text-sm sm:text-base truncate">
                        {c.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                          <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                          {c.department}
                        </span>
                        <span>Officer: {c.assignedStaffName}</span>
                        <span>{formatRelativeTime(c.updatedAt || c.createdAt)}</span>
                      </div>
                    </div>

                    <Link
                      to={`/track/${c.id}`}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 text-xs font-semibold text-navy-900 shrink-0 transition"
                    >
                      <span>{t.dashboard.viewDetails}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications Feed */}
          <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-display font-bold text-navy-900 text-base flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-600" />
                <span>{t.dashboard.notificationsFeed}</span>
              </h3>
            </div>

            <div className="divide-y divide-slate-100 flex-1">
              {studentNotifs.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    if (n.complaintId) navigate(`/track/${n.complaintId}`);
                  }}
                  className={`w-full text-left p-4 hover:bg-slate-50 transition flex items-start gap-3 cursor-pointer ${
                    !n.read ? 'bg-emerald-50/35' : ''
                  }`}
                >
                  <div
                    className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                      n.type === 'escalation'
                        ? 'bg-rose-500'
                        : !n.read
                        ? 'bg-emerald-500'
                        : 'bg-slate-300'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-navy-900 truncate flex items-center gap-1">
                        {n.type === 'escalation' && (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        )}
                        {n.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {formatRelativeTime(n.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.message}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
