import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  DEMO_USERS,
  INITIAL_DEPARTMENTS,
  INITIAL_STAFF,
  createSeedComplaints,
  createSeedNotifications,
} from '../data/seedData';
import { evaluateAutoEscalations } from '../engine/escalationEngine';
import { useTranslation } from '../i18n/translations';

const STORAGE_KEY = 'smartcampus_db_v1';

function buildInitialState() {
  return {
    complaints: createSeedComplaints(),
    staff: INITIAL_STAFF,
    departments: INITIAL_DEPARTMENTS,
    notifications: createSeedNotifications(),
    users: DEMO_USERS,
    currentUser: null,
    language: 'en',
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw);
    return {
      ...buildInitialState(),
      ...parsed,
    };
  } catch {
    return buildInitialState();
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);

  const t = useTranslation(state.language);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Failed to persist SmartCampus state to LocalStorage:', err);
    }
  }, [state]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushNotification = useCallback((notif) => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      read: false,
      timestamp: new Date().toISOString(),
      targetRoles: ['Student', 'Department Staff', 'Administrator'],
      ...notif,
    };
    setState((prev) => ({
      ...prev,
      notifications: [newNotif, ...prev.notifications].slice(0, 50),
    }));
  }, []);

  // Periodic escalation check
  const runEscalationCheck = useCallback(() => {
    setState((prev) => {
      const { updatedComplaints, newlyEscalated } = evaluateAutoEscalations(prev.complaints);
      if (newlyEscalated.length === 0) return prev;

      const escNotifs = newlyEscalated.map((c) => ({
        id: `notif-esc-${c.id}-${Date.now()}`,
        type: 'escalation',
        title: `Escalation Alert: ${c.id}`,
        message: `${c.title} exceeded its ${c.slaHours || 24}h SLA and was auto-escalated.`,
        complaintId: c.id,
        targetRoles: ['Administrator', 'Department Staff', 'Student'],
        read: false,
        timestamp: new Date().toISOString(),
      }));

      return {
        ...prev,
        complaints: updatedComplaints,
        notifications: [...escNotifs, ...prev.notifications].slice(0, 50),
      };
    });
  }, []);

  useEffect(() => {
    runEscalationCheck();
    const timer = setInterval(runEscalationCheck, 60000);
    return () => clearInterval(timer);
  }, [runEscalationCheck]);

  const setLanguage = (lang) => {
    setState((prev) => ({ ...prev, language: lang }));
  };

  // Auth Actions
  const loginWithDemoRole = (demoUserId) => {
    const found = state.users.find((u) => u.id === demoUserId) || DEMO_USERS[0];
    setState((prev) => ({ ...prev, currentUser: found }));
    addToast(`Signed in as ${found.name} (${found.role})`, 'success');
    return found;
  };

  const login = ({ email, role }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const matched = state.users.find(
      (u) => u.email.toLowerCase() === cleanEmail && (!role || u.role === role)
    );
    if (matched) {
      setState((prev) => ({ ...prev, currentUser: matched }));
      addToast(`Welcome back, ${matched.name}!`, 'success');
      return { ok: true, user: matched };
    }
    // In demo mode, allow signing in with any valid email + selected role by creating a session profile
    const fallbackName = cleanEmail.split('@')[0]?.replace(/[._]/g, ' ') || 'Demo User';
    const formattedName = fallbackName.replace(/\b\w/g, (c) => c.toUpperCase());
    const user = {
      id: `usr-${Date.now()}`,
      name: formattedName,
      studentId: role === 'Student' ? 'SC24B9001' : role === 'Administrator' ? 'ADM-DEMO' : 'EMP-DEMO',
      email: cleanEmail,
      role: role || 'Student',
      department: role === 'Department Staff' ? 'Academic Department' : 'Computer Science',
      avatarInitials: formattedName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, user],
      currentUser: user,
    }));
    addToast(`Demo session started for ${user.name} (${user.role})`, 'success');
    return { ok: true, user };
  };

  const register = ({ name, email, role, studentId, department }) => {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const initials = cleanName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const newUser = {
      id: `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role,
      studentId: studentId || (role === 'Student' ? `SC26B${Math.floor(100 + Math.random() * 899)}` : 'EMP-NEW'),
      department: department || (role === 'Student' ? 'General Engineering' : 'Academic Department'),
      avatarInitials: initials || 'SC',
    };

    setState((prev) => {
      let nextStaff = prev.staff;
      if (role === 'Department Staff') {
        nextStaff = [
          ...prev.staff,
          {
            id: `stf-${Date.now()}`,
            name: cleanName,
            email: cleanEmail,
            department: newUser.department,
            designation: 'Support Officer',
            available: true,
          },
        ];
      }
      return {
        ...prev,
        users: [...prev.users, newUser],
        staff: nextStaff,
        currentUser: newUser,
      };
    });
    addToast(`Account created for ${cleanName} (${role})`, 'success');
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUser: null }));
    addToast('Signed out successfully', 'info');
  };

  // Complaint Submission
  const submitComplaint = ({
    studentName,
    studentId,
    title,
    description,
    triageResult,
    attachment,
    inputMode = 'text',
  }) => {
    const now = new Date();
    const num = 1011 + state.complaints.length;
    const complaintId = `SC-2026-${num}`;
    const ts0 = now.toISOString();
    const ts1 = new Date(now.getTime() + 500).toISOString();
    const ts2 = new Date(now.getTime() + 1000).toISOString();

    const newComplaint = {
      id: complaintId,
      studentName: studentName.trim(),
      studentId: studentId.trim(),
      title: title.trim(),
      description: description.trim(),
      category: triageResult.category,
      aiDetectedCategory: triageResult.aiDetectedCategory,
      confidence: triageResult.confidence,
      priority: triageResult.priority,
      urgencyReason: triageResult.urgencyReason,
      department: triageResult.department,
      assignedStaffId: triageResult.assignedStaffId,
      assignedStaffName: triageResult.assignedStaffName,
      summary: triageResult.summary,
      recommendedAction: triageResult.recommendedAction,
      status: 'Assigned',
      slaHours: triageResult.slaHours,
      escalated: false,
      inputMode,
      attachment: attachment || null,
      createdAt: ts0,
      updatedAt: ts2,
      comments: [],
      timeline: [
        {
          id: `tl-${complaintId}-1`,
          status: 'Submitted',
          title: inputMode === 'voice' ? 'Voice Complaint Submitted' : 'Complaint Submitted',
          description: `Submitted by ${studentName} (${studentId}).`,
          actor: studentName,
          timestamp: ts0,
        },
        {
          id: `tl-${complaintId}-2`,
          status: 'Classified',
          title: 'AI Triage Completed',
          description: `Classified as ${triageResult.category} (${triageResult.priority}) with ${triageResult.confidence}% confidence.`,
          actor: 'SmartCampus AI Engine',
          timestamp: ts1,
        },
        {
          id: `tl-${complaintId}-3`,
          status: 'Assigned',
          title: `Auto-Routed to ${triageResult.department}`,
          description: `Assigned to ${triageResult.assignedStaffName}.`,
          actor: 'SmartCampus Router',
          timestamp: ts2,
        },
      ],
    };

    const submitNotif = {
      id: `notif-sub-${complaintId}`,
      type: 'submitted',
      title: `Complaint Submitted: ${complaintId}`,
      message: `"${newComplaint.title}" was classified as ${newComplaint.priority} priority.`,
      complaintId,
      targetRoles: ['Student', 'Administrator'],
      read: false,
      timestamp: ts0,
    };

    const assignNotif = {
      id: `notif-asg-${complaintId}`,
      type: 'assigned',
      title: `Assigned to ${newComplaint.department}`,
      message: `${complaintId} routed to ${newComplaint.assignedStaffName}.`,
      complaintId,
      targetRoles: ['Student', 'Department Staff', 'Administrator'],
      read: false,
      timestamp: ts2,
    };

    setState((prev) => ({
      ...prev,
      complaints: [newComplaint, ...prev.complaints],
      notifications: [assignNotif, submitNotif, ...prev.notifications].slice(0, 50),
    }));

    addToast(`Complaint ${complaintId} submitted & routed to ${triageResult.department}`, 'success');
    return newComplaint;
  };

  // Update Complaint Status
  const updateComplaintStatus = (complaintId, newStatus, actorName, note = '') => {
    const now = new Date().toISOString();
    let updatedTarget = null;

    setState((prev) => {
      const complaints = prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        updatedTarget = c;
        const tlEvent = {
          id: `tl-${complaintId}-${Date.now()}`,
          status: newStatus,
          title: newStatus === 'Resolved' ? 'Complaint Resolved' : `Status Changed to ${newStatus}`,
          description: note || `Updated by ${actorName}.`,
          actor: actorName,
          timestamp: now,
        };
        return {
          ...c,
          status: newStatus,
          updatedAt: now,
          resolvedAt: newStatus === 'Resolved' ? now : c.resolvedAt,
          escalated: newStatus === 'Resolved' ? false : c.escalated,
          timeline: [...c.timeline, tlEvent],
        };
      });
      return { ...prev, complaints };
    });

    if (updatedTarget) {
      pushNotification({
        type: newStatus === 'Resolved' ? 'resolved' : 'status',
        title:
          newStatus === 'Resolved'
            ? `Complaint Resolved: ${complaintId}`
            : `Status Updated: ${complaintId}`,
        message: `${complaintId} is now "${newStatus}" (updated by ${actorName}).`,
        complaintId,
      });
      addToast(`${complaintId} marked as ${newStatus}`, 'success');
    }
  };

  // Add Staff Response
  const addStaffComment = (complaintId, text, authorName, authorRole = 'Department Staff') => {
    const clean = (text || '').trim();
    if (!clean) return;
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        const newComment = {
          id: `cmt-${complaintId}-${Date.now()}`,
          author: authorName,
          role: authorRole,
          text: clean,
          timestamp: now,
        };
        const tlEvent = {
          id: `tl-${complaintId}-${Date.now()}`,
          status: c.status === 'Assigned' ? 'In Progress' : c.status,
          title: 'Staff Response Posted',
          description: `${authorName}: "${clean.slice(0, 80)}${clean.length > 80 ? '...' : ''}"`,
          actor: authorName,
          timestamp: now,
        };
        return {
          ...c,
          status: c.status === 'Assigned' || c.status === 'Submitted' ? 'In Progress' : c.status,
          updatedAt: now,
          comments: [...(c.comments || []), newComment],
          timeline: [...c.timeline, tlEvent],
        };
      }),
    }));

    pushNotification({
      type: 'response',
      title: `New Staff Response: ${complaintId}`,
      message: `${authorName} replied to ${complaintId}.`,
      complaintId,
    });
    addToast('Response sent to student', 'success');
  };

  // Reassign Complaint
  const reassignComplaint = (complaintId, newStaffId, actorName) => {
    const staffMember = state.staff.find((s) => s.id === newStaffId);
    if (!staffMember) return;
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        const tlEvent = {
          id: `tl-${complaintId}-${Date.now()}`,
          status: c.status === 'Submitted' ? 'Assigned' : c.status,
          title: `Reassigned to ${staffMember.name}`,
          description: `Transferred to ${staffMember.department} by ${actorName}.`,
          actor: actorName,
          timestamp: now,
        };
        return {
          ...c,
          department: staffMember.department,
          assignedStaffId: staffMember.id,
          assignedStaffName: staffMember.name,
          status: c.status === 'Submitted' || c.status === 'Classified' ? 'Assigned' : c.status,
          updatedAt: now,
          timeline: [...c.timeline, tlEvent],
        };
      }),
    }));

    pushNotification({
      type: 'assigned',
      title: `Case Reassigned: ${complaintId}`,
      message: `${complaintId} is now assigned to ${staffMember.name} (${staffMember.department}).`,
      complaintId,
    });
    addToast(`Reassigned ${complaintId} to ${staffMember.name}`, 'info');
  };

  // Reopen Complaint
  const reopenComplaint = (complaintId, reason, actorName) => {
    const cleanReason = (reason || '').trim();
    if (!cleanReason) return;
    const now = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        const tlEvent = {
          id: `tl-${complaintId}-${Date.now()}`,
          status: 'In Progress',
          title: 'Complaint Reopened by Student',
          description: `Reason: ${cleanReason}`,
          actor: actorName,
          timestamp: now,
        };
        return {
          ...c,
          status: 'In Progress',
          reopened: true,
          reopenReason: cleanReason,
          updatedAt: now,
          timeline: [...c.timeline, tlEvent],
        };
      }),
    }));

    pushNotification({
      type: 'status',
      title: `Complaint Reopened: ${complaintId}`,
      message: `${actorName} reopened ${complaintId}: "${cleanReason.slice(0, 70)}"`,
      complaintId,
    });
    addToast(`Complaint ${complaintId} has been reopened`, 'info');
  };

  // Demo helper: simulate an overdue case for live hackathon escalation demo
  const simulateOverdueEscalation = () => {
    const target = state.complaints.find((c) => c.status !== 'Resolved' && !c.escalated);
    if (!target) {
      addToast('All active cases are already escalated or resolved.', 'info');
      return;
    }
    const pastIso = new Date(Date.now() - (target.slaHours + 3) * 3600 * 1000).toISOString();
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === target.id
          ? {
              ...c,
              createdAt: pastIso,
              escalated: true,
              escalatedAt: nowIso,
              timeline: [
                ...c.timeline,
                {
                  id: `tl-esc-sim-${Date.now()}`,
                  status: c.status,
                  title: 'Auto-Escalated (SLA Exceeded)',
                  description: `Simulated SLA breach (${target.slaHours}h threshold exceeded). Escalated to Admin.`,
                  actor: 'SmartCampus Escalation Engine',
                  timestamp: nowIso,
                },
              ],
            }
          : c
      ),
    }));

    pushNotification({
      type: 'escalation',
      title: `Escalation Alert: ${target.id}`,
      message: `${target.title} exceeded SLA and triggered automatic escalation.`,
      complaintId: target.id,
    });
    addToast(`Simulated SLA escalation on ${target.id}`, 'warning');
  };

  // Staff & Department Management (Admin)
  const toggleStaffAvailability = (staffId) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) =>
        s.id === staffId ? { ...s, available: !s.available } : s
      ),
    }));
    addToast('Staff availability updated', 'info');
  };

  const addStaffMember = ({ name, email, department, designation }) => {
    const newMember = {
      id: `stf-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      department,
      designation: designation.trim() || 'Support Officer',
      available: true,
    };
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, newMember],
    }));
    addToast(`Added ${newMember.name} to ${department}`, 'success');
  };

  // Notifications
  const markNotificationRead = (notifId) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  // Reset Demo Data
  const resetDemoData = () => {
    const fresh = buildInitialState();
    fresh.language = state.language;
    fresh.currentUser = state.currentUser;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setState(fresh);
    addToast('Demo data reset to initial realistic state', 'info');
  };

  const value = {
    ...state,
    t,
    toasts,
    dismissToast,
    addToast,
    setLanguage,
    loginWithDemoRole,
    login,
    register,
    logout,
    submitComplaint,
    updateComplaintStatus,
    addStaffComment,
    reassignComplaint,
    reopenComplaint,
    simulateOverdueEscalation,
    toggleStaffAvailability,
    addStaffMember,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
