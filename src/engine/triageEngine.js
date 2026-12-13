import { CATEGORY_TO_DEPARTMENT, SLA_HOURS_BY_PRIORITY } from '../data/constants.js';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'and', 'or',
  'my', 'i', 'me', 'we', 'our', 'it', 'this', 'that', 'not', 'have', 'has',
  'had', 'do', 'does', 'did', 'please', 'help', 'issue', 'problem', 'facing',
  'since', 'last', 'very', 'am', 'still', 'unable', 'get', 'getting',
]);

const CATEGORY_RULES = {
  'Mental Wellbeing': {
    weight: 1.35,
    keywords: [
      'anxiety', 'depressed', 'depression', 'panic', 'stress', 'stressed',
      'overwhelmed', 'emotional', 'distress', 'lonely', 'counselor', 'counselling',
      'counseling', 'mental', 'wellbeing', 'well-being', 'burnout', 'hopeless',
      'self harm', 'self-harm', 'suicide', 'suicidal', 'scared', 'trauma',
      'crying', 'breakdown', 'insomnia', 'helpless', 'మానసిక', 'ఒత్తిడి', 'तनाव', 'मानसिक',
    ],
  },
  'Examination Issues': {
    weight: 1.2,
    keywords: [
      'hall ticket', 'hallticket', 'admit card', 'exam', 'examination', 'midterm',
      'semester exam', 'revaluation', 'recounting', 'supplementary', 'arrear',
      'marks memo', 'grade card', 'invigilator', 'exam center', 'seat number',
      'question paper', 'practical exam', 'viva', 'results', 'cgpa', 'sgpa',
      'పరీక్ష', 'హాల్ టికెట్', 'परीक्षा', 'हॉल टिकट',
    ],
  },
  'Fee and Scholarship Issues': {
    weight: 1.15,
    keywords: [
      'fee', 'fees', 'tuition', 'reimbursement', 'scholarship', 'stipend',
      'refund', 'payment', 'transaction', 'receipt', 'challan', 'upi',
      'bank', 'deducted', 'invoice', 'fine', 'late fee', 'accounts', 'bursar',
      'installment', 'financial aid', 'feereceipt', 'ఫీజు', 'స్కాలర్‌షిప్', 'शुल्क', 'छात्रवृत्ति',
    ],
  },
  'Attendance Issues': {
    weight: 1.15,
    keywords: [
      'attendance', 'biometric', 'absent', 'present', 'condonation', 'shortage',
      '75%', 'medical leave', 'duty leave', 'on-duty', 'od', 'roll call',
      'marked absent', 'attendance correction', 'lab attendance', 'detained',
      'హాజరు', 'उपस्थिति',
    ],
  },
  'Hostel and Accommodation': {
    weight: 1.1,
    keywords: [
      'hostel', 'dorm', 'dormitory', 'room', 'warden', 'mess', 'food',
      'water', 'drinking water', 'geyser', 'bathroom', 'washroom', 'toilet',
      'laundry', 'bed', 'mattress', 'roommate', 'curfew', 'block', 'accommodation',
      'pest', 'cockroach', 'cleaning', 'హాస్టల్', 'నీరు', 'हॉस्टल', 'पानी',
    ],
  },
  'Technical Support': {
    weight: 1.1,
    keywords: [
      'login', 'password', 'portal', 'erp', 'lms', 'moodle', 'canvas',
      'wifi', 'wi-fi', 'internet', 'network', 'email', 'otp', '2fa',
      'reset', 'server', 'error 500', '404', 'access denied', 'locked out',
      'software', 'account locked', 'student portal', 'sso', 'लागिन', 'पोर्टल', 'లాగిన్',
    ],
  },
  Infrastructure: {
    weight: 1.0,
    keywords: [
      'projector', 'ac', 'air conditioner', 'fan', 'light', 'electricity',
      'power', 'outage', 'blackout', 'classroom', 'bench', 'chair', 'lab',
      'equipment', 'lift', 'elevator', 'parking', 'library', 'roof', 'leakage',
      'broken', 'furniture', 'cctv', 'bus', 'transport', 'విద్యుత్', 'बिजली',
    ],
  },
  'Academic Issues': {
    weight: 1.0,
    keywords: [
      'syllabus', 'course', 'curriculum', 'faculty', 'professor', 'lecturer',
      'assignment', 'project', 'credit', 'elective', 'timetable', 'schedule',
      'advisor', 'mentor', 'internship', 'certificate', 'bonafide', 'transcript',
      'registration', 'drop', 'add course', 'class', 'విద్యా', 'पाठ्यक्रम',
    ],
  },
  'Other Issues': {
    weight: 0.5,
    keywords: ['general', 'suggestion', 'other', 'feedback', 'club', 'event', 'id card', 'lost'],
  },
};

