import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Columns3,
  Copy,
  Cpu,
  ExternalLink,
  FileText,
  Mail,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { formatInterviewKitAsText } from '../utils/exportUtils.js';

function getTierAccent(tier) {
  if (tier === 'Strong Fit') return { text: 'text-[#2E9E6B]', bg: 'bg-[#2E9E6B]', border: 'border-[#2E9E6B]/35 bg-[#2E9E6B]/12' };
  if (tier === 'Review') return { text: 'text-[#D99B26]', bg: 'bg-[#D99B26]', border: 'border-[#D99B26]/35 bg-[#D99B26]/12' };
  return { text: 'text-[#D14D56]', bg: 'bg-[#D14D56]', border: 'border-[#D14D56]/35 bg-[#D14D56]/12' };
}

function getBarColor(score) {
  if (score >= 75) return 'bg-[#2E9E6B]';
  if (score >= 52) return 'bg-[#D99B26]';
  return 'bg-[#D14D56]';
}

function formatExternalHref(url) {
  if (!url) return '#';
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

export default function CandidateInspector({
  candidate,
  rubric,
  decision,
  inCompare,
  onSetDecision,
  onToggleCompare,
  onCloseMobile,
  llmReady,
  llmEvaluatingId,
  llmError,
  onEvaluateWithLLM,
}) {
  const [showRawText, setShowRawText] = useState(false);
  const [copiedKit, setCopiedKit] = useState(false);

  if (!candidate) {
    return (
      <aside
        aria-label="Candidate deep-dive inspector"
        className="hidden h-full w-[372px] shrink-0 flex-col items-center justify-center border-l border-[#262B36] bg-[#161920] p-6 text-center lg:flex xl:w-[396px] 2xl:w-[436px]"
      >
        <p className="text-sm font-medium text-[#E6E8EC]">Select a candidate to inspect</p>
        <p className="mt-1 text-xs text-[#9AA3B2]">
          View rubric score breakdown, verbatim skill evidence, risk flags, and tailored interview questions.
        </p>
      </aside>
    );
  }

  const tierAccent = getTierAccent(candidate.fitTier);
  const isEvaluatingThis = llmEvaluatingId === candidate.id;

  const breakdownRows = [
    { label: 'Must-have skills', score: candidate.breakdown.mustHaveScore },
    { label: 'Nice-to-have skills', score: candidate.breakdown.niceToHaveScore },
    { label: 'Experience fit', score: candidate.breakdown.experienceScore },
    { label: 'Quantified impact', score: candidate.breakdown.impactScore },
  ];

  const handleCopyKit = async () => {
    try {
      await navigator.clipboard.writeText(formatInterviewKitAsText(candidate, rubric));
      setCopiedKit(true);
      setTimeout(() => setCopiedKit(false), 2000);
    } catch {
      // Clipboard API fallback skipped silently if blocked
    }
  };

  return (
    <aside
      aria-label={`Candidate inspector for ${candidate.profile.name}`}
      className="flex h-full w-full flex-col overflow-hidden border-l border-[#262B36] bg-[#161920] lg:w-[372px] xl:w-[396px] 2xl:w-[436px] shrink-0"
    >
      {/* Inspector Header with Signature Left Status Bar */}
      <div className="relative border-b border-[#262B36] px-5 py-4">
        <span className={`absolute inset-y-0 left-0 w-[3px] ${tierAccent.bg}`} aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs tabular-nums text-[#9AA3B2]">
                Rank #{candidate.rank}
              </span>
              <span
                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-medium ${tierAccent.border} ${tierAccent.text}`}
              >
                {candidate.fitTier}
              </span>
              {candidate.engineMode.startsWith('llm:') && (
                <span className="rounded border border-[#343B4A] bg-[#0F1115] px-1.5 py-0.5 font-mono text-[10px] text-[#9AA3B2]">
                  {candidate.engineMode.replace('llm:', 'LLM · ')}
                </span>
              )}
            </div>

            <h2 className="mt-1.5 truncate text-base font-semibold text-[#E6E8EC]">
              {candidate.profile.name}
            </h2>
            <p className="truncate text-xs text-[#9AA3B2]">{candidate.profile.currentTitle}</p>
          </div>

          <div className="flex shrink-0 items-start gap-2">
            <div className="text-right">
              <div className={`font-mono text-2xl font-semibold leading-none tabular-nums ${tierAccent.text}`}>
                {candidate.overallScore}
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#6C7585]">/ 100 match</div>
            </div>

            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close inspector"
                className="rounded-md border border-[#262B36] bg-[#0F1115] p-1.5 text-[#9AA3B2] hover:text-[#E6E8EC] lg:hidden"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        {/* Contact & Verified Links */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#9AA3B2]">
          {candidate.profile.email && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
              <Mail className="h-3.5 w-3.5 text-[#6C7585]" strokeWidth={1.5} />
              {candidate.profile.email}
            </span>
          )}
          {candidate.profile.links.github && (
            <a
              href={formatExternalHref(candidate.profile.links.github)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#E6E8EC] underline decoration-[#262B36] underline-offset-2 hover:decoration-[#9AA3B2]"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3 w-3 text-[#6C7585]" strokeWidth={1.5} />
            </a>
          )}
          {candidate.profile.links.portfolio && (
            <a
              href={formatExternalHref(candidate.profile.links.portfolio)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#E6E8EC] underline decoration-[#262B36] underline-offset-2 hover:decoration-[#9AA3B2]"
            >
              <span>Portfolio</span>
              <ExternalLink className="h-3 w-3 text-[#6C7585]" strokeWidth={1.5} />
            </a>
          )}
          {candidate.profile.links.linkedin && (
            <a
              href={formatExternalHref(candidate.profile.links.linkedin)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#E6E8EC] underline decoration-[#262B36] underline-offset-2 hover:decoration-[#9AA3B2]"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3 w-3 text-[#6C7585]" strokeWidth={1.5} />
            </a>
          )}
        </div>

        {/* Decision & Utility Action Row */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onSetDecision(candidate.id, decision === 'shortlisted' ? null : 'shortlisted')
            }
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              decision === 'shortlisted'
                ? 'border-[#2E9E6B] bg-[#2E9E6B]/20 text-[#2E9E6B]'
                : 'border-[#262B36] bg-[#0F1115] text-[#E6E8EC] hover:border-[#2E9E6B]/50 hover:text-[#2E9E6B]'
            }`}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{decision === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSetDecision(candidate.id, decision === 'rejected' ? null : 'rejected')
            }
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              decision === 'rejected'
                ? 'border-[#D14D56] bg-[#D14D56]/20 text-[#D14D56]'
                : 'border-[#262B36] bg-[#0F1115] text-[#9AA3B2] hover:border-[#D14D56]/50 hover:text-[#D14D56]'
            }`}
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{decision === 'rejected' ? 'Rejected' : 'Reject'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(candidate.id)}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
              inCompare
                ? 'border-[#E6E8EC] bg-[#E6E8EC] text-[#0F1115]'
                : 'border-[#262B36] bg-[#0F1115] text-[#9AA3B2] hover:bg-[#1E222B] hover:text-[#E6E8EC]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{inCompare ? 'In compare' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRawText((v) => !v)}
            className={`ml-auto inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors ${
              showRawText
                ? 'border-[#495266] bg-[#1E222B] text-[#E6E8EC]'
                : 'border-[#262B36] bg-[#0F1115] text-[#9AA3B2] hover:text-[#E6E8EC]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{showRawText ? 'Inspector' : 'Raw text'}</span>
          </button>
        </div>

        {llmReady && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-md border border-[#262B36] bg-[#0F1115] px-2.5 py-1.5">
            <span className="text-[11px] text-[#9AA3B2]">
              Run deep semantic evaluation and LLM interview kit
            </span>
            <button
              type="button"
              disabled={isEvaluatingThis}
              onClick={() => onEvaluateWithLLM(candidate)}
              className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-[#2E9E6B]/40 bg-[#2E9E6B]/15 px-2.5 text-[11px] font-medium text-[#E6E8EC] transition-colors hover:bg-[#2E9E6B]/25 disabled:opacity-50"
            >
              <Cpu className="h-3 w-3 text-[#2E9E6B]" strokeWidth={1.5} />
              <span>{isEvaluatingThis ? 'Evaluating...' : 'Evaluate with LLM'}</span>
            </button>
          </div>
        )}

        {llmError && (
          <div className="mt-2 rounded-md border border-[#D14D56]/35 bg-[#D14D56]/10 px-2.5 py-1.5 text-[11px] text-[#E6E8EC]">
            {llmError}
          </div>
        )}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-5 space-y-6">
        {showRawText ? (
          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-[#9AA3B2]">
              <span className="font-mono">{candidate.fileName}</span>
              <span className="font-mono tabular-nums">
                {candidate.profile.charCount.toLocaleString()} chars
              </span>
            </div>
            <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#262B36] bg-[#0F1115] p-3.5 font-mono text-[11px] leading-relaxed text-[#E6E8EC]">
              {candidate.rawText}
            </pre>
          </div>
        ) : (
          <>
            {/* LLM Executive Summary if present */}
            {candidate.llmSummary && (
              <section className="rounded-lg border border-[#2E9E6B]/30 bg-[#0F1115] p-3.5">
                <h3 className="mb-1 text-xs font-medium text-[#2E9E6B]">
                  Semantic evaluation summary
                </h3>
                <p className="text-xs leading-relaxed text-[#E6E8EC]">{candidate.llmSummary}</p>
              </section>
            )}

            {/* 1. Score Breakdown */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-medium text-[#E6E8EC]">Score breakdown</h3>
                <span className="font-mono text-[11px] tabular-nums text-[#6C7585]">
                  {candidate.experience.estimatedYears} yrs ({candidate.experience.source})
                </span>
              </div>
              <div className="space-y-3 rounded-lg border border-[#262B36] bg-[#0F1115] p-3.5">
                {breakdownRows.map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-[#9AA3B2]">{row.label}</span>
                      <span className="font-mono font-medium tabular-nums text-[#E6E8EC]">
                        {row.score}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1E222B]">
                      <div
                        className={`h-full ${getBarColor(row.score)}`}
                        style={{ width: `${row.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 2. Evidence-Backed Skill Matrix */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-medium text-[#E6E8EC]">Evidence-backed skill matrix</h3>
                <span className="font-mono text-[11px] tabular-nums text-[#9AA3B2]">
                  {candidate.skills.mustHaveMatched.length} matched ·{' '}
                  {candidate.skills.mustHaveMissing.length} missing
                </span>
              </div>

              {/* Missing Must-Have & Nice-to-Have Tags */}
              {(candidate.skills.mustHaveMissing.length > 0 ||
                candidate.skills.niceToHaveMissing.length > 0) && (
                <div className="mb-3 rounded-lg border border-[#262B36] bg-[#0F1115] p-3">
                  {candidate.skills.mustHaveMissing.length > 0 && (
                    <div className="mb-2 last:mb-0">
                      <span className="mb-1.5 block text-[11px] text-[#D14D56]">
                        Missing must-have skills
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.mustHaveMissing.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 rounded border border-[#D14D56]/35 bg-[#D14D56]/10 px-2 py-0.5 text-xs text-[#D14D56]"
                          >
                            <XCircle className="h-3 w-3" strokeWidth={1.5} />
                            <span>{skill}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {candidate.skills.niceToHaveMissing.length > 0 && (
                    <div className="mt-2 border-t border-[#262B36] pt-2">
                      <span className="mb-1.5 block text-[11px] text-[#9AA3B2]">
                        Missing nice-to-have skills
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.niceToHaveMissing.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center rounded border border-[#262B36] bg-[#161920] px-2 py-0.5 text-[11px] text-[#9AA3B2]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Matched Skills with Exact Verbatim Quoted Resume Lines */}
              <div className="space-y-2">
                {candidate.skills.mustHaveMatched.map((item) => (
                  <div
                    key={`must-${item.skill}`}
                    className="rounded-lg border border-[#262B36] bg-[#0F1115] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2E9E6B]" strokeWidth={1.5} />
                        <span className="text-xs font-medium text-[#E6E8EC]">{item.skill}</span>
                        <span className="rounded bg-[#1E222B] px-1.5 py-0.5 text-[10px] text-[#9AA3B2]">
                          Must-have
                        </span>
                      </div>
                      <span className="font-mono text-[10px] tabular-nums text-[#6C7585]">
                        L{item.lineNumber} · {item.matchType}
                      </span>
                    </div>
                    <blockquote className="mt-2 border-l-2 border-[#2E9E6B]/50 pl-2.5 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>
                ))}

                {candidate.skills.niceToHaveMatched.map((item) => (
                  <div
                    key={`nice-${item.skill}`}
                    className="rounded-lg border border-[#262B36] bg-[#0F1115]/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2E9E6B]/80" strokeWidth={1.5} />
                        <span className="text-xs font-medium text-[#E6E8EC]">{item.skill}</span>
                        <span className="rounded bg-[#161920] px-1.5 py-0.5 text-[10px] text-[#6C7585]">
                          Nice-to-have
                        </span>
                      </div>
                      <span className="font-mono text-[10px] tabular-nums text-[#6C7585]">
                        L{item.lineNumber} · {item.matchType}
                      </span>
                    </div>
                    <blockquote className="mt-2 border-l-2 border-[#262B36] pl-2.5 font-mono text-[11px] leading-relaxed text-[#9AA3B2]">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Risk & Red-Flag Checks */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-medium text-[#E6E8EC]">Risk & verification flags</h3>
                <span className="font-mono text-[11px] tabular-nums text-[#9AA3B2]">
                  {candidate.riskFlags.length} flag{candidate.riskFlags.length === 1 ? '' : 's'}
                </span>
              </div>

              {candidate.riskFlags.length === 0 ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#2E9E6B]/30 bg-[#2E9E6B]/10 px-3 py-2.5 text-xs text-[#E6E8EC]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E9E6B]" strokeWidth={1.5} />
                  <span>No screening risk flags detected for this rubric.</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {candidate.riskFlags.map((flag, idx) => (
                    <div
                      key={`${flag.code}-${idx}`}
                      className="flex items-start gap-2.5 rounded-lg border border-[#D99B26]/30 bg-[#D99B26]/10 p-3"
                    >
                      {flag.severity === 'high' ? (
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" strokeWidth={1.5} />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B26]" strokeWidth={1.5} />
                      )}
                      <div>
                        <p className="text-xs font-medium text-[#E6E8EC]">{flag.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#9AA3B2]">{flag.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. Tailored Interview Kit Generator */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-medium text-[#E6E8EC]">Tailored interview kit</h3>
                  <p className="text-[11px] text-[#6C7585]">
                    5 probes targeting skill gaps and claimed resume outcomes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyKit}
                  className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#262B36] bg-[#0F1115] px-2.5 text-[11px] font-medium text-[#E6E8EC] transition-colors hover:bg-[#1E222B]"
                >
                  <Copy className="h-3 w-3 text-[#9AA3B2]" strokeWidth={1.5} />
                  <span>{copiedKit ? 'Copied' : 'Copy kit'}</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {candidate.interviewKit.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[#262B36] bg-[#0F1115] p-3.5"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] tabular-nums text-[#9AA3B2]">
                        Q{idx + 1} · {item.category}
                      </span>
                      <span className="rounded border border-[#262B36] bg-[#161920] px-1.5 py-0.5 font-mono text-[10px] text-[#9AA3B2]">
                        {item.focusTag}
                      </span>
                    </div>

                    <p className="text-xs leading-relaxed text-[#E6E8EC]">{item.question}</p>

                    <details className="group mt-2.5 border-t border-[#262B36] pt-2">
                      <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-medium text-[#9AA3B2] hover:text-[#E6E8EC]">
                        <span>What a strong answer looks like</span>
                        <ChevronDown
                          className="h-3.5 w-3.5 transition-transform duration-150 group-open:rotate-180"
                          strokeWidth={1.5}
                        />
                      </summary>
                      <ul className="mt-2 space-y-1.5 pl-3.5 text-xs leading-relaxed text-[#9AA3B2] list-disc">
                        {item.strongAnswerRubric.map((bullet, bIdx) => (
                          <li key={bIdx}>{bullet}</li>
                        ))}
                      </ul>
                    </details>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
