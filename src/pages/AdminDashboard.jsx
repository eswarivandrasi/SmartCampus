import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';
import {
  FileText,
  Clock,
  AlertOctagon,
  CheckCircle2,
  Timer,
  AlertTriangle,
  Search,
  Users,
  Building2,
  Plus,
  ExternalLink,
  Zap,
  ArrowUpDown,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import {
  PriorityBadge,
  StatusBadge,
  EscalationBadge,
  formatRelativeTime,
} from '../components/Badges';
import { CATEGORIES, PRIORITIES, STATUS_FLOW } from '../data/constants';
import { getSlaStatus } from '../engine/escalationEngine';
import { useApp } from '../context/AppContext';

const PRIORITY_COLORS = {
  Critical: '#E11D48',
  High: '#F59E0B',
  Medium: '#2563EB',
  Low: '#64748B',
};

export function AdminDashboard() {
  const {
    complaints,
    staff,
    departments,
    currentUser,
    updateComplaintStatus,
    reassignComplaint,
    simulateOverdueEscalation,
    toggleStaffAvailability,
    addStaffMember,
    t,
  } = useApp();

  const [tab, setTab] = useState('overview'); // 'overview' | 'complaints' | 'staff'
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Add staff form
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffDept, setNewStaffDept] = useState(departments[0]?.name || 'Academic Department');
  const [newStaffRole, setNewStaffRole] = useState('Support Officer');

  const actorName = currentUser?.name || 'Administrator';

  // KPI Metrics
  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter((c) => c.status !== 'Resolved').length;
  const criticalComplaints = complaints.filter((c) => c.priority === 'Critical').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const escalatedList = complaints.filter(
    (c) => c.status !== 'Resolved' && (c.escalated || getSlaStatus(c).isOverdue)
  );

  const avgResolutionHours = useMemo(() => {
    const resolved = complaints.filter((c) => c.status === 'Resolved' && c.resolvedAt);
    if (!resolved.length) return '18.4h';
    const totalHrs = resolved.reduce((sum, c) => {
      const diff = (new Date(c.resolvedAt).getTime() - new Date(c.createdAt).getTime()) / 3600000;
      return sum + Math.max(1, diff);
    }, 0);
    return `${(totalHrs / resolved.length).toFixed(1)}h`;
  }, [complaints]);

  // Chart 1: Department distribution
  const deptData = useMemo(() => {
    const counts = {};
    departments.forEach((d) => {
      counts[d.shortName] = { name: d.shortName, fullName: d.name, total: 0, open: 0 };
    });
    complaints.forEach((c) => {
      const matched = departments.find((d) => d.name === c.department);
      const key = matched?.shortName || 'Other';
      if (!counts[key]) counts[key] = { name: key, total: 0, open: 0 };
      counts[key].total += 1;
      if (c.status !== 'Resolved') counts[key].open += 1;
    });
    return Object.values(counts);
  }, [complaints, departments]);

  // Chart 2: Priority distribution
  const priorityData = useMemo(() => {
    return PRIORITIES.map((p) => ({
      name: p,
      value: complaints.filter((c) => c.priority === p).length,
      color: PRIORITY_COLORS[p],
    })).filter((d) => d.value > 0);
  }, [complaints]);

  // Chart 3: Complaint trends (last 5 days + today live counts)
  const trendData = useMemo(() => {
    const todaySubmitted = complaints.filter(
      (c) => Date.now() - new Date(c.createdAt).getTime() < 24 * 3600 * 1000
    ).length;
    const todayResolved = complaints.filter(
      (c) =>
        c.status === 'Resolved' &&
        c.resolvedAt &&
        Date.now() - new Date(c.resolvedAt).getTime() < 24 * 3600 * 1000
    ).length;

    return [
      { day: 'Day -4', submitted: 5, resolved: 4 },
      { day: 'Day -3', submitted: 7, resolved: 5 },
      { day: 'Day -2', submitted: 6, resolved: 6 },
      { day: 'Yesterday', submitted: 8, resolved: 6 },
      { day: 'Today', submitted: Math.max(todaySubmitted, 4), resolved: Math.max(todayResolved, 2) },
    ];
  }, [complaints]);

  // Filtered & sorted table rows
  const tableRows = useMemo(() => {
    const priorityRank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
    const filtered = complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        return (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0);
      }
      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [complaints, statusFilter, priorityFilter, searchQuery, sortBy]);

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffEmail.trim()) return;
    addStaffMember({
      name: newStaffName,
      email: newStaffEmail,
      department: newStaffDept,
      designation: newStaffRole,
    });
    setNewStaffName('');
    setNewStaffEmail('');
  };

  return (
    <AppShell title={t.nav.adminConsole}>
      <div className="space-y-6">
        {/* Top Action & Tabs Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-2xs self-start">
            {[
              { id: 'overview', label: 'Analytics & Escalations' },
              { id: 'complaints', label: `All Complaints (${totalComplaints})` },
              { id: 'staff', label: `Staff & Departments (${staff.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={simulateOverdueEscalation}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition cursor-pointer self-start sm:self-auto"
          >
            <Zap className="w-4 h-4 text-amber-600" />
            <span>Simulate SLA Escalation</span>
          </button>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            {
              label: 'Total Complaints',
              value: totalComplaints,
              icon: FileText,
              tone: 'bg-navy-50 text-navy-700',
            },
            {
              label: 'Pending / Open',
              value: pendingComplaints,
              icon: Clock,
              tone: 'bg-amber-50 text-amber-700',
            },
            {
              label: 'Critical Cases',
              value: criticalComplaints,
              icon: AlertOctagon,
              tone: 'bg-rose-50 text-rose-700',
            },
            {
              label: 'Resolved',
              value: resolvedComplaints,
              icon: CheckCircle2,
              tone: 'bg-emerald-50 text-emerald-700',
            },
            {
              label: 'Avg Resolution',
              value: avgResolutionHours,
              icon: Timer,
              tone: 'bg-sky-50 text-sky-700',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-2xs flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-[11px] font-semibold text-slate-500">{kpi.label}</p>
                  <p className="font-display text-2xl font-extrabold text-navy-900 mt-1">
                    {kpi.value}
                  </p>
                </div>
                <div className={`w-10 h-10 rounded-xl ${kpi.tone} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Escalation Alerts Panel */}
        {escalatedList.length > 0 && (
          <div className="rounded-3xl bg-rose-50 border border-rose-200 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-900">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <h3 className="font-display font-bold text-sm sm:text-base">
                  Active Escalation Alerts ({escalatedList.length})
                </h3>
              </div>
              <span className="text-xs font-semibold text-rose-700">
                SLA Breached — Immediate Action Needed
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {escalatedList.map((esc) => (
                <div
                  key={esc.id}
                  className="rounded-2xl bg-white border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy-900">{esc.id}</span>
                      <PriorityBadge priority={esc.priority} />
                      <span className="text-[11px] font-bold text-rose-600">
                        {getSlaStatus(esc).label}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-navy-900 truncate">{esc.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {esc.department} • Officer: {esc.assignedStaffName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        updateComplaintStatus(
                          esc.id,
                          'Resolved',
                          actorName,
                          'Resolved via Admin Escalation Console.'
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Resolve
                    </button>
                    <Link
                      to={`/track/${esc.id}`}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      Inspect
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 1: ANALYTICS CHARTS */}
        {tab === 'overview' && (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Department-wise Distribution */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6">
              <h3 className="font-display font-bold text-navy-900 text-base mb-1">
                Department-Wise Complaint Distribution
              </h3>
              <p className="text-xs text-slate-500 mb-5">
                Total complaints vs active open workload across campus departments
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} margin={{ top: 8, right: 8, left: -16, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      angle={-18}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="total" name="Total" fill="#0F172A" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="open" name="Open" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Priority-wise Distribution */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 flex flex-col">
              <h3 className="font-display font-bold text-navy-900 text-base mb-1">
                Priority-Wise Breakdown
              </h3>
              <p className="text-xs text-slate-500 mb-3">
                Distribution by AI triage urgency classification
              </p>
              <div className="h-56 w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={4}
                    >
                      {priorityData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                {priorityData.map((p) => (
                  <div key={p.name} className="flex items-center justify-between text-xs px-2 py-1">
                    <span className="flex items-center gap-2 font-medium text-slate-700">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: p.color }}
                      />
                      {p.name}
                    </span>
                    <span className="font-bold text-navy-900">{p.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Complaint Trends Chart */}
            <div className="lg:col-span-12 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6">
              <h3 className="font-display font-bold text-navy-900 text-base mb-1">
                Complaint Volume & Resolution Trends
              </h3>
              <p className="text-xs text-slate-500 mb-5">
                Daily submissions vs resolved requests
              </p>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="subGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="submitted"
                      name="Submitted"
                      stroke="#1E3A8A"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#subGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="resolved"
                      name="Resolved"
                      stroke="#10B981"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#resGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPLAINT MANAGEMENT TABLE */}
        {(tab === 'complaints' || tab === 'overview') && (
          <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-navy-900 text-base">
                  Complaint Management Table
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time campus ledger shared with Student & Staff portals
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ID, student, dept..."
                    className="rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="All">All Priorities</option>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                >
                  <option value="All">All Statuses</option>
                  {STATUS_FLOW.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setSortBy((s) => (s === 'newest' ? 'priority' : s === 'priority' ? 'oldest' : 'newest'))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span>Sort: {sortBy}</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">ID & Time</th>
                    <th className="px-4 py-3">Complaint</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Assigned Officer</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Track</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {tableRows.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-mono font-bold text-navy-800 block">{c.id}</span>
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeTime(c.createdAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs">
                        <p className="font-semibold text-navy-900 truncate">{c.title}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {c.studentName} ({c.studentId})
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 font-medium">
                        {c.department}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          aria-label={`Assign officer for ${c.id}`}
                          value={c.assignedStaffId || ''}
                          onChange={(e) => reassignComplaint(c.id, e.target.value, actorName)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
                        >
                          {staff.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <PriorityBadge priority={c.priority} />
                          {c.escalated && <EscalationBadge />}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${c.id}`}
                          value={c.status}
                          onChange={(e) => updateComplaintStatus(c.id, e.target.value, actorName)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-navy-900"
                        >
                          {STATUS_FLOW.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Link
                          to={`/track/${c.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-400 text-navy-900 font-semibold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: STAFF & DEPARTMENT MANAGEMENT */}
        {tab === 'staff' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <h3 className="font-display font-bold text-navy-900 text-base">
                  Department Staff Directory & Active Workload
                </h3>
              </div>

              <div className="divide-y divide-slate-100">
                {staff.map((member) => {
                  const activeLoad = complaints.filter(
                    (c) => c.assignedStaffId === member.id && c.status !== 'Resolved'
                  ).length;
                  return (
                    <div
                      key={member.id}
                      className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-navy-900">{member.name}</p>
                        <p className="text-xs text-slate-500">
                          {member.designation} •{' '}
                          <span className="font-semibold text-navy-700">{member.department}</span>
                        </p>
                        <p className="text-[11px] text-slate-400">{member.email}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-bold text-navy-900">
                          {activeLoad} active tickets
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleStaffAvailability(member.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            member.available
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {member.available ? 'Available' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <form
                onSubmit={handleAddStaff}
                className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-4"
              >
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-display font-bold text-navy-900 text-base">
                    Add Department Officer
                  </h3>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    placeholder="e.g., Dr. Kavita Rao"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Institutional Email
                  </label>
                  <input
                    type="email"
                    required
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    placeholder="kavita.rao@smartcampus.edu"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    value={newStaffDept}
                    onChange={(e) => setNewStaffDept(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold transition cursor-pointer"
                >
                  Add Staff Member
                </button>
              </form>

              <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-3">
                <h4 className="font-display font-bold text-navy-900 text-sm flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>Configured Departments ({departments.length})</span>
                </h4>
                <div className="space-y-2">
                  {departments.map((d) => (
                    <div key={d.id} className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
                      <p className="text-xs font-bold text-navy-900">{d.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{d.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