const CRITICAL_SIGNALS = [
  'suicide', 'suicidal', 'self harm', 'self-harm', 'kill myself', 'end my life',
  'severe distress', 'panic attack', 'crisis', 'emergency', 'urgent emotional',
  'hall ticket missing', 'exam tomorrow', 'exam today', 'exam in', 'blocked from exam',
  'no water', 'no drinking water', 'water outage', 'short circuit', 'fire', 'electric shock',
  'harassment', 'ragging', 'assault', 'medical emergency', 'fainted',
];

const HIGH_SIGNALS = [
  'urgent', 'immediately', 'asap', 'tomorrow', 'today', 'deadline', 'expired',
  'locked out', 'cannot login', 'unable to login', 'deducted twice', 'double payment',
  'reimbursement', 'detained', 'shortage', 'below 75', 'no electricity', 'broken',
  'not working', 'since 3 days', 'for days', 'distress', 'overwhelmed', 'anxiety',
  'depression', 'crying', 'missing', 'since morning',
];

const MEDIUM_SIGNALS = [
  'correction', 'update', 'mismatch', 'error', 'delay', 'pending', 'slow',
  'incorrect', 'request', 'need help', 'issue', 'problem', 'broken', 'repair',
];

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\u0c00-\u0c7f\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function getBigrams(tokens) {
  const bigrams = new Set();
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.add(`${tokens[i]}_${tokens[i + 1]}`);
  }
  return bigrams;
}

export function computeTextSimilarity(textA, textB) {
  const tokensA = tokenize(textA);
  const tokensB = tokenize(textB);
  if (!tokensA.length || !tokensB.length) return 0;

  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let tokenOverlap = 0;
  setA.forEach((t) => {
    if (setB.has(t)) tokenOverlap++;
  });
  const tokenUnion = new Set([...setA, ...setB]).size;
  const jaccardTokens = tokenUnion ? tokenOverlap / tokenUnion : 0;

  const biA = getBigrams(tokensA);
  const biB = getBigrams(tokensB);
  let biOverlap = 0;
  biA.forEach((b) => {
    if (biB.has(b)) biOverlap++;
  });
  const biUnion = new Set([...biA, ...biB]).size;
  const jaccardBigrams = biUnion ? biOverlap / biUnion : 0;

  return Math.min(1, jaccardTokens * 0.7 + jaccardBigrams * 0.3 + (tokenOverlap >= 3 ? 0.08 : 0));
}

export function findDuplicateComplaints(title, description, existingComplaints = []) {
  const query = `${title} ${description}`.trim();
  if (query.length < 10) return [];

  return existingComplaints
    .filter((c) => c.status !== 'Resolved')
    .map((c) => {
      const score = computeTextSimilarity(query, `${c.title} ${c.description}`);
      return {
        id: c.id,
        title: c.title,
        category: c.category,
        status: c.status,
        department: c.department,
        similarity: Math.round(score * 100),
      };
    })
    .filter((item) => item.similarity >= 32)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);
}

function generateShortSummary(title, description, category, departmentName) {
  const cleanTitle = (title || '').trim();
  const cleanDesc = (description || '').trim().replace(/\s+/g, ' ');
  const firstSentence = cleanDesc.split(/[.!?]/)[0]?.trim() || '';

  if (cleanTitle && firstSentence && firstSentence.toLowerCase() !== cleanTitle.toLowerCase()) {
    const clipped = firstSentence.length > 110 ? `${firstSentence.slice(0, 107)}...` : firstSentence;
    return `${cleanTitle} — ${clipped} (Routed to ${departmentName}).`;
  }
  const base = cleanTitle || cleanDesc.slice(0, 120);
  return `${category}: ${base}${base.length >= 120 ? '...' : ''}`;
}

function buildRecommendedAction(category, priority, isWellbeing) {
  if (isWellbeing && (priority === 'Critical' || priority === 'High')) {
    return 'Immediate human outreach by on-duty counselor within 15 minutes; share 24/7 helpline & schedule confidential check-in. (No clinical diagnosis performed by AI).';
  }
  const actions = {
    'Examination Issues': 'Verify student registration & hall ticket generation status in Exam ERP and issue clearance before exam window.',
    'Fee and Scholarship Issues': 'Audit transaction ledger / scholarship portal status and reconcile receipt or reimbursement batch.',
    'Attendance Issues': 'Cross-check biometric logs with faculty attendance register and process approved correction.',
    'Hostel and Accommodation': 'Dispatch hostel maintenance / warden inspection team to affected block and log ETA.',
    'Technical Support': 'Reset SSO/portal session lock, verify credentials, and test student account access.',
    Infrastructure: 'Assign campus facilities technician for on-site inspection and safety check.',
    'Academic Issues': 'Review student academic record with course coordinator and respond with syllabus/schedule resolution.',
    'Mental Wellbeing': 'Connect student confidentially with a campus counselor for supportive listening and scheduling.',
    'Other Issues': 'Triage inquiry at Student Affairs desk and coordinate with relevant campus unit.',
  };
  return actions[category] || actions['Other Issues'];
}

