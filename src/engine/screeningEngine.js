/**
 * HireLens Dual Execution Screening Engine
 *
 * 1. Zero-Config Smart Local Engine (Default):
 *    - Exact + synonym technical skill detection with verbatim line-level evidence extraction
 *    - Date-range & explicit years-of-experience parser with interval deduplication & tenure check
 *    - Quantified metric & engineering impact detector
 *    - Automated risk / red-flag analyzer
 *    - Candidate-specific 5-question tailored interview kit generator with Strong Answer rubrics
 *
 * 2. Live LLM Mode (Optional):
 *    - Direct browser calls to OpenAI, Gemini, or OpenRouter using localStorage-only API keys
 *    - Enriches candidate evaluation with semantic scoring, nuance notes, and custom LLM interview kits
 *    - Always falls back cleanly to Local Engine baseline without breaking the workspace
 */

import { buildSkillRegex, getSkillSearchTerms, normalizeSkillName } from './skillOntology.js';

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const NOW = new Date();
const CURRENT_YEAR = NOW.getFullYear();
const CURRENT_MONTH = NOW.getMonth();

const ACTION_VERBS_REGEX =
  /\b(architected|engineered|built|led|reduced|increased|improved|scaled|automated|cut|saved|eliminated|shipped|designed|optimized|deployed|processed|delivered|established|lifted|accelerated|implemented|migrated|managed)\b/i;

const METRIC_PATTERNS = [
  /\b\d+(?:\.\d+)?\s?%/i,
  /\$\s?\d+(?:[.,]\d+)?\s?(?:k|m|b|mm|bn|million|thousand)?\b/i,
  /\b\d+(?:,\d{3})+\+?\b/,
  /\b\d+(?:\.\d+)?\s?(?:k|m|b)\+?\s+(?:users|accounts|tickets|contracts|requests|events|meters|signups|students|hours|docs|documents)\b/i,
  /\b\d+(?:\.\d+)?x\b/i,
  /\b(?:sub-)?\d+(?:\.\d+)?\s?(?:ms|seconds?|sec|hrs?|hours?)\b/i,
  /\b0\.\d{2}\s*(?:to|->)\s*0\.\d{2}\b/i,
];

function cleanLine(line) {
  return line.replace(/^[\s•\u2022\-*–—]+/, '').replace(/\s+/g, ' ').trim();
}

function titleCase(str) {
  return str
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Extracts structured candidate profile metadata (name, email, links, recent title) from raw text.
 */
export function extractCandidateProfile(rawText, fileName = '') {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Email
  const emailMatch = rawText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const email = emailMatch ? emailMatch[0].toLowerCase() : '';

  // Links (GitHub, LinkedIn, personal portfolio)
  const githubMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+/i);
  const linkedinMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_.-]+/i);
  const portfolioMatches = rawText.match(
    /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+\.(?:dev|io|me|app|site|xyz|co|tech)(?:\/[^\s|,)]*)?/gi
  ) || [];
  const portfolio = portfolioMatches.find(
    (u) => !/github\.com|linkedin\.com|proton\.me|fastmail\.com|gmail\.com|outlook\.com|@/.test(u.toLowerCase())
      && !email.includes(u.toLowerCase())
  ) || '';

  // Name heuristic: first non-email, non-URL, non-heading line of 2-4 alphabetic tokens
  let name = '';
  for (let i = 0; i < Math.min(lines.length, 5); i += 1) {
    const candidateLine = lines[i].replace(/\|.*$/, '').trim();
    if (
      candidateLine.length >= 4
      && candidateLine.length <= 44
      && !/@|http|github\.com|linkedin\.com|resume|curriculum vitae/i.test(candidateLine)
      && /^[A-Za-zÀ-ÖØ-öø-ÿ' .-]+$/.test(candidateLine)
    ) {
      const words = candidateLine.split(/\s+/).filter(Boolean);
      if (words.length >= 2 && words.length <= 4) {
        name = candidateLine === candidateLine.toUpperCase() ? titleCase(candidateLine) : candidateLine;
        break;
      }
    }
  }

  if (!name && fileName) {
    name = titleCase(
      fileName
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .replace(/\b(resume|cv|202\d|senior|junior|fullstack|full stack|ai|automation|engineer|developer|product|backend|systems)\b/gi, '')
        .trim()
    ) || 'Unnamed Candidate';
  }
  if (!name) name = 'Unnamed Candidate';

  // Role title heuristic: second header line or role before em-dash
  let currentTitle = '';
  if (lines[1] && !/@|http|summary|experience/i.test(lines[1]) && lines[1].length <= 60) {
    currentTitle = lines[1];
  } else {
    const roleMatch = rawText.match(/\b((?:Staff|Senior|Lead|Principal|Junior|Applied)?\s*(?:Full[- ]?Stack|Backend|Frontend|Software|AI|Automation|Platform|Product)[^|\n—–-]{0,30}(?:Engineer|Developer|Architect))/i);
    if (roleMatch) currentTitle = roleMatch[1].trim();
  }

  return {
    name,
    email,
    currentTitle: currentTitle || 'Software Candidate',
    links: {
      github: githubMatch ? githubMatch[0] : '',
      linkedin: linkedinMatch ? linkedinMatch[0] : '',
      portfolio,
    },
    charCount: rawText.length,
  };
}

