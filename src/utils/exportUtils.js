/**
 * RFC-4180 CSV export (with UTF-8 BOM for Microsoft Excel compatibility)
 * and clipboard formatting helpers for candidate interview kits.
 */

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildShortlistCsv(candidates, decisionsMap, rubric, notesMap = {}) {
  const headers = [
    'Rank',
    'Candidate Name',
    'Email',
    'Role / Title',
    'Decision Status',
    'Overall Score',
    'Fit Tier',
    'Must-Have Score',
    'Nice-to-Have Score',
    'Experience Score',
    'Impact Score',
    'Estimated Years',
    'Matched Must-Have Skills',
    'Missing Must-Have Skills',
    'Risk Flags',
    'Recruiter Notes',
    'Source File',
    'Evaluation Engine',
    'Job Role',
  ];

  const rows = candidates.map((c) => [
    c.rank,
    c.profile.name,
    c.profile.email || 'N/A',
    c.profile.currentTitle,
    decisionsMap[c.id] ? decisionsMap[c.id].charAt(0).toUpperCase() + decisionsMap[c.id].slice(1) : 'Unreviewed',
    c.overallScore,
    c.fitTier,
    c.breakdown.mustHaveScore,
    c.breakdown.niceToHaveScore,
    c.breakdown.experienceScore,
    c.breakdown.impactScore,
    `${c.experience.estimatedYears} yrs`,
    c.skills.mustHaveMatched.map((m) => m.skill).join('; '),
    c.skills.mustHaveMissing.join('; ') || 'None',
    c.riskFlags.map((r) => `[${r.severity.toUpperCase()}] ${r.title}`).join('; ') || 'None',
    (notesMap[c.id] || '').trim(),
    c.fileName,
    c.engineMode,
    rubric.title,
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  // Prepend UTF-8 BOM so Excel preserves UTF-8 cleanly on Windows
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadCsvFile(csvContent, fileName) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function formatInterviewKitAsText(candidate, rubric) {
  const lines = [
    `HireLens Tailored Interview Kit`,
    `Candidate: ${candidate.profile.name} (${candidate.profile.email || 'No email'})`,
    `Target Role: ${rubric.title}`,
    `Match Score: ${candidate.overallScore}/100 (${candidate.fitTier})`,
    ``,
  ];

  candidate.interviewKit.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.category} — ${q.focusTag}]`);
    lines.push(`   Question: ${q.question}`);
    lines.push(`   What a Strong Answer Looks Like:`);
    q.strongAnswerRubric.forEach((bullet) => {
      lines.push(`   - ${bullet}`);
    });
    lines.push('');
  });

  return lines.join('\n');
}