export function generateSuggestedStaffResponse(complaint) {
  const firstName = (complaint.studentName || 'Student').split(' ')[0];
  if (complaint.category === 'Mental Wellbeing') {
    return `Dear ${firstName}, thank you for reaching out. Your message has been received with priority and complete confidentiality. A licensed campus counselor from our Student Wellbeing Center is available to speak with you today. Please let us know a comfortable time to connect, or call our 24/7 support desk at +91-1800-555-0199 immediately if you would like to talk right away.`;
  }
  const map = {
    'Examination Issues': `Hello ${firstName}, we have reviewed your examination request (${complaint.id}) with the Examination Department. Our team is checking your hall ticket / exam record on priority and will update your portal access shortly. Please keep your student ID handy.`,
    'Fee and Scholarship Issues': `Hello ${firstName}, your fee/scholarship ticket (${complaint.id}) has been assigned to the Accounts Department. We are verifying the payment ledger and reimbursement status and will share the updated receipt/confirmation soon.`,
    'Attendance Issues': `Hello ${firstName}, we have received your attendance correction request (${complaint.id}). We are cross-verifying the biometric logs with the concerned course faculty and will update your attendance record accordingly.`,
    'Hostel and Accommodation': `Hello ${firstName}, Hostel Administration has logged your concern (${complaint.id}) and notified the block warden and maintenance team for immediate inspection. We will post an update as soon as work begins.`,
    'Technical Support': `Hello ${firstName}, IT & Portal Support has picked up your ticket (${complaint.id}). We are inspecting your portal login/network logs and will notify you once access is restored.`,
    Infrastructure: `Hello ${firstName}, Campus Facilities has received your report (${complaint.id}). A technician has been scheduled to inspect the area and resolve the issue.`,
    'Academic Issues': `Hello ${firstName}, the Academic Department is reviewing your request (${complaint.id}) in coordination with your department advisor and will follow up with next steps shortly.`,
  };
  return (
    map[complaint.category] ||
    `Hello ${firstName}, Student Affairs has received your ticket (${complaint.id}) and is coordinating with the relevant office to resolve this promptly.`
  );
}

/**
 * Modular AI-ready Triage Provider interface.
 * Swap RuleBasedTriageProvider with an LLM API provider (e.g., Gemini API)
 * without changing any UI or store callers.
 */
