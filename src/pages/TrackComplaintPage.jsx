import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Building2,
  UserCheck,
  Calendar,
  Clock,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  FileText,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SmartCampusLogo } from '../components/Logo';
import {
  PriorityBadge,
  StatusBadge,
  EscalationBadge,
  LanguageSwitcher,
  formatDateTime,
} from '../components/Badges';
import { STATUS_FLOW } from '../data/constants';
import { getSlaStatus } from '../engine/escalationEngine';
import { useApp } from '../context/AppContext';

export function TrackComplaintPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { complaints, currentUser, reopenComplaint, t } = useApp();

  const [query, setQuery] = useState(id || '');
  const [selectedId, setSelectedId] = useState(id || complaints[0]?.id || '');
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopenError, setReopenError] = useState('');

  useEffect(() => {
    if (id) {
      setQuery(id);
      setSelectedId(id);
    }
  }, [id]);

  const activeComplaint = complaints.find(
    (c) => c.id.toLowerCase() === (selectedId || '').trim().toLowerCase()
  );

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    setSelectedId(cleaned);
    navigate(`/track/${cleaned}`);
  };

  const handleReopenSubmit = (e) => {
    e.preventDefault();
    if (reopenReason.trim().length < 5) {
      setReopenError('Please provide a clear reason (at least 5 characters) to reopen this ticket.');
      return;
    }
    reopenComplaint(
      activeComplaint.id,
      reopenReason,
      currentUser?.name || activeComplaint.studentName
    );
    setReopenReason('');
    setReopenError('');
    setReopenOpen(false);
  };

  const currentStageIdx = activeComplaint
    ? Math.max(0, STATUS_FLOW.indexOf(activeComplaint.status))
    : 0;

  const sla = activeComplaint ? getSlaStatus(activeComplaint) : null;

  const content = (
    <div className="space-y-6">
      {/* Search Card */}
      <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">{t.track.pageTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{t.track.pageSubtitle}</p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.track.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold transition cursor-pointer shrink-0"
          >
            {t.track.searchBtn}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Quick Select:</span>
          {complaints.slice(0, 6).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setQuery(c.id);
                setSelectedId(c.id);
                navigate(`/track/${c.id}`);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition cursor-pointer ${
                activeComplaint?.id === c.id
                  ? 'bg-navy-900 text-emerald-400 border-navy-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {c.id}
            </button>
          ))}
        </div>
      </div>

      {!activeComplaint ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-3">
          <FileText className="w-11 h-11 text-slate-300 mx-auto" />
          <h3 className="font-display font-bold text-navy-900 text-lg">
            No Complaint Found for "{selectedId}"
          </h3>
          <p className="text-sm text-slate-500">
            Verify the Complaint ID (e.g., SC-2026-1001) or pick one of the recent tickets above.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Ticket Header & Routing Summary */}
          <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold px-3 py-1 rounded-lg bg-navy-900 text-emerald-400">
                    {activeComplaint.id}
                  </span>
                  <PriorityBadge priority={activeComplaint.priority} />
                  <StatusBadge status={activeComplaint.status} />
                  {(activeComplaint.escalated || sla?.isOverdue) && <EscalationBadge />}
                  {activeComplaint.reopened && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                      Reopened
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-navy-900">
                  {activeComplaint.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Submitted by <span className="font-semibold text-slate-700">{activeComplaint.studentName}</span> ({activeComplaint.studentId}) • Category:{' '}
                  <span className="font-semibold text-slate-700">{activeComplaint.category}</span>
                </p>
              </div>

              {activeComplaint.status === 'Resolved' && (
                <button
                  type="button"
                  onClick={() => setReopenOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.track.reopenBtn}</span>
                </button>
              )}
            </div>

            {reopenOpen && (
              <form
                onSubmit={handleReopenSubmit}
                className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-3"
              >
                <p className="text-sm font-bold text-amber-950">{t.track.reopenTitle}</p>
                {reopenError && <p className="text-xs text-rose-700 font-medium">{reopenError}</p>}
                <div>
                  <label className="block text-xs font-semibold text-amber-900 mb-1">
                    {t.track.reopenReasonLabel}
                  </label>
                  <textarea
                    rows={2}
                    value={reopenReason}
                    onChange={(e) => setReopenReason(e.target.value)}
                    placeholder={t.track.reopenPlaceholder}
                    className="w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold cursor-pointer"
                  >
                    {t.track.confirmReopen}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReopenOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* 5-Stage Progress Workflow */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                {t.track.workflowTitle}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {STATUS_FLOW.map((stage, idx) => {
                  const completed = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  return (
                    <div
                      key={stage}
                      className={`rounded-2xl border p-3 transition ${
                        isCurrent
                          ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
                          : completed
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                          : 'bg-slate-50 text-slate-400 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>0{idx + 1}</span>
                        {completed && (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              isCurrent ? 'text-emerald-400' : 'text-emerald-600'
                            }`}
                          />
                        )}
                      </div>
                      <p className="text-xs font-bold mt-1.5">
                        {t.statuses?.[stage] || stage}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Routing Metadata */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                  Assigned Department
                </p>
                <p className="text-sm font-bold text-navy-900 mt-1">{activeComplaint.department}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Assigned Staff
                </p>
                <p className="text-sm font-bold text-navy-900 mt-1">
                  {activeComplaint.assignedStaffName}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-navy-600" />
                  Submission Date
                </p>
                <p className="text-sm font-bold text-navy-900 mt-1">
                  {formatDateTime(activeComplaint.createdAt)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  SLA Timer
                </p>
                <p
                  className={`text-sm font-bold mt-1 ${
                    sla?.isOverdue ? 'text-rose-600' : 'text-navy-900'
                  }`}
                >
                  {sla?.label}
                </p>
              </div>
            </div>

            {/* Original Description & AI Summary */}
            <div className="grid lg:grid-cols-2 gap-4 pt-1">
              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Original Submission (Preserved)
                </p>
                <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {activeComplaint.description}
                </p>
                {activeComplaint.attachment && (
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <p className="text-[11px] font-semibold text-slate-500 mb-1.5">
                      Attachment: {activeComplaint.attachment.name}
                    </p>
                    {activeComplaint.attachment.type?.startsWith('image/') && (
                      <img
                        src={activeComplaint.attachment.dataUrl}
                        alt={activeComplaint.attachment.name}
                        className="max-h-40 rounded-xl border border-slate-200 object-contain"
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-navy-50/60 border border-navy-100 p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-navy-700 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  AI Triage Summary & Recommended Action
                </p>
                <p className="text-sm text-navy-900 font-medium leading-relaxed">
                  {activeComplaint.summary}
                </p>
                <p className="text-xs text-slate-600 bg-white/80 rounded-xl p-2.5 border border-navy-100">
                  <span className="font-semibold text-navy-800">Next Action:</span>{' '}
                  {activeComplaint.recommendedAction}
                </p>
                {activeComplaint.escalated && (
                  <p className="text-xs text-rose-700 font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Auto-escalated due to exceeded SLA window.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Timeline + Staff Responses */}
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6">
              <h4 className="font-display font-bold text-navy-900 text-base mb-5">
                {t.track.timelineTitle}
              </h4>
              <div className="space-y-5 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {(activeComplaint.timeline || []).map((item) => (
                  <div key={item.id} className="relative pl-8">
                    <span className="absolute left-1 top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-500 ring-4 ring-white border border-emerald-700" />
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-navy-900">{item.title}</p>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatDateTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{item.description}</p>
                    <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                      By {item.actor}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6">
              <h4 className="font-display font-bold text-navy-900 text-base mb-5 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600" />
                <span>{t.track.responsesTitle}</span>
              </h4>
              {!activeComplaint.comments?.length ? (
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-6 text-center text-xs text-slate-500">
                  {t.track.noResponses}
                </div>
              ) : (
                <div className="space-y-3.5">
                  {activeComplaint.comments.map((cmt) => (
                    <div
                      key={cmt.id}
                      className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-navy-900">
                          {cmt.author}{' '}
                          <span className="text-[11px] font-medium text-emerald-700">
                            ({cmt.role})
                          </span>
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTime(cmt.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{cmt.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (currentUser) {
    return <AppShell title={t.track.pageTitle}>{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex items-center justify-between">
        <Link to="/">
          <SmartCampusLogo />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher compact />
          <Link
            to="/auth"
            className="px-4 py-2 rounded-xl bg-navy-900 text-white text-xs font-bold"
          >
            {t.nav.signIn}
          </Link>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">{content}</main>
    </div>
  );
}
