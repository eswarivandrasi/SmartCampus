import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  GraduationCap,
  Briefcase,
  ArrowRight,
  Info,
  Lock,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_USERS } from '../data/seedData';
import { SmartCampusLogo } from '../components/Logo';
import { LanguageSwitcher } from '../components/Badges';

export function AuthPage() {
  const { t, login, register, loginWithDemoRole, departments } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [role, setRole] = useState('Student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('aarav.sharma@smartcampus.edu');
  const [password, setPassword] = useState('demo1234');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState(departments[0]?.name || 'Academic Department');
  const [error, setError] = useState('');

  const routeByRole = (userRole) => {
    if (userRole === 'Administrator') navigate('/admin');
    else if (userRole === 'Department Staff') navigate('/staff');
    else navigate('/student');
  };

  const handleDemoClick = (demoUser) => {
    const user = loginWithDemoRole(demoUser.id);
    routeByRole(user.role);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid institutional email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters for demo sign-in.');
      return;
    }

    if (mode === 'register') {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      const res = register({ name, email, role, studentId, department });
      if (res.ok) routeByRole(res.user.role);
    } else {
      const res = login({ email, role });
      if (res.ok) routeByRole(res.user.role);
    }
  };

  const roleCards = [
    { id: 'Student', label: t.auth.student, icon: GraduationCap },
    { id: 'Department Staff', label: t.auth.staff, icon: Briefcase },
    { id: 'Administrator', label: t.auth.admin, icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-4 flex items-center justify-between">
        <Link to="/">
          <SmartCampusLogo />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher compact />
          <Link to="/" className="text-xs font-semibold text-slate-600 hover:text-navy-900">
            ← Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left: Demo Role Selector & Architecture Notice */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-navy-900 text-white p-6 shadow-xl border border-navy-800">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-white">
                  {t.auth.demoBannerTitle}
                </h2>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  {t.auth.demoBannerDesc}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-2.5 text-[11px]">
              <div className="rounded-lg bg-white/5 px-3 py-2">
                <span className="text-slate-400 block">Current Session</span>
                <span className="font-semibold text-emerald-300">Demo LocalStorage</span>
              </div>
              <div className="rounded-lg bg-white/5 px-3 py-2">
                <span className="text-slate-400 block">Production Target</span>
                <span className="font-semibold text-white flex items-center gap-1">
                  <Lock className="w-3 h-3 text-sky-400" />
                  University SSO / JWT
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-display font-bold text-navy-900 text-base">
                {t.auth.quickDemoTitle}
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Click any persona below to enter immediately with realistic pre-populated campus data:
            </p>

            <div className="space-y-2.5">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleDemoClick(u)}
                  className="w-full text-left rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 px-4 py-3 flex items-center justify-between gap-3 transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-navy-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {u.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy-900 truncate">{u.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {u.role} • {u.department}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0 transition" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Standard Login / Registration Form */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-navy-900">
                  {mode === 'login' ? t.auth.loginTitle : t.auth.registerTitle}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Choose your role and credentials to access your dedicated workspace.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    mode === 'login' ? 'bg-white text-navy-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  {t.auth.signInBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    mode === 'register' ? 'bg-white text-navy-900 shadow-2xs' : 'text-slate-600'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {t.auth.roleLabel}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {roleCards.map((rc) => {
                    const Icon = rc.icon;
                    const active = role === rc.id;
                    return (
                      <button
                        key={rc.id}
                        type="button"
                        onClick={() => setRole(rc.id)}
                        className={`rounded-xl border p-3 text-center transition cursor-pointer flex flex-col items-center gap-1.5 ${
                          active
                            ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${active ? 'text-emerald-400' : 'text-navy-700'}`} />
                        <span className="text-xs font-semibold">{rc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mode === 'register' && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.auth.nameLabel}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Priya Sharma"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.auth.studentIdLabel}
                    </label>
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g., CS26B1088"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}

              {mode === 'register' && role === 'Department Staff' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.auth.departmentLabel}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.auth.emailLabel}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@smartcampus.edu"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.auth.passwordLabel}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{mode === 'login' ? t.auth.signInBtn : t.auth.registerBtn}</span>
                <ArrowRight className="w-4 h-4 text-emerald-400" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode(mode === 'login' ? 'register' : 'login');
                }}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                {mode === 'login' ? t.auth.switchToRegister : t.auth.switchToLogin}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