export const RuleBasedTriageProvider = {
  name: 'SmartCampus Rule-Based Triage v1 (Modular AI-Ready)',

  analyze({
    title = '',
    description = '',
    selectedCategory = 'auto',
    existingComplaints = [],
    staffList = [],
  }) {
    const combined = `${title} ${description}`.toLowerCase();
    const matchedKeywords = [];
    const scores = {};

    Object.entries(CATEGORY_RULES).forEach(([cat, rule]) => {
      let score = 0;
      rule.keywords.forEach((kw) => {
        if (combined.includes(kw)) {
          const bonus = kw.includes(' ') ? 2.2 : 1.3;
          score += bonus * rule.weight;
          matchedKeywords.push({ keyword: kw, category: cat });
        }
      });
      scores[cat] = score;
    });

    let detectedCategory = 'Other Issues';
    let topScore = 0;
    Object.entries(scores).forEach(([cat, sc]) => {
      if (sc > topScore) {
        topScore = sc;
        detectedCategory = cat;
      }
    });

    const finalCategory =
      selectedCategory && selectedCategory !== 'auto' ? selectedCategory : detectedCategory;

    const categoryOverridden =
      selectedCategory && selectedCategory !== 'auto' && selectedCategory !== detectedCategory && topScore > 0;

    // Confidence score (68% - 98%)
    const confidence =
      selectedCategory !== 'auto'
        ? 96
        : topScore === 0
        ? 64
        : Math.min(98, Math.round(72 + topScore * 5.2));

    // Priority scoring
    const matchedCritical = CRITICAL_SIGNALS.filter((sig) => combined.includes(sig));
    const matchedHigh = HIGH_SIGNALS.filter((sig) => combined.includes(sig));
    const matchedMedium = MEDIUM_SIGNALS.filter((sig) => combined.includes(sig));

    let priority = 'Medium';
    let urgencyReason = 'Standard operational SLA applies based on issue type.';

    const isImminentExamCritical =
      finalCategory === 'Examination Issues' &&
      (combined.includes('tomorrow') || combined.includes('today')) &&
      (combined.includes('hall ticket') || combined.includes('admit card') || combined.includes('missing'));

    if (finalCategory === 'Mental Wellbeing') {
      if (
        matchedCritical.length > 0 ||
        combined.includes('distress') ||
        combined.includes('panic') ||
        combined.includes('overwhelmed') ||
        combined.includes('crisis') ||
        combined.includes('urgent')
      ) {
        priority = 'Critical';
        urgencyReason = 'Immediate emotional wellbeing support signals detected — prioritized for human counselor outreach.';
      } else {
        priority = 'High';
        urgencyReason = 'Wellbeing request automatically elevated for timely human counselor attention.';
      }
    } else if (matchedCritical.length > 0 || isImminentExamCritical) {
      priority = 'Critical';
      urgencyReason =
        matchedCritical.length > 0
          ? `Critical urgency signal detected (${matchedCritical.slice(0, 2).join(', ')}).`
          : 'Imminent exam / hall ticket blocker detected before examination window.';
    } else if (
      matchedHigh.length >= 2 ||
      (matchedHigh.length === 1 && (finalCategory === 'Examination Issues' || finalCategory === 'Hostel and Accommodation'))
    ) {
      priority = 'High';
      urgencyReason = `Time-sensitive / high-impact signal detected (${matchedHigh.slice(0, 2).join(', ')}).`;
    } else if (matchedHigh.length === 1) {
      priority = 'High';
      urgencyReason = `High-priority indicator detected (${matchedHigh[0]}).`;
    } else if (matchedMedium.length > 0 || topScore > 0) {
      priority = 'Medium';
      urgencyReason = 'Categorized for standard department queue handling.';
    } else {
      priority = 'Low';
      urgencyReason = 'General inquiry with no urgent disruption markers.';
    }

    const deptInfo = CATEGORY_TO_DEPARTMENT[finalCategory] || CATEGORY_TO_DEPARTMENT['Other Issues'];

    // Pick available staff member in this department with lowest active load
    const deptStaff = staffList.filter(
      (s) => s.department === deptInfo.name && s.available !== false
    );
    const fallbackStaff = staffList.filter((s) => s.available !== false);
    const pool = deptStaff.length > 0 ? deptStaff : fallbackStaff;

    let assignedStaff = null;
    if (pool.length > 0) {
      const counts = {};
      existingComplaints
        .filter((c) => c.status !== 'Resolved')
        .forEach((c) => {
          counts[c.assignedStaffId] = (counts[c.assignedStaffId] || 0) + 1;
        });
      assignedStaff = [...pool].sort(
        (a, b) => (counts[a.id] || 0) - (counts[b.id] || 0)
      )[0];
    }

    const isWellbeing = finalCategory === 'Mental Wellbeing';
    const summary = generateShortSummary(title, description, finalCategory, deptInfo.name);
    const recommendedAction = buildRecommendedAction(finalCategory, priority, isWellbeing);
    const duplicates = findDuplicateComplaints(title, description, existingComplaints);
    const slaHours = Math.max(2, Math.round((SLA_HOURS_BY_PRIORITY[priority] || 48) * deptInfo.slaMultiplier));

    return {
      provider: this.name,
      category: finalCategory,
      aiDetectedCategory: detectedCategory,
      categoryOverridden,
      confidence,
      priority,
      urgencyReason,
      department: deptInfo.name,
      departmentId: deptInfo.id,
      departmentEmail: deptInfo.email,
      assignedStaffId: assignedStaff?.id || null,
      assignedStaffName: assignedStaff?.name || 'Department Duty Officer',
      summary,
      recommendedAction,
      slaHours,
      isWellbeing,
      requiresHumanCrisisBanner: isWellbeing && (priority === 'Critical' || priority === 'High'),
      detectedSignals: [
        ...new Set([
          ...matchedKeywords.filter((k) => k.category === finalCategory).map((k) => k.keyword),
          ...matchedCritical,
          ...matchedHigh,
        ]),
      ].slice(0, 6),
      duplicates,
      suggestedResponse: generateSuggestedStaffResponse({
        id: 'NEW',
        studentName: 'Student',
        category: finalCategory,
      }),
    };
  },
};

export function runTriageAnalysis(input, provider = RuleBasedTriageProvider) {
  return provider.analyze(input);
}