/**
 * Extracts years of experience and individual job tenures using date-range parsing
 * (deduplicating overlapping intervals) plus explicit statement fallback.
 */
export function extractExperienceData(rawText) {
  const text = String(rawText || '');
  const lines = text.split(/\r?\n/);

  const intervals = [];
  const tenures = [];

  // Match "Mar 2022 - Present", "Jan 2021 - Apr 2023", "03/2021 - 11/2023", "2019 - 2022"
  const dateRangeRx =
    /(?:(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+|(0?[1-9]|1[0-2])[/-])?(20\d{2}|19\d{2})\s*(?:-|–|—|to)\s*(?:(Present|Current|Now)|(?:(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+|(0?[1-9]|1[0-2])[/-])?(20\d{2}|19\d{2}))/gi;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    // Skip education graduation lines
    if (/\b(b\.?s\.?|m\.?s\.?|b\.?sc|m\.?sc|b\.?eng|university|college|institute|bootcamp|education)\b/i.test(line)) {
      continue;
    }

    let match;
    dateRangeRx.lastIndex = 0;
    while ((match = dateRangeRx.exec(line)) !== null) {
      const startMonthName = match[1] ? match[1].toLowerCase().replace('.', '') : null;
      const startMonthNum = match[2] ? parseInt(match[2], 10) - 1 : null;
      const startYear = parseInt(match[3], 10);
      const isPresent = Boolean(match[4]);
      const endMonthName = match[5] ? match[5].toLowerCase().replace('.', '') : null;
      const endMonthNum = match[6] ? parseInt(match[6], 10) - 1 : null;
      const endYear = isPresent ? CURRENT_YEAR : parseInt(match[7], 10);

      const startMonth =
        startMonthName && startMonthName in MONTH_MAP
          ? MONTH_MAP[startMonthName]
          : startMonthNum !== null
            ? startMonthNum
            : 0;
      const endMonth = isPresent
        ? CURRENT_MONTH
        : endMonthName && endMonthName in MONTH_MAP
          ? MONTH_MAP[endMonthName]
          : endMonthNum !== null
            ? endMonthNum
            : 11;

      const startAbs = startYear * 12 + startMonth;
      const endAbs = Math.min(CURRENT_YEAR * 12 + CURRENT_MONTH, endYear * 12 + endMonth);

      if (endAbs > startAbs && endAbs - startAbs <= 240) {
        const durationMonths = endAbs - startAbs + 1;
        intervals.push([startAbs, endAbs]);
        const roleLabel = lines[idx - 1] && lines[idx - 1].length < 90
          ? cleanLine(lines[idx - 1])
          : cleanLine(line);
        tenures.push({
          label: roleLabel,
          range: match[0].trim(),
          months: durationMonths,
        });
      }
    }
  }

  // Merge overlapping date intervals so concurrent roles aren't double-counted
  let dateDerivedYears = 0;
  if (intervals.length > 0) {
    intervals.sort((a, b) => a[0] - b[0]);
    const merged = [intervals[0]];
    for (let i = 1; i < intervals.length; i += 1) {
      const prev = merged[merged.length - 1];
      const curr = intervals[i];
      if (curr[0] <= prev[1] + 1) {
        prev[1] = Math.max(prev[1], curr[1]);
      } else {
        merged.push(curr);
      }
    }
    const totalMonths = merged.reduce((sum, [s, e]) => sum + (e - s + 1), 0);
    dateDerivedYears = Math.round((totalMonths / 12) * 2) / 2; // 0.5-yr increments
  }

  // Explicit years mention ("6+ years of experience", "4.5 years of hands-on experience")
  let explicitYears = 0;
  const explicitMatch = text.match(/(\d{1,2}(?:\.\d)?)\s*\+?\s*years?\s+(?:of\s+)?(?:[\w-]+\s+){0,3}experience/i);
  if (explicitMatch) {
    explicitYears = parseFloat(explicitMatch[1]);
  }

  let estimatedYears = 0;
  let source = 'none';
  if (dateDerivedYears > 0 && explicitYears > 0) {
    // Reconcile cleanly: trust date intervals unless explicit is close
    estimatedYears = Math.abs(dateDerivedYears - explicitYears) <= 1.5
      ? Math.max(dateDerivedYears, explicitYears)
      : dateDerivedYears;
    source = 'Work history dates + stated summary';
  } else if (dateDerivedYears > 0) {
    estimatedYears = dateDerivedYears;
    source = 'Work history date ranges';
  } else if (explicitYears > 0) {
    estimatedYears = explicitYears;
    source = 'Stated resume summary';
  }

  const avgTenureMonths = tenures.length > 0
    ? Math.round(tenures.reduce((acc, t) => acc + t.months, 0) / tenures.length)
    : null;
  const shortTenuresCount = tenures.filter((t) => t.months < 12).length;

  return {
    estimatedYears,
    source,
    tenures,
    avgTenureMonths,
    shortTenuresCount,
  };
}

/**
 * Matches a list of rubric skills against the resume and extracts the strongest
 * verbatim quote line proving each matched skill (preferring experience/project bullets).
 */
export function matchSkillsWithEvidence(rawText, skills = []) {
  const rawLines = String(rawText || '').split(/\r?\n/);
  const indexedLines = rawLines
    .map((line, index) => ({
      lineNumber: index + 1,
      raw: line,
      clean: cleanLine(line),
    }))
    .filter((item) => item.clean.length > 2);

  const matched = [];
  const missing = [];

  for (const rawSkill of skills) {
    const skill = rawSkill.trim();
    if (!skill) continue;

    const terms = getSkillSearchTerms(skill);
    let bestEvidence = null;

    for (const lineObj of indexedLines) {
      for (let tIdx = 0; tIdx < terms.length; tIdx += 1) {
        const term = terms[tIdx];
        // Skip ultra-short "ts" alias unless uppercase TS or surrounded by punctuation
        if (term.toLowerCase() === 'ts' && !/\bTS\b/.test(lineObj.clean)) {
          continue;
        }
        const rx = buildSkillRegex(term);
        if (!rx || !rx.test(lineObj.clean)) continue;

        const isBulletOrAction = /^[\s•\u2022\-*]/.test(lineObj.raw) || ACTION_VERBS_REGEX.test(lineObj.clean);
        const isSkillsInventoryLine = /^(technical skills|skills|languages|frontend|backend|infrastructure|ai &|cloud &|quality)/i.test(lineObj.clean);
        const isExact = tIdx === 0 || term.toLowerCase() === skill.toLowerCase();

        // Rank evidence quality: action bullet with metric > action bullet > prose > raw skills inventory
        const hasMetric = METRIC_PATTERNS.some((p) => p.test(lineObj.clean));
        const qualityScore =
          (isBulletOrAction && !isSkillsInventoryLine ? 40 : 10)
          + (hasMetric ? 20 : 0)
          + (isExact ? 10 : 0)
          + Math.min(15, Math.floor(lineObj.clean.length / 18));

        if (!bestEvidence || qualityScore > bestEvidence.qualityScore) {
          bestEvidence = {
            skill,
            canonical: normalizeSkillName(skill),
            matchedTerm: term,
            matchType: isExact ? 'Exact' : `Synonym (${term})`,
            quote: lineObj.clean,
            lineNumber: lineObj.lineNumber,
            inProjectContext: isBulletOrAction && !isSkillsInventoryLine,
            qualityScore,
          };
        }
      }
    }

    if (bestEvidence) {
      matched.push(bestEvidence);
    } else {
      missing.push(skill);
    }
  }

  return { matched, missing };
}

/**
 * Detects quantified achievements and claimed projects from resume lines.
 */
export function extractImpactAndProjects(rawText) {
  const rawLines = String(rawText || '').split(/\r?\n/);
  const impactHighlights = [];
  const claimedProjects = [];

  let inProjectsSection = false;

  for (let i = 0; i < rawLines.length; i += 1) {
    const raw = rawLines[i];
    const clean = cleanLine(raw);
    if (!clean || clean.length < 12) continue;

    if (/^(projects|selected projects|key projects|open source)/i.test(clean)) {
      inProjectsSection = true;
      continue;
    }
    if (/^(technical skills|skills|education|certifications|experience)/i.test(clean)) {
      inProjectsSection = false;
    }

    const isSkillsLine = /^(technical skills|skills|frontend|backend|languages|infrastructure|ai &|cloud &)/i.test(clean);
    if (isSkillsLine) continue;

    const hasMetric = METRIC_PATTERNS.some((rx) => rx.test(clean));
    const hasActionVerb = ACTION_VERBS_REGEX.test(clean);

    if (hasMetric && (hasActionVerb || /^[\s•\u2022\-*]/.test(raw))) {
      impactHighlights.push({
        lineNumber: i + 1,
        quote: clean,
        hasActionVerb,
      });
    }

    if (inProjectsSection || (hasMetric && hasActionVerb && clean.length >= 48)) {
      claimedProjects.push({
        lineNumber: i + 1,
        quote: clean,
        isNamedProject: inProjectsSection,
      });
    }
  }

  // Score quantified impact from 0-100
  const metricCount = impactHighlights.length;
  const strongCount = impactHighlights.filter((h) => h.hasActionVerb).length;
  let impactScore = 22;
  if (metricCount === 1) impactScore = 48;
  else if (metricCount === 2) impactScore = 66;
  else if (metricCount === 3) impactScore = 80;
  else if (metricCount === 4) impactScore = 89;
  else if (metricCount >= 5) impactScore = Math.min(98, 90 + Math.min(8, strongCount * 2));
  else if (rawText.length > 600 && ACTION_VERBS_REGEX.test(rawText)) {
    impactScore = 34;
  }

  return {
    impactScore,
    metricCount,
    impactHighlights: impactHighlights.slice(0, 6),
    claimedProjects: claimedProjects.slice(0, 5),
  };
}

/**
 * Evaluates hiring risk flags and red-flag signals.
 */
function buildRiskFlags({ profile, experience, mustHaveResult, impact, rubric }) {
  const flags = [];

  if (mustHaveResult.missing.length >= 2) {
    flags.push({
      severity: 'high',
      code: 'MISSING_CORE_STACK',
      title: `Missing ${mustHaveResult.missing.length} must-have skills`,
      detail: `No resume evidence detected for: ${mustHaveResult.missing.join(', ')}.`,
    });
  } else if (mustHaveResult.missing.length === 1) {
    flags.push({
      severity: 'medium',
      code: 'SINGLE_SKILL_GAP',
      title: `Missing required skill: ${mustHaveResult.missing[0]}`,
      detail: `Verify transferable depth or ramp-up plan for ${mustHaveResult.missing[0]} during technical screening.`,
    });
  }

  if (experience.shortTenuresCount >= 2 || (experience.tenures.length >= 2 && experience.avgTenureMonths !== null && experience.avgTenureMonths < 12)) {
    flags.push({
      severity: 'high',
      code: 'SHORT_TENURE',
      title: 'Short average tenure across recent roles',
      detail: `${experience.shortTenuresCount} of ${experience.tenures.length} parsed roles lasted under 12 months (avg ${experience.avgTenureMonths} mo). Probe role transitions and project ownership.`,
    });
  }

  if (!profile.links.github && !profile.links.portfolio) {
    flags.push({
      severity: 'medium',
      code: 'NO_PORTFOLIO_GITHUB',
      title: 'No GitHub or portfolio URL detected',
      detail: 'No public code repository or portfolio link was found; prioritize live code walkthrough or work-sample verification.',
    });
  }

  if (rubric.minYears > 0 && experience.estimatedYears < rubric.minYears) {
    const gap = Math.round((rubric.minYears - experience.estimatedYears) * 10) / 10;
    flags.push({
      severity: gap >= 1.5 ? 'high' : 'medium',
      code: 'BELOW_MIN_EXPERIENCE',
      title: `${gap} yrs below experience target`,
      detail: `Estimated ${experience.estimatedYears} yrs vs. ${rubric.minYears}+ yrs required (${experience.source}).`,
    });
  }

  if (impact.metricCount === 0) {
    flags.push({
      severity: 'medium',
      code: 'NO_QUANTIFIED_METRICS',
      title: 'No quantified outcomes detected',
      detail: 'Resume lists duties without measurable business, latency, reliability, or scale metrics.',
    });
  }

  if (profile.charCount < 350) {
    flags.push({
      severity: 'high',
      code: 'SPARSE_RESUME',
      title: 'Low extracted resume content',
      detail: `Only ${profile.charCount} characters extracted; verify PDF text layer or request a complete resume.`,
    });
  }

  return flags;
}

/**
 * Generates 5 role-specific interview questions tailored to this candidate's
 * specific skill gaps, claimed projects, and risk flags, each paired with a
 * structured "What a Strong Answer Looks Like" rubric.
 */
function indefiniteArticle(phrase = '') {
  return /^[aeiou]/i.test(phrase.trim()) ? 'an' : 'a';
}

function generateTailoredInterviewKit({ profile, rubric, mustHaveResult, niceToHaveResult, impact, riskFlags, experience }) {
  const questions = [];
  const roleTitle = rubric.title || 'this role';
  const roleArticle = indefiniteArticle(roleTitle);

  // 1-2: Skill gap probes (highest priority missing must-have, then secondary gap or nice-to-have)
  const priorityGaps = [...mustHaveResult.missing, ...niceToHaveResult.missing];
  for (let i = 0; i < Math.min(2, priorityGaps.length); i += 1) {
    const gapSkill = priorityGaps[i];
    const isMustHave = mustHaveResult.missing.includes(gapSkill);
    const closestMatched = mustHaveResult.matched[i]?.skill || mustHaveResult.matched[0]?.skill || 'your current stack';

    questions.push({
      id: `q-gap-${i + 1}`,
      category: isMustHave ? 'Must-Have Skill Gap' : 'Secondary Stack Gap',
      focusTag: gapSkill,
      question: `Your resume highlights strong work with ${closestMatched}, but doesn't mention production usage of ${gapSkill}. Walk through how you would architect and debug a production workflow using ${gapSkill} in ${roleArticle} ${roleTitle} context, and what failure modes you would watch for first.`,
      strongAnswerRubric: [
        `Directly maps concepts from ${closestMatched} onto ${gapSkill} without hand-waving fundamentals.`,
        `Identifies at least two concrete production failure modes (configuration drift, latency/timeout bottlenecks, schema or security boundaries) and clear observability signals.`,
        `Proposes a pragmatic 2-week ramp plan rather than pretending prior production mastery.`,
      ],
    });
  }

  // 3-4: Deep-dive verification on candidate's verbatim claimed projects & metrics
  const projectSources = impact.claimedProjects.length > 0
    ? impact.claimedProjects
    : impact.impactHighlights;

  for (let i = 0; i < Math.min(2, projectSources.length); i += 1) {
    const claim = projectSources[i];
    const trimmedClaim = claim.quote.length > 135 ? `${claim.quote.slice(0, 132)}...` : claim.quote;
    questions.push({
      id: `q-claim-${i + 1}`,
      category: i === 0 ? 'Claimed Project Deep-Dive' : 'Metric & Architecture Audit',
      focusTag: `Line ${claim.lineNumber}`,
      question: `You noted: "${trimmedClaim}" — what was your exact individual ownership versus the wider team, how did you establish the baseline measurement, and what architectural trade-off would you redesign today?`,
      strongAnswerRubric: [
        `Clearly isolates their own design decisions, code ownership, and debugging work from team-level outcomes.`,
        `Explains the exact before/after instrumentation (dashboards, benchmarks, SQL EXPLAIN, eval dataset, or telemetry) backing the claimed figure.`,
        `Articulates one concrete trade-off or technical debt decision and how they would evolve it at 5x scale.`,
      ],
    });
  }

  // 5: Risk-flag or seniority/system-design probe so every candidate always has 5 crisp questions
  const topRisk = riskFlags.find((r) => r.code === 'SHORT_TENURE')
    || riskFlags.find((r) => r.code === 'NO_PORTFOLIO_GITHUB')
    || riskFlags.find((r) => r.code === 'NO_QUANTIFIED_METRICS')
    || riskFlags.find((r) => r.code === 'BELOW_MIN_EXPERIENCE');

  if (topRisk?.code === 'SHORT_TENURE') {
    questions.push({
      id: 'q-risk-tenure',
      category: 'Ownership & Tenure Probe',
      focusTag: 'Continuity',
      question: `Looking across your recent roles (${experience.tenures.slice(0, 3).map((t) => t.range).join(', ')}), tell me about the longest-lived system you built, maintained after launch, and had to live with through production incidents.`,
      strongAnswerRubric: [
        `Provides calm, reflective context for role transitions without blaming former teammates or managers.`,
        `Demonstrates post-launch operational maturity: on-call fixes, maintenance trade-offs, and iterative hardening.`,
        `Shows clear criteria for what makes a multi-year engineering commitment sustainable.`,
      ],
    });
  } else if (topRisk?.code === 'NO_QUANTIFIED_METRICS') {
    questions.push({
      id: 'q-risk-metrics',
      category: 'Impact Verification',
      focusTag: 'Outcomes',
      question: `Pick the most complex feature or workflow you delivered in the last 12 months. How did you measure whether it actually succeeded for users or the business after shipping?`,
      strongAnswerRubric: [
        `Translates engineering work into concrete operational or business metrics (error rate, cycle time, conversion, cost).`,
        `Describes instrumentation they proactively added rather than waiting on a PM to report results.`,
        `Shares an honest example where an initial ship missed the mark and required data-driven iteration.`,
      ],
    });
  } else if (topRisk?.code === 'NO_PORTFOLIO_GITHUB') {
    questions.push({
      id: 'q-risk-code',
      category: 'Code Craft Verification',
      focusTag: 'Work Sample',
      question: `Because your recent engineering work lives in private repositories, walk through a subtle production bug or concurrency edge case you diagnosed recently — from initial symptom to root cause and regression test.`,
      strongAnswerRubric: [
        `Demonstrates disciplined debugging methodology (hypothesis isolation, logs/traces, minimal repro) rather than trial-and-error.`,
        `Explains the root cause at the systems/runtime level with precision.`,
        `Shows how they prevented recurrence via automated testing, typing, or structural refactoring.`,
      ],
    });
  } else {
    const leadMatched = mustHaveResult.matched.slice(0, 2).map((m) => m.skill).join(' + ') || 'core stack';
    questions.push({
      id: 'q-sys-design',
      category: 'System Design & Reliability',
      focusTag: leadMatched,
      question: `For our ${roleTitle} stack (${leadMatched}), design a fault-tolerant production pipeline that handles sudden 10x traffic spikes, partial third-party API outages, and strict cost ceilings.`,
      strongAnswerRubric: [
        `Uses idempotency keys, bounded retries with exponential backoff, dead-letter queues, and backpressure controls.`,
        `Establishes explicit latency/error SLOs, graceful degradation paths, and cost-observability guardrails.`,
        `Makes deliberate simplicity vs. complexity trade-offs suited to team size.`,
      ],
    });
  }

  // Pad to exactly 5 questions if candidate had < 2 gaps or < 2 claimed projects
  const fallbackPool = [
    {
      id: 'q-fallback-arch',
      category: 'Architecture Trade-Offs',
      focusTag: rubric.mustHaveSkills[0] || 'Core Architecture',
      question: `Walk through the hardest technical trade-off you had to defend in a code review or architecture RFC for ${rubric.mustHaveSkills.slice(0, 2).join(' and ') || roleTitle}.`,
      strongAnswerRubric: [
        `Weighs latency, maintainability, delivery speed, and team familiarity objectively.`,
        `Cites concrete constraints rather than dogmatic best-practice slogans.`,
        `Shows collaborative technical leadership and openness to dissenting feedback.`,
      ],
    },
    {
      id: 'q-fallback-debug',
      category: 'Production Readiness',
      focusTag: 'Reliability',
      question: `Describe how you structure automated testing, rollout safety, and rollback plans before merging a high-risk schema or API change.`,
      strongAnswerRubric: [
        `Uses expand-and-contract migrations, feature flags, and canary or staged rollouts.`,
        `Balances fast unit tests with high-signal integration tests covering real failure states.`,
        `Defines clear rollback triggers and post-deploy verification checks.`,
      ],
    },
    {
      id: 'q-fallback-collab',
      category: 'Cross-Functional Execution',
      focusTag: 'Delivery',
      question: `Tell me about a time an ambiguous product or business request had hidden technical risks. How did you scope it down into a clean, verifiable milestone?`,
      strongAnswerRubric: [
        `Surfaces edge cases early with concrete prototypes or written specs.`,
        `Negotiates scope transparently around user value and technical risk.`,
        `Delivers incremental working slices with measurable checkpoints.`,
      ],
    },
  ];

  let fbIdx = 0;
  while (questions.length < 5 && fbIdx < fallbackPool.length) {
    questions.push(fallbackPool[fbIdx]);
    fbIdx += 1;
  }

  return questions.slice(0, 5);
}

/**
 * Deterministic Zero-Config Local Screening Engine.
 * Re-running on rubric/weight edits takes < 2ms across dozens of candidates.
 */
export function evaluateCandidateLocal(candidate, rubric, llmOverride = null) {
  const rawText = candidate.rawText || '';
  const profile = extractCandidateProfile(rawText, candidate.fileName);
  const experience = extractExperienceData(rawText);
  const mustHaveResult = matchSkillsWithEvidence(rawText, rubric.mustHaveSkills || []);
  const niceToHaveResult = matchSkillsWithEvidence(rawText, rubric.niceToHaveSkills || []);
  const impact = extractImpactAndProjects(rawText);

  const totalMust = (rubric.mustHaveSkills || []).length;
  const totalNice = (rubric.niceToHaveSkills || []).length;

  // Must-Have score with small evidence-depth boost when skills appear inside work/project lines
  let mustHaveScore = 100;
  if (totalMust > 0) {
    const baseRatio = mustHaveResult.matched.length / totalMust;
    const projectBackedCount = mustHaveResult.matched.filter((m) => m.inProjectContext).length;
    const evidenceFactor = mustHaveResult.matched.length > 0
      ? 0.92 + 0.08 * (projectBackedCount / mustHaveResult.matched.length)
      : 1;
    mustHaveScore = Math.min(100, Math.round(baseRatio * 100 * evidenceFactor));
  }

  const niceToHaveScore = totalNice > 0
    ? Math.round((niceToHaveResult.matched.length / totalNice) * 100)
    : 75;

  const skillsScore = totalNice > 0
    ? Math.round(mustHaveScore * 0.8 + niceToHaveScore * 0.2)
    : mustHaveScore;

  // Experience fit score
  let experienceScore = 100;
  const minYears = Number(rubric.minYears ?? 0);
  if (minYears > 0) {
    if (experience.estimatedYears >= minYears) {
      const surplus = Math.min(3, experience.estimatedYears - minYears);
      experienceScore = Math.min(100, Math.round(88 + surplus * 4));
    } else if (experience.estimatedYears > 0) {
      experienceScore = Math.max(15, Math.round((experience.estimatedYears / minYears) * 84));
    } else {
      experienceScore = 20;
    }
  }

  // Slight tenure quality adjustment on experience score if severe job hopping
  if (experience.shortTenuresCount >= 2 && experience.avgTenureMonths !== null && experience.avgTenureMonths < 11) {
    experienceScore = Math.max(15, experienceScore - 10);
  }

  const impactScore = impact.impactScore;

  // Normalize user-configured weights
  const wSkills = Math.max(0, Number(rubric.weights?.skills ?? 55));
  const wExp = Math.max(0, Number(rubric.weights?.experience ?? 25));
  const wImpact = Math.max(0, Number(rubric.weights?.impact ?? 20));
  const wTotal = wSkills + wExp + wImpact || 100;

  let overallScore = Math.round(
    (skillsScore * wSkills + experienceScore * wExp + impactScore * wImpact) / wTotal
  );

  // Sparse resume guardrail
  if (profile.charCount < 220) {
    overallScore = Math.min(overallScore, 35);
  }

  // Merge Live LLM enrichment if present for this candidate & rubric
  let engineMode = 'local';
  let llmSummary = '';
  let riskFlags = buildRiskFlags({ profile, experience, mustHaveResult, impact, rubric });
  let interviewKit = generateTailoredInterviewKit({
    profile,
    rubric,
    mustHaveResult,
    niceToHaveResult,
    impact,
    riskFlags,
    experience,
  });

  if (llmOverride) {
    engineMode = `llm:${llmOverride.provider}`;
    if (typeof llmOverride.semanticScore === 'number' && !Number.isNaN(llmOverride.semanticScore)) {
      // Blend 65% LLM semantic score + 35% weighted rubric score so weight sliders remain responsive
      overallScore = Math.max(0, Math.min(100, Math.round(llmOverride.semanticScore * 0.65 + overallScore * 0.35)));
    }
    if (llmOverride.executiveSummary) {
      llmSummary = llmOverride.executiveSummary;
    }
    if (Array.isArray(llmOverride.additionalRisks) && llmOverride.additionalRisks.length > 0) {
      const mergedRisks = [...riskFlags];
      for (const r of llmOverride.additionalRisks) {
        if (r?.title && !mergedRisks.some((x) => x.title.toLowerCase() === r.title.toLowerCase())) {
          mergedRisks.push({
            severity: r.severity === 'high' ? 'high' : 'medium',
            code: 'LLM_SEMANTIC_RISK',
            title: r.title,
            detail: r.detail || 'Flagged by live LLM semantic review.',
          });
        }
      }
      riskFlags = mergedRisks;
    }
    if (Array.isArray(llmOverride.interviewKit) && llmOverride.interviewKit.length >= 3) {
      interviewKit = llmOverride.interviewKit.slice(0, 5).map((q, idx) => ({
        id: `q-llm-${idx + 1}`,
        category: q.category || 'LLM Tailored Probe',
        focusTag: q.focusTag || 'Semantic',
        question: q.question,
        strongAnswerRubric: Array.isArray(q.strongAnswerRubric)
          ? q.strongAnswerRubric
          : [String(q.strongAnswerRubric || 'Demonstrates specific production ownership and trade-off reasoning.')],
      }));
    }
  }

  const mustHaveRatio = totalMust > 0 ? mustHaveResult.matched.length / totalMust : 1;
  let fitTier = 'Pass';
  if (overallScore >= 75 && mustHaveRatio >= 0.65) {
    fitTier = 'Strong Fit';
  } else if (overallScore >= 52) {
    fitTier = 'Review';
  }

  return {
    id: candidate.id,
    fileName: candidate.fileName,
    fileType: candidate.fileType,
    uploadedAt: candidate.uploadedAt,
    rawText,
    profile,
    experience,
    overallScore,
    fitTier,
    engineMode,
    llmSummary,
    breakdown: {
      mustHaveScore,
      niceToHaveScore,
      skillsScore,
      experienceScore,
      impactScore,
    },
    skills: {
      mustHaveMatched: mustHaveResult.matched,
      mustHaveMissing: mustHaveResult.missing,
      niceToHaveMatched: niceToHaveResult.matched,
      niceToHaveMissing: niceToHaveResult.missing,
    },
    impact,
    riskFlags,
    interviewKit,
  };
}

/**
 * Ranks all candidates deterministically against the active rubric.
 */
export function rankCandidates(candidates, rubric, llmOverridesMap = {}) {
  const evaluated = candidates.map((cand) =>
    evaluateCandidateLocal(cand, rubric, llmOverridesMap[cand.id] || null)
  );

  evaluated.sort((a, b) => {
    if (b.overallScore !== a.overallScore) return b.overallScore - a.overallScore;
    if (b.breakdown.mustHaveScore !== a.breakdown.mustHaveScore) {
      return b.breakdown.mustHaveScore - a.breakdown.mustHaveScore;
    }
    return b.experience.estimatedYears - a.experience.estimatedYears;
  });

  return evaluated.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));
}

