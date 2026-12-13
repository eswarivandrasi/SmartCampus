import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Send,
  CheckCircle2,
  UserPlus,
  ExternalLink,
  AlertTriangle,
  Clock,
  Briefcase,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import {
  PriorityBadge,
  StatusBadge,
  EscalationBadge,
  formatDateTime,
  formatRelativeTime,
} from '../components/Badges';
import { CATEGORIES, PRIORITIES, STATUS_FLOW } from '../data/constants';
import { generateSuggestedStaffResponse } from '../engine/triageEngine';
import { getSlaStatus } from '../engine/escalationEngine';
import { useApp } from '../context/AppContext';

export function StaffDashboard() {
  const {
    currentUser,
    complaints,
    staff,
    updateComplaintStatus,
    addStaffComment,
    reassignComplaint,
    t,
  } = useApp();

  const [scope, setScope] = useState('department'); // 'department' | 'all'
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(complaints[0]?.id || null);
  const [replyText, setReplyText] = useState('');

  const userDept = currentUser?.department;
  const isStaffUser = currentUser?.role === 'Department Staff';

  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      if (scope === 'department' && isStaffUser && userDept) {
        const matchesDept = c.department === userDept;
        const matchesStaff = c.assignedStaffName === currentUser?.name;
        if (!matchesDept && !matchesStaff) return false;
      }
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hit =
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q) ||
          c.studentId.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    complaints,
    scope,
    isStaffUser,
    userDept,
    currentUser,
    categoryFilter,
    priorityFilter,
    statusFilter,
    searchQuery,
  ]);

  const activeCase =
    filteredComplaints.find((c) => c.id === selectedId) || filteredComplaints[0] || null;

  const actorName = currentUser?.name || 'Department Officer';

  const handleUseAiDraft = () => {
    if (!activeCase) return;
    const draft = generateSuggestedStaffResponse(activeCase);
    setReplyText(draft);
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!activeCase || !replyText.trim()) return;
    addStaffComment(activeCase.id, replyText, actorName, currentUser?.role || 'Department Staff');
    setReplyText('');
  };

  return (
    <AppShell title={t.nav.staffWorkspace}>
      <div className="space-y-6">
        {/* Top Filter Bar */}
        <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-navy-900 text-emerald-400 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-navy-900 text-base">
                  {isStaffUser && scope === 'department'
                    ? `${userDept} Queue`
                    : 'Campus-Wide Support Queue'}
                </h2>
                <p className="text-xs text-slate-500">
                  Manage assigned tickets, post responses, reassign cases, or resolve with AI drafts.
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold self-start">
              <button
                type="button"
                onClick={() => setScope('department')}
                className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                  scope === 'department' ? 'bg-white text-navy-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                My Department
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${
                  scope === 'all' ? 'bg-white text-navy-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                All Complaints ({complaints.length})
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, student, keyword..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Statuses</option>
              {STATUS_FLOW.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Split Pane: Queue List + Active Case Management */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue List */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Matching Cases ({filteredComplaints.length})
              </span>
            </div>

            {filteredComplaints.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <p>No cases match your current filters.</p>
                {scope === 'department' && (
                  <button
                    type="button"
                    onClick={() => setScope('all')}
                    className="text-emerald-700 font-semibold underline cursor-pointer"
                  >
                    Switch to All Complaints
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
                {filteredComplaints.map((c) => {
                  const isSelected = activeCase?.id === c.id;
                  const sla = getSlaStatus(c);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(c.id);
                        setReplyText('');
                      }}
                      className={`w-full text-left p-4 transition cursor-pointer border-l-4 ${
                        isSelected
                          ? 'bg-navy-50/70 border-l-emerald-500'
                          : 'hover:bg-slate-50 border-l-transparent'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-navy-700">{c.id}</span>
                        <span className="text-[11px] text-slate-400">
                          {formatRelativeTime(c.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-navy-900 mt-1 line-clamp-1">{c.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {c.studentName} • {c.department}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        <PriorityBadge priority={c.priority} />
                        <StatusBadge status={c.status} />
                        {(c.escalated || sla.isOverdue) && <EscalationBadge />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Case Action Workbench */}
          <div className="lg:col-span-7">
            {!activeCase ? (
              <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center text-sm text-slate-500">
                Select a complaint from the queue to inspect and manage it.
              </div>
            ) : (
              <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-navy-900 text-emerald-400">
                        {activeCase.id}
                      </span>
                      <PriorityBadge priority={activeCase.priority} />
                      <StatusBadge status={activeCase.status} />
                      {activeCase.escalated && <EscalationBadge />}
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-navy-900">
                      {activeCase.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Student: <span className="font-semibold text-slate-700">{activeCase.studentName}</span> ({activeCase.studentId}) • Submitted{' '}
                      {formatDateTime(activeCase.createdAt)}
                    </p>
                  </div>

                  <Link
                    to={`/track/${activeCase.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-navy-900 hover:bg-slate-50 shrink-0"
                  >
                    <span>Student View</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* SLA & AI Insight */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs space-y-1">
                    <span className="text-slate-500 font-medium flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      SLA Status
                    </span>
                    <p
                      className={`font-bold text-sm ${
                        getSlaStatus(activeCase).isOverdue ? 'text-rose-600' : 'text-navy-900'
                      }`}
                    >
                      {getSlaStatus(activeCase).label} ({activeCase.slaHours}h target)
                    </p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-3.5 text-xs space-y-1">
                    <span className="text-emerald-800 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI Recommended Action
                    </span>
                    <p className="text-emerald-950 leading-snug">{activeCase.recommendedAction}</p>
                  </div>
                </div>

                {/* Original Description */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Student Description
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {activeCase.description}
                  </p>
                  {activeCase.reopened && (
                    <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-xs text-amber-900 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Reopened Reason:</strong> {activeCase.reopenReason}
                      </span>
                    </div>
                  )}
                </div>

                {/* Controls: Update Status + Reassign */}
                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Update Status
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={activeCase.status}
                        onChange={(e) =>
                          updateComplaintStatus(activeCase.id, e.target.value, actorName)
                        }
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {STATUS_FLOW.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      {activeCase.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateComplaintStatus(
                              activeCase.id,
                              'Resolved',
                              actorName,
                              'Marked resolved by department officer.'
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer shrink-0 transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <UserPlus className="w-3.5 h-3.5 text-navy-700" />
                      <span>Assign / Reassign Officer</span>
                    </label>
                    <select
                      value={activeCase.assignedStaffId || ''}
                      onChange={(e) => reassignComplaint(activeCase.id, e.target.value, actorName)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.department}){!s.available ? ' [Unavailable]' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Staff Response Composer with AI Suggested Draft */}
                <form onSubmit={handleSendReply} className="space-y-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-700">
                      Add Comment / Response to Student
                    </label>
                    <button
                      type="button"
                      onClick={handleUseAiDraft}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-50 hover:bg-navy-100 text-navy-800 text-xs font-semibold transition cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Generate AI Suggested Response</span>
                    </button>
                  </div>

                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write an official update or click 'Generate AI Suggested Response'..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!replyText.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-45 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Post Response</span>
                    </button>
                  </div>
                </form>

                {/* Conversation History */}
                {activeCase.comments?.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Previous Responses ({activeCase.comments.length})
                    </p>
                    {activeCase.comments.map((cmt) => (
                      <div
                        key={cmt.id}
                        className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-navy-900">{cmt.author}</span>
                          <span className="text-slate-400">{formatDateTime(cmt.timestamp)}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{cmt.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
