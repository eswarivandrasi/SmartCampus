import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Mic,
  ArrowRight,
  GitMerge,
  ShieldAlert,
  Clock,
  Languages,
  CopyCheck,
  CheckCircle2,
  Building2,
  BarChart3,
  HeartHandshake,
  SearchCheck,
  Menu,
  X,
} from 'lucide-react';
import { SmartCampusLogo } from '../components/Logo';
import { LanguageSwitcher, PriorityBadge } from '../components/Badges';
import { useApp } from '../context/AppContext';
import { runTriageAnalysis } from '../engine/triageEngine';

const DEMO_SNIPPETS = [
  {
    label: 'Exam Hall Ticket',
    title: 'Exam hall ticket missing before tomorrow morning exam',
    description: 'My hall ticket is not showing on the portal and my semester exam starts tomorrow at 9 AM.',
  },
  {
    label: 'Fee Reimbursement',
    title: 'Scholarship fee reimbursement not credited',
    description: 'State scholarship was approved, but accounts ledger still shows pending tuition fee.',
  },
  {
    label: 'Hostel Water',
    title: 'No drinking water in Hostel Block C',
    description: 'There has been a water outage on the 3rd floor since 6 AM.',
  },
  {
    label: 'Wellbeing Support',
    title: 'Severe exam stress and emotional distress',
    description: 'Feeling overwhelmed, anxious, and unable to sleep ahead of finals. Need urgent emotional support.',
  },
];