/**
 * Default provider models for Live LLM Mode.
 */
export const LLM_PROVIDERS = {
  openai: {
    id: 'openai',
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    placeholderKey: 'sk-...',
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    placeholderKey: 'AIza...',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    defaultModel: 'openai/gpt-4o-mini',
    placeholderKey: 'sk-or-v1-...',
  },
};

function buildLLMPrompt(candidate, rubric) {
  return `You are a Principal Engineering Hiring Panel Evaluator. Evaluate the candidate resume strictly against the Job Description and Rubric. Return ONLY valid JSON with no markdown fences.

JOB TITLE: ${rubric.title}
MUST-HAVE SKILLS: ${(rubric.mustHaveSkills || []).join(', ')}
NICE-TO-HAVE SKILLS: ${(rubric.niceToHaveSkills || []).join(', ')}
MINIMUM EXPERIENCE: ${rubric.minYears} years
WEIGHTS: Skills ${rubric.weights?.skills}%, Experience ${rubric.weights?.experience}%, Impact ${rubric.weights?.impact}%

JOB DESCRIPTION:
${(rubric.description || '').slice(0, 1800)}

CANDIDATE RESUME:
${(candidate.rawText || '').slice(0, 5500)}

Return strict JSON matching this exact schema:
{
  "semanticScore": 0-100 integer,
  "executiveSummary": "2 crisp analytical sentences summarizing fit, strongest proof, and biggest gap",
  "additionalRisks": [
    { "severity": "high" | "medium", "title": "short risk title", "detail": "1 sentence evidence-based reason" }
  ],
  "interviewKit": [
    {
      "category": "Skill Gap" | "Claimed Project" | "Architecture" | "Risk Probe",
      "focusTag": "short 1-3 word tag",
      "question": "specific question citing candidate resume claim or missing skill",
      "strongAnswerRubric": ["bullet 1", "bullet 2", "bullet 3"]
    }
  ]
}
Provide exactly 5 items in interviewKit.`;
}

