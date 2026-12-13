import { SLA_HOURS_BY_PRIORITY } from '../data/constants.js';

export function getSlaStatus(complaint, now = Date.now()) {
  if (complaint.status === 'Resolved') {
    return {
      isOverdue: false,
      hoursElapsed: 0,
      slaHours: complaint.slaHours || SLA_HOURS_BY_PRIORITY[complaint.priority] || 48,
      remainingHours: 0,
      label: 'Resolved',
    };
  }

  const createdMs = new Date(complaint.createdAt).getTime();
  const slaHours = complaint.slaHours || SLA_HOURS_BY_PRIORITY[complaint.priority] || 48;
  const deadlineMs = createdMs + slaHours * 3600 * 1000;
  const hoursElapsed = Math.max(0, (now - createdMs) / (3600 * 1000));
  const remainingHours = (deadlineMs - now) / (3600 * 1000);
  const isOverdue = remainingHours < 0;

  let label = `${Math.ceil(remainingHours)}h left`;
  if (isOverdue) {
    label = `Overdue by ${Math.ceil(Math.abs(remainingHours))}h`;
  } else if (remainingHours < 1) {
    label = `${Math.max(1, Math.round(remainingHours * 60))}m left`;
  }

  return {
    isOverdue,
    hoursElapsed: Number(hoursElapsed.toFixed(1)),
    slaHours,
    remainingHours: Number(remainingHours.toFixed(1)),
    label,
  };
}

export function evaluateAutoEscalations(complaints = [], now = Date.now()) {
  const newlyEscalated = [];

  const updatedComplaints = complaints.map((c) => {
    if (c.status === 'Resolved') return c;

    const sla = getSlaStatus(c, now);
    if (sla.isOverdue && !c.escalated) {
      const escalationEvent = {
        id: `tl-esc-${c.id}-${now}`,
        status: c.status,
        title: 'Auto-Escalated (SLA Exceeded)',
        description: `Complaint exceeded ${sla.slaHours}h SLA window without resolution. Flagged to Department Head & Admin Console.`,
        actor: 'SmartCampus Escalation Engine',
        timestamp: new Date(now).toISOString(),
      };
      newlyEscalated.push(c);
      return {
        ...c,
        escalated: true,
        escalatedAt: new Date(now).toISOString(),
        timeline: [...(c.timeline || []), escalationEvent],
      };
    }
    return c;
  });

  return { updatedComplaints, newlyEscalated };
}