export function LandingPage() {
  const { t, currentUser, complaints, staff, departments } = useApp();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [previewText, setPreviewText] = useState(DEMO_SNIPPETS[0].description);
  const [previewTitle, setPreviewTitle] = useState(DEMO_SNIPPETS[0].title);

  const liveTriage = runTriageAnalysis({
    title: previewTitle,
    description: previewText,
    selectedCategory: 'auto',
    existingComplaints: complaints,
    staffList: staff,
  });

  const dashboardHref =
    currentUser?.role === 'Administrator'
      ? '/admin'
      : currentUser?.role === 'Department Staff'
      ? '/staff'
      : currentUser
      ? '/student'
      : '/auth';

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-lg border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="focus:outline-none">
            <SmartCampusLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-navy-900 transition">
              {t.nav.features}
            </a>
            <a href="#how-it-works" className="hover:text-navy-900 transition">
              {t.nav.howItWorks}
            </a>
            <a href="#stats" className="hover:text-navy-900 transition">
              {t.nav.impact}
            </a>
            <Link to="/track" className="hover:text-navy-900 transition">
              {t.nav.trackTicket}
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher compact />
            <Link
              to="/auth"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-navy-900 hover:bg-slate-100 transition"
            >
              {currentUser ? t.nav.dashboard : t.nav.signIn}
            </Link>
            <Link
              to={dashboardHref}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-navy-900 text-white hover:bg-navy-800 shadow-sm transition"
            >
              {t.hero.ctaPrimary}
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
              <a href="#features" onClick={() => setMobileMenu(false)} className="py-1.5">
                {t.nav.features}
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenu(false)} className="py-1.5">
                {t.nav.howItWorks}
              </a>
              <a href="#stats" onClick={() => setMobileMenu(false)} className="py-1.5">
                {t.nav.impact}
              </a>
              <Link to="/track" onClick={() => setMobileMenu(false)} className="py-1.5">
                {t.nav.trackTicket}
              </Link>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <LanguageSwitcher compact />
              <Link
                to={dashboardHref}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-navy-900 text-white"
              >
                {t.hero.ctaPrimary}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.18),transparent_45%),radial-gradient(circle_at_85%_30%,rgba(59,130,246,0.22),transparent_45%)] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-22 lg:py-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition"
              >
                <span>{t.hero.ctaSecondary}</span>
              </a>
              <Link
                to="/track"
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-emerald-300 hover:text-emerald-200"
              >
                <SearchCheck className="w-4 h-4" />
                <span>{t.nav.trackTicket}</span>
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                9 Campus Departments
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Voice + Text (EN / TE / HI)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Auto SLA Escalation
              </span>
            </div>
          </div>

          {/* Interactive Live AI Triage Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-white text-slate-900 shadow-2xl border border-white/20 p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    {t.hero.liveDemoBadge}
                  </span>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-navy-50 text-navy-700">
                  Try Live Triage
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {DEMO_SNIPPETS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setPreviewTitle(item.title);
                      setPreviewText(item.description);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      previewTitle === item.title
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                  Sample Student Concern
                </label>
                <textarea
                  rows={2}
                  value={previewText}
                  onChange={(e) => {
                    setPreviewTitle('Custom Inquiry');
                    setPreviewText(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Classified Category</p>
                    <p className="text-sm font-bold text-navy-900 mt-0.5">{liveTriage.category}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Priority Level</p>
                    <div className="mt-1">
                      <PriorityBadge priority={liveTriage.priority} />
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Auto-Routed Department</p>
                    <p className="text-sm font-bold text-emerald-700 flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-4 h-4 shrink-0" />
                      {liveTriage.department}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-medium text-slate-500">Confidence</p>
                    <p className="text-sm font-bold text-navy-900">{liveTriage.confidence}%</p>
                  </div>
                </div>

                {liveTriage.requiresHumanCrisisBanner && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-800 font-medium">
                    Immediate Human Support Triggered: Routed to Counseling Center with 24/7 Helpline guidance.
                  </div>
                )}
              </div>

              <Link
                to="/submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold transition"
              >
                <span>Open Full Smart Submission</span>
                <ArrowRight className="w-4 h-4 text-emerald-400" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-18 sm:py-22 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Built for Modern Campuses
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-navy-900 mt-2">
              From Confusion to Resolution in Seconds
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base">
              Every student request is analyzed, prioritized, deduplicated, and routed with full transparency.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Intelligent AI Triage',
                desc: 'Automatically classifies 9 issue categories, detects urgency signals, generates concise summaries, and recommends next actions.',
                color: 'bg-navy-50 text-navy-700',
              },
              {
                icon: Mic,
                title: 'Voice & Text Submission',
                desc: 'Students can speak naturally in English, Telugu, or Hindi using browser voice recognition or type with file evidence.',
                color: 'bg-emerald-50 text-emerald-700',
              },
              {
                icon: GitMerge,
                title: 'Auto Department Routing',
                desc: 'Zero guesswork. Tickets are instantly assigned to the right department and load-balanced to an available officer.',
                color: 'bg-sky-50 text-sky-700',
              },
              {
                icon: CopyCheck,
                title: 'Duplicate Detection',
                desc: 'Smart text similarity spots existing active campus issues (like hostel water outages) before duplicate queues pile up.',
                color: 'bg-indigo-50 text-indigo-700',
              },
              {
                icon: Clock,
                title: 'SLA Tracking & Auto-Escalation',
                desc: 'Priority-based SLAs monitor every ticket. Overdue unresolved issues trigger automatic escalation alerts to leadership.',
                color: 'bg-amber-50 text-amber-700',
              },
              {
                icon: HeartHandshake,
                title: 'Safe Wellbeing Guardrails',
                desc: 'Distress cases receive Critical routing to human counselors with immediate helpline info—never replacing human care.',
                color: 'bg-rose-50 text-rose-700',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs hover:shadow-md hover:border-emerald-200 transition"
                >
                  <div className={`w-11 h-11 rounded-xl ${feat.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">{feat.title}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-18 sm:py-22 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              End-to-End Workflow
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-navy-900 mt-2">
              How SmartCampus Works
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Submit via Text or Voice',
                desc: 'Student describes their problem in English, Telugu, or Hindi and attaches optional proof.',
                icon: Languages,
              },
              {
                step: '02',
                title: 'AI Classifies & Scores',
                desc: 'Triage engine detects category, urgency priority (Critical–Low), and checks for duplicates.',
                icon: Sparkles,
              },
              {
                step: '03',
                title: 'Auto-Routed to Staff',
                desc: 'Ticket is assigned to the responsible department officer with AI-drafted response suggestions.',
                icon: Building2,
              },
              {
                step: '04',
                title: 'Track & Resolve Live',
                desc: 'Students follow the 5-step timeline, get instant alerts, or reopen cases if unresolved.',
                icon: BarChart3,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl bg-slate-50 border border-slate-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-navy-900 text-emerald-400">
                        STEP {item.step}
                      </span>
                      <Icon className="w-5 h-5 text-navy-700" />
                    </div>
                    <h3 className="font-display text-base font-bold text-navy-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Statistics & CTA */}
      <section id="stats" className="py-16 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-400">
                &lt; 2s
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">AI Triage & Department Routing</p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                {departments.length}
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">Integrated Campus Departments</p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-emerald-400">
                3
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">Languages (EN, తెలుగు, हिन्दी)</p>
            </div>
            <div>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-white">
                100%
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">Transparent Live Ticket Tracking</p>
            </div>
          </div>

          <div className="mt-14 rounded-3xl bg-gradient-to-r from-navy-800 to-emerald-900/60 border border-white/10 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-white">
                Ready to experience SmartCampus live?
              </h3>
              <p className="text-slate-300 text-sm mt-1">
                Switch effortlessly between Student, Department Staff, and Admin views with realistic demo data.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/auth"
                className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 font-bold text-sm transition"
              >
                Launch Interactive Demo
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/15 transition"
              >
                <ShieldAlert className="w-4 h-4 text-emerald-400" />
                <span>Admin Analytics</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-950 text-slate-400 py-10 border-t border-white/10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <SmartCampusLogo dark size="sm" />
          <p className="text-xs text-center sm:text-left">
            SmartCampus – AI-Powered Student Triage & Routing System. Built for Hackathon Demo with LocalStorage persistence.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/auth" className="hover:text-white transition">
              Demo Login
            </Link>
            <Link to="/submit" className="hover:text-white transition">
              Submit Issue
            </Link>
            <Link to="/track" className="hover:text-white transition">
              Track Ticket
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
