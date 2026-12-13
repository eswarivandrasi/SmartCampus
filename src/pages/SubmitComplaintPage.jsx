import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Mic,
  MicOff,
  Upload,
  X,
  FileCheck2,
  Building2,
  UserCheck,
  AlertTriangle,
  CopyCheck,
  HeartHandshake,
  CheckCircle2,
  ArrowRight,
  Send,
  Volume2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { PriorityBadge } from '../components/Badges';
import { CATEGORIES } from '../data/constants';
import { runTriageAnalysis } from '../engine/triageEngine';
import { useApp } from '../context/AppContext';

const VOICE_SAMPLES = [
  {
    label: 'Exam Hall Ticket Missing',
    title: 'Exam hall ticket missing on student portal',
    description:
      'My semester exam starts tomorrow morning and my hall ticket is still not generated on the portal even though my fees are paid.',
  },
  {
    label: 'Fee Reimbursement Issue',
    title: 'Fee reimbursement not credited to ledger',
    description:
      'My scholarship fee reimbursement was approved two weeks ago, but the accounts portal still shows pending balance.',
  },
  {
    label: 'Hostel Water Outage',
    title: 'No water supply in Hostel Block C',
    description:
      'There is no drinking water or bathroom water supply in Hostel Block C 3rd floor since morning.',
  },
  {
    label: 'Attendance Correction',
    title: 'Attendance correction needed for biometric miss',
    description:
      'I attended all morning classes this week, but biometric attendance marked me absent due to sensor failure.',
  },
  {
    label: 'Portal Login Error',
    title: 'Student portal login locked with Error 500',
    description:
      'I am unable to login to the LMS portal and password reset OTP fails with server error.',
  },
  {
    label: 'Urgent Emotional Distress',
    title: 'Urgent emotional distress and exam anxiety',
    description:
      'I am feeling severely overwhelmed, panicked, and emotionally distressed about finals and need immediate support from someone.',
  },
];

