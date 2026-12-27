import React, { useEffect, useRef, useState } from 'react';
import { Printer, X, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function HiringManagerReportModal({
  open,
  onClose,
  allRanked,
  decisions,
  rubric,
}) {
  const dialogRef = useRef(null);
  const [scope, setScope] = useState('shortlisted');

  const shortlisted = allRanked.filter((c) => decisions[c.id] === 'shortlisted');
  const effectiveScope = scope === 'shortlisted' && shortlisted.length === 0 ? 'top3' : scope;
  const reportCandidates =
    effectiveScope === 'shortlisted'
      ? shortlisted
      : effectiveScope === 'top3'
        ? allRanked.slice(0, 3)
        : allRanked;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss when closedby="any" is unsupported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const reportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const avgScore =
    allRanked.length > 0
      ? Math.round(allRanked.reduce((acc, c) => acc + c.overallScore, 0) / allRanked.length)
      : 0;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="report-dialog-title"
      onClose={onClose}
      className="hl-dialog hl-report-dialog w-full max-w-[900px]"
    >
      <div className="flex max-h-[calc(100dvh-32px)] flex-col">
        {/* Non-printable Modal Action Header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#262B36] bg-[#161920] px-5 py-3.5">
          <div>
            <h1 id="report-dialog-title" className="text-sm font-semibold text-[#E6E8EC]">
              Hiring manager report
            </h1>
            <p className="text-[11px] text-[#9AA3B2]">
              Print-calibrated executive packet ready for PDF export
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-md border border-[#262B36] bg-[#0F1115] p-0.5 text-xs">
              <button
                type="button"
                disabled={shortlisted.length === 0}
                onClick={() => setScope('shortlisted')}
                className={`h-7 rounded px-2.5 transition-colors disabled:opacity-40 ${
                  effectiveScope === 'shortlisted'
                    ? 'bg-[#1E222B] font-medium text-[#E6E8EC]'
                    : 'text-[#9AA3B2] hover:text-[#E6E8EC]'
                }`}
              >
                Shortlist ({shortlisted.length})
              </button>
              <button
                type="button"
                onClick={() => setScope('top3')}
                className={`h-7 rounded px-2.5 transition-colors ${
                  effectiveScope === 'top3'
                    ? 'bg-[#1E222B] font-medium text-[#E6E8EC]'
                    : 'text-[#9AA3B2] hover:text-[#E6E8EC]'
                }`}
              >
                Top 3
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`h-7 rounded px-2.5 transition-colors ${
                  effectiveScope === 'all'
                    ? 'bg-[#1E222B] font-medium text-[#E6E8EC]'
                    : 'text-[#9AA3B2] hover:text-[#E6E8EC]'
                }`}
              >
                All ({allRanked.length})
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E6E8EC] px-3 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#D5D9E0]"
            >
              <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close report"
              className="rounded-md p-1.5 text-[#9AA3B2] hover:bg-[#1E222B] hover:text-[#E6E8EC]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Printable Report Content */}
        <div className="print-surface min-h-0 flex-1 overflow-y-auto bg-[#0F1115] p-6 space-y-6">
          {/* Document Masthead */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#262B36] pb-4">
            <div>
              <span className="font-mono text-[11px] text-[#9AA3B2] print-muted">
                HireLens Candidate Evaluation Packet
              </span>
              <h2 className="mt-1 text-xl font-semibold text-[#E6E8EC] print-surface">
                {rubric.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#9AA3B2] print-muted">
                Prepared {reportDate} · {allRanked.length} screened · {shortlisted.length} shortlisted · Pool average {avgScore}/100
              </p>
            </div>

            <div className="print-card rounded-lg border border-[#262B36] bg-[#161920] px-3.5 py-2.5 text-xs">
              <div className="font-medium text-[#E6E8EC] print-surface">Active scoring rubric</div>
              <div className="mt-1 font-mono text-[11px] tabular-nums text-[#9AA3B2] print-muted">
                Skills {rubric.weights.skills}% · Experience {rubric.weights.experience}% · Impact {rubric.weights.impact}%
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-[#9AA3B2] print-muted">
                Min experience: {rubric.minYears}+ yrs · {rubric.mustHaveSkills.length} must-have skills
              </div>
            </div>
          </div>

          {/* Ranked Summary Table */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold text-[#E6E8EC] print-surface">
              Executive summary ({reportCandidates.length} candidate{reportCandidates.length === 1 ? '' : 's'})
            </h3>
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#262B36] text-[#9AA3B2] print-muted">
                  <th className="py-2 pr-3 font-medium">Rank</th>
                  <th className="py-2 px-2 font-medium">Candidate</th>
                  <th className="py-2 px-2 font-medium">Score</th>
                  <th className="py-2 px-2 font-medium">Tier</th>
                  <th className="py-2 px-2 font-medium">Must-haves</th>
                  <th className="py-2 px-2 font-medium">Experience</th>
                  <th className="py-2 pl-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262B36]">
                {reportCandidates.map((c) => {
                  const status = decisions[c.id] || 'Unreviewed';
                  return (
                    <tr key={c.id}>
                      <td className="py-2 pr-3 font-mono tabular-nums text-[#9AA3B2] print-muted">
                        #{c.rank}
                      </td>
                      <td className="py-2 px-2 font-medium text-[#E6E8EC] print-surface">
                        {c.profile.name}
                        <span className="block font-normal text-[11px] text-[#9AA3B2] print-muted">
                          {c.profile.email || c.profile.currentTitle}
                        </span>
                      </td>
                      <td className="py-2 px-2 font-mono font-medium tabular-nums text-[#E6E8EC] print-surface">
                        {c.overallScore}/100
                      </td>
                      <td className="py-2 px-2 text-[#E6E8EC] print-surface">{c.fitTier}</td>
                      <td className="py-2 px-2 font-mono tabular-nums text-[#9AA3B2] print-muted">
                        {c.skills.mustHaveMatched.length}/
                        {c.skills.mustHaveMatched.length + c.skills.mustHaveMissing.length}
                      </td>
                      <td className="py-2 px-2 font-mono tabular-nums text-[#9AA3B2] print-muted">
                        {c.experience.estimatedYears} yrs
                      </td>
                      <td className="py-2 pl-2 capitalize text-[#9AA3B2] print-muted">{status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Individual Candidate Dossiers */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-[#E6E8EC] print-surface">
              Candidate dossiers & recommended interview probes
            </h3>
            {reportCandidates.map((cand) => (
              <article
                key={cand.id}
                className="print-card rounded-xl border border-[#262B36] bg-[#161920] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#262B36] pb-2.5">
                  <div>
                    <h4 className="text-sm font-semibold text-[#E6E8EC] print-surface">
                      #{cand.rank} {cand.profile.name}
                    </h4>
                    <p className="text-xs text-[#9AA3B2] print-muted">
                      {cand.profile.currentTitle} · {cand.profile.email || 'No email'} ·{' '}
                      {cand.experience.estimatedYears} yrs
                    </p>
                  </div>
                  <div className="font-mono text-xs tabular-nums text-[#E6E8EC] print-surface">
                    Overall {cand.overallScore}/100 ({cand.fitTier}) · Must-have {cand.breakdown.mustHaveScore} · Impact {cand.breakdown.impactScore}
                  </div>
                </div>

                {cand.llmSummary && (
                  <p className="text-xs leading-relaxed text-[#E6E8EC] print-surface">
                    {cand.llmSummary}
                  </p>
                )}

                {/* Key Evidence & Missing Skills */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div>
                    <span className="mb-1 block text-[11px] font-medium text-[#2E9E6B]">
                      Verified must-have evidence
                    </span>
                    <ul className="space-y-1 text-[11px] text-[#9AA3B2] print-muted">
                      {cand.skills.mustHaveMatched.slice(0, 4).map((m) => (
                        <li key={m.skill} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#2E9E6B]" strokeWidth={1.5} />
                          <span>
                            <strong className="font-medium text-[#E6E8EC] print-surface">{m.skill}:</strong>{' '}
                            &ldquo;{m.quote.slice(0, 110)}{m.quote.length > 110 ? '...' : ''}&rdquo;
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="mb-1 block text-[11px] font-medium text-[#D99B26]">
                      Skill gaps & risk flags
                    </span>
                    <div className="space-y-1 text-[11px] text-[#9AA3B2] print-muted">
                      <p>
                        Missing must-haves:{' '}
                        <span className="text-[#E6E8EC] print-surface">
                          {cand.skills.mustHaveMissing.length > 0
                            ? cand.skills.mustHaveMissing.join(', ')
                            : 'None'}
                        </span>
                      </p>
                      {cand.riskFlags.length === 0 ? (
                        <p className="text-[#2E9E6B]">No screening risk flags</p>
                      ) : (
                        cand.riskFlags.slice(0, 3).map((r, i) => (
                          <div key={i} className="flex items-start gap-1.5">
                            <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[#D99B26]" strokeWidth={1.5} />
                            <span>{r.title}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Top 3 Tailored Interview Questions */}
                <div className="border-t border-[#262B36] pt-2.5">
                  <span className="mb-1.5 block text-[11px] font-medium text-[#E6E8EC] print-surface">
                    Recommended interview focus questions
                  </span>
                  <ol className="space-y-1.5 pl-4 text-[11px] leading-relaxed text-[#9AA3B2] print-muted list-decimal">
                    {cand.interviewKit.slice(0, 3).map((q) => (
                      <li key={q.id}>
                        <span className="font-medium text-[#E6E8EC] print-surface">[{q.focusTag}]</span>{' '}
                        {q.question}
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