function parseJsonFromLLMText(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('LLM returned non-JSON content.');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function callProviderAPI({ provider, apiKey, model, prompt }) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('API key is missing. Add a key in Settings or switch to Smart Local Engine.');
  }

  if (provider === 'gemini') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) throw new Error('Gemini returned an empty response.');
    return content;
  }

  const endpoint =
    provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey.trim()}`,
  };
  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = window.location.origin;
    headers['X-Title'] = 'HireLens Screening Workspace';
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are a strict engineering recruiter evaluator that outputs valid JSON only.' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${LLM_PROVIDERS[provider]?.label || provider} API ${res.status}: ${errText.slice(0, 180)}`);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Provider returned an empty completion.');
  return content;
}

/**
 * Evaluates a single candidate using Live LLM Mode.
 */
export async function evaluateCandidateWithLLM(candidate, rubric, llmConfig) {
  const provider = llmConfig?.provider || 'openai';
  const model = (llmConfig?.model || LLM_PROVIDERS[provider]?.defaultModel || 'gpt-4o-mini').trim();
  const prompt = buildLLMPrompt(candidate, rubric);
  const rawResponse = await callProviderAPI({
    provider,
    apiKey: llmConfig?.apiKey,
    model,
    prompt,
  });
  const parsed = parseJsonFromLLMText(rawResponse);
  return {
    provider,
    model,
    evaluatedAt: new Date().toISOString(),
    semanticScore: typeof parsed.semanticScore === 'number' ? parsed.semanticScore : null,
    executiveSummary: parsed.executiveSummary || '',
    additionalRisks: Array.isArray(parsed.additionalRisks) ? parsed.additionalRisks : [],
    interviewKit: Array.isArray(parsed.interviewKit) ? parsed.interviewKit : [],
  };
}

/**
 * Quick connection test for Settings modal.
 */
export async function testLLMConnection(llmConfig) {
  const provider = llmConfig?.provider || 'openai';
  const model = (llmConfig?.model || LLM_PROVIDERS[provider]?.defaultModel || 'gpt-4o-mini').trim();
  const raw = await callProviderAPI({
    provider,
    apiKey: llmConfig?.apiKey,
    model,
    prompt: 'Return strict JSON: {"status":"ok"}',
  });
  const parsed = parseJsonFromLLMText(raw);
  return { ok: true, status: parsed?.status || 'ok', model, provider };
}