export function SubmitComplaintPage() {
  const { currentUser, complaints, staff, language, submitComplaint, addToast, t } = useApp();
  const navigate = useNavigate();

  const [studentName, setStudentName] = useState(currentUser?.name || 'Aarav Sharma');
  const [studentId, setStudentId] = useState(currentUser?.studentId || 'CS24B1042');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('auto');
  const [inputMode, setInputMode] = useState('text');
  const [attachment, setAttachment] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [triagePreview, setTriagePreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const recognitionRef = useRef(null);

  const speechLangMap = {
    en: 'en-IN',
    te: 'te-IN',
    hi: 'hi-IN',
  };

  const toggleVoiceInput = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      addToast(
        'Browser speech recognition is unavailable here. Use "Try Sample Voice Transcript" to simulate voice input!',
        'info'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLangMap[language] || 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setInputMode('voice');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
        if (!title.trim()) {
          setTitle(transcript.slice(0, 65));
        }
        setInputMode('voice');
        addToast('Voice transcript captured!', 'success');
      };

      recognition.onerror = () => {
        setIsListening(false);
        addToast(
          'Microphone permission denied or unavailable. You can use a sample voice transcript.',
          'warning'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      addToast('Unable to start voice recognition.', 'warning');
    }
  };

  const handleSampleVoice = (sample) => {
    setTitle(sample.title);
    setDescription(sample.description);
    setInputMode('voice');
    setFormError('');
    const result = runTriageAnalysis({
      title: sample.title,
      description: sample.description,
      selectedCategory,
      existingComplaints: complaints,
      staffList: staff,
    });
    setTriagePreview(result);
    addToast('Voice sample loaded & AI Triage previewed', 'info');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      addToast('Please upload a file smaller than 1.5 MB for demo storage.', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAttachment({
        name: file.name,
        type: file.type,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        dataUrl: reader.result,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = () => {
    setFormError('');
    if (!title.trim() || description.trim().length < 10) {
      setFormError('Please enter a complaint title and at least 10 characters in the description to run AI Triage.');
      return null;
    }
    const result = runTriageAnalysis({
      title,
      description,
      selectedCategory,
      existingComplaints: complaints,
      staffList: staff,
    });
    setTriagePreview(result);
    return result;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!studentName.trim() || !studentId.trim()) {
      setFormError('Student Name and Student ID are required.');
      return;
    }
    if (!title.trim() || description.trim().length < 10) {
      setFormError('Please provide both a complaint title and detailed description.');
      return;
    }

    // Always run fresh triage right before submission so preview and final routing match
    const finalTriage =
      triagePreview ||
      runTriageAnalysis({
        title,
        description,
        selectedCategory,
        existingComplaints: complaints,
        staffList: staff,
      });

    if (!triagePreview) {
      setTriagePreview(finalTriage);
      return; // Let student review the AI classification result before final confirmation!
    }

    const created = submitComplaint({
      studentName,
      studentId,
      title,
      description,
      triageResult: finalTriage,
      attachment,
      inputMode,
    });
    setSubmittedTicket(created);
  };

  if (submittedTicket) {
    return (
      <AppShell title={t.submit.pageTitle}>
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-sm p-8 text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="font-mono text-sm font-bold px-3 py-1 rounded-full bg-navy-900 text-emerald-400">
              {submittedTicket.id}
            </span>
            <h2 className="font-display text-2xl font-extrabold text-navy-900 mt-3">
              {t.submit.successTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.submit.successDesc}</p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-left grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Assigned Department</p>
              <p className="font-bold text-navy-900">{submittedTicket.department}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Assigned Officer</p>
              <p className="font-bold text-navy-900">{submittedTicket.assignedStaffName}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Priority Level</p>
              <div className="mt-1">
                <PriorityBadge priority={submittedTicket.priority} />
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500">Current Status</p>
              <p className="font-bold text-emerald-700">{submittedTicket.status}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/track/${submittedTicket.id}`)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm cursor-pointer"
            >
              <span>Track Live Timeline</span>
              <ArrowRight className="w-4 h-4 text-emerald-400" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedTicket(null);
                setTitle('');
                setDescription('');
                setAttachment(null);
                setTriagePreview(null);
              }}
              className="px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
            >
              Submit Another
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={t.submit.pageTitle}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-600 max-w-2xl">{t.submit.pageSubtitle}</p>
          <div className="flex items-center gap-2">
            <select
              aria-label={t.submit.sampleVoice}
              defaultValue=""
              onChange={(e) => {
                const idx = Number(e.target.value);
                if (!Number.isNaN(idx) && VOICE_SAMPLES[idx]) {
                  handleSampleVoice(VOICE_SAMPLES[idx]);
                }
              }}
              className="rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 px-3 py-2 text-xs font-semibold cursor-pointer focus:outline-none"
            >
              <option value="" disabled>
                ⚡ {t.submit.sampleVoice}
              </option>
              {VOICE_SAMPLES.map((s, idx) => (
                <option key={s.label} value={idx}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 sm:p-7 space-y-5"
          >
            {formError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.submit.studentName}
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.submit.studentId}
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.submit.complaintTitle}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setTriagePreview(null);
                }}
                placeholder={t.submit.titlePlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  {t.submit.description}
                </label>
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isListening
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-navy-50 text-navy-700 hover:bg-navy-100'
                  }`}
                >
                  {isListening ? (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      <span>{t.submit.stopVoice}</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>{t.submit.voiceInput}</span>
                    </>
                  )}
                </button>
              </div>

              {isListening && (
                <div className="mb-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800 flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
                  <span>{t.submit.voiceListening}</span>
                </div>
              )}

              <textarea
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setTriagePreview(null);
                }}
                placeholder={t.submit.descPlaceholder}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {inputMode === 'voice' && (
                <p className="text-[11px] text-emerald-700 font-medium mt-1">
                  ✓ Captured via Voice Input mode
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.submit.category}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setTriagePreview(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="auto">{t.submit.autoDetect}</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories?.[cat] || cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Attachment Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.submit.attachment}
              </label>
              {!attachment ? (
                <label className="flex items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 hover:border-emerald-400 bg-slate-50/60 px-4 py-5 cursor-pointer transition">
                  <Upload className="w-5 h-5 text-slate-400" />
                  <span className="text-xs font-medium text-slate-600">
                    {t.submit.uploadHint}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {attachment.type?.startsWith('image/') ? (
                      <img
                        src={attachment.dataUrl}
                        alt={attachment.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center shrink-0">
                        <FileCheck2 className="w-6 h-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-navy-900 truncate">
                        {attachment.name}
                      </p>
                      <p className="text-[11px] text-slate-500">{attachment.sizeKb} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleAnalyze}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-navy-900 text-navy-900 hover:bg-navy-50 font-bold text-sm transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>{t.submit.analyzeBtn}</span>
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm shadow-sm transition cursor-pointer"
              >
                <Send className="w-4 h-4 text-emerald-400" />
                <span>
                  {triagePreview ? t.submit.submitBtn : 'Analyze & Submit'}
                </span>
              </button>
            </div>
          </form>

          {/* Right: Live AI Triage & Routing Result Panel */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl bg-white border border-slate-200/80 shadow-xs p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-navy-900 text-sm">
                      {t.submit.triagePreviewTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Modular AI Triage Engine • Pre-submission verification
                    </p>
                  </div>
                </div>
              </div>

              {!triagePreview ? (
                <div className="py-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    Ready to Analyze Your Concern
                  </p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                    Enter your issue details or choose a sample voice prompt, then click{' '}
                    <span className="font-semibold text-navy-900">"{t.submit.analyzeBtn}"</span>{' '}
                    to inspect category, priority, department routing, and duplicate checks before submitting.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Wellbeing Crisis & Disclaimer Banner */}
                  {triagePreview.isWellbeing && (
                    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-2">
                      <div className="flex items-start gap-2.5">
                        <HeartHandshake className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div className="space-y-1.5">
                          <p className="text-xs font-bold text-rose-900">
                            Human Wellbeing Support Guidance
                          </p>
                          <p className="text-xs text-rose-800 leading-relaxed">
                            {t.submit.wellbeingDisclaimer}
                          </p>
                          {triagePreview.requiresHumanCrisisBanner && (
                            <p className="text-xs font-bold text-rose-900 bg-white/80 rounded-xl p-2.5 border border-rose-200">
                              {t.submit.wellbeingEmergency}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Duplicate Complaint Alert */}
                  {triagePreview.duplicates?.length > 0 && (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2.5">
                      <div className="flex items-center gap-2 text-amber-900">
                        <CopyCheck className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="text-xs font-bold">{t.submit.duplicateWarning}</span>
                      </div>
                      <div className="space-y-2">
                        {triagePreview.duplicates.map((dup) => (
                          <Link
                            key={dup.id}
                            to={`/track/${dup.id}`}
                            className="block rounded-xl bg-white border border-amber-200/80 p-2.5 hover:border-amber-400 transition"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-mono font-bold text-navy-700">{dup.id}</span>
                              <span className="font-bold text-amber-700">
                                {dup.similarity}% similar • {dup.status}
                              </span>
                            </div>
                            <p className="text-xs font-medium text-slate-800 mt-1 truncate">
                              {dup.title}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                      <p className="text-[11px] font-medium text-slate-500">
                        {t.submit.detectedCategory}
                      </p>
                      <p className="text-sm font-bold text-navy-900 mt-1">
                        {triagePreview.category}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                        {triagePreview.confidence}% match confidence
                      </p>
                    </div>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                      <p className="text-[11px] font-medium text-slate-500">
                        {t.submit.assignedPriority}
                      </p>
                      <div className="mt-1.5">
                        <PriorityBadge priority={triagePreview.priority} />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        SLA Window: {triagePreview.slaHours}h
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-navy-900 text-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-300 font-medium">
                        {t.submit.targetDept}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                        <Building2 className="w-3.5 h-3.5" />
                        {triagePreview.department}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/10">
                      <span className="text-[11px] text-slate-300 font-medium">
                        {t.submit.assignedStaff}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                        {triagePreview.assignedStaffName}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                        {t.submit.aiSummary}
                      </p>
                      <p className="text-slate-600 mt-1 bg-slate-50 rounded-xl p-3 border border-slate-200/70 leading-relaxed">
                        {triagePreview.summary}
                      </p>
                    </div>

                    <div>
                      <p className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                        {t.submit.nextAction}
                      </p>
                      <p className="text-slate-600 mt-1 bg-emerald-50/50 rounded-xl p-3 border border-emerald-200/70 leading-relaxed">
                        {triagePreview.recommendedAction}
                      </p>
                    </div>

                    <div className="flex items-start gap-2 text-[11px] text-slate-500 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{triagePreview.urgencyReason}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
