import React from 'react';
import { AlertTriangle, Globe } from 'lucide-react';
import { PRIORITY_STYLES, STATUS_STYLES } from '../data/constants';
import { LANGUAGES } from '../i18n/translations';
import { useApp } from '../context/AppContext';

export function PriorityBadge({ priority }) {
  const { t } = useApp();
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  const label = t.priorities?.[priority] || priority;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {label}
    </span>
  );
}

export function StatusBadge({ status }) {
  const { t } = useApp();
  const cls = STATUS_STYLES[status] || STATUS_STYLES.Submitted;
  const label = t.statuses?.[status] || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}

export function EscalationBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-600 text-white shadow-xs">
      <AlertTriangle className="w-3 h-3" />
      Escalated
    </span>
  );
}

export function LanguageSwitcher({ compact = false, dark = false }) {
  const { language, setLanguage } = useApp();

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium transition ${
        dark
          ? 'border-white/15 bg-white/10 text-white'
          : 'border-slate-200 bg-white text-slate-700 shadow-2xs'
      }`}
    >
      <Globe className={`w-3.5 h-3.5 ${dark ? 'text-emerald-400' : 'text-navy-700'}`} />
      {compact ? (
        <select
          aria-label="Language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-transparent focus:outline-none cursor-pointer pr-1 font-medium"
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code} className="text-slate-900">
              {l.nativeLabel}
            </option>
          ))}
        </select>
      ) : (
        <div className="flex items-center gap-1">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                language === l.code
                  ? 'bg-navy-900 text-white font-semibold'
                  : dark
                  ? 'text-slate-200 hover:bg-white/10'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {l.nativeLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatDateTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
