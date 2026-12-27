import React from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Columns3,
  Plus,
  X,
  XCircle,
} from 'lucide-react';

function getTierColor(tier) {
  if (tier === 'Strong Fit') return { text: 'text-[#2E9E6B]', bar: 'bg-[#2E9E6B]', pill: 'border-[#2E9E6B]/35 bg-[#2E9E6B]/12 text-[#2E9E6B]' };
  if (tier === 'Review') return { text: 'text-[#D99B26]', bar: 'bg-[#D99B26]', pill: 'border-[#D99B26]/35 bg-[#D99B26]/12 text-[#D99B26]' };
  return { text: 'text-[#D14D56]', bar: 'bg-[#D14D56]', pill: 'border-[#D14D56]/35 bg-[#D14D56]/12 text-[#D14D56]' };
}

export default function CompareView({
  allRanked,
  compareIds,
  onToggleCompare,
  onSetCompareIds,
  decisions,
  onSetDecision,
  rubric,
  onInspectCandidate,
}) {
  const selectedCandidates = compareIds
    .map((id) => allRanked.find((c) => c.id === id))
    .filter(Boolean)
    .slice(0, 3);

  const availableToAdd = allRanked.filter((c) => !compareIds.includes(c.id));

  const handleCompareTop3 = () => {
    onSetCompareIds(allRanked.slice(0, 3).map((c) => c.id));
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col overflow-y-auto px-6 py-5">
      {/* Header & Candidate Slot Bar */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#262B36] pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-base font-semibold text-[#E6E8EC]">Side-by-side candidate compare</h1>
          <p className="mt-0.5 text-xs text-[#9AA3B2]">
            Compare 2 to 3 finalists across weighted rubric scores, verified skills, experience, and risks for{' '}
            <span className="text-[#E6E8EC]">{rubric.title}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableToAdd.length > 0 && selectedCandidates.length < 3 && (
            <div className="flex items-center gap-1.5">
              <label htmlFor="compare-add-select" className="sr-only">
                Add candidate to comparison
              </label>
              <select
                id="compare-add-select"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onToggleCompare(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="h-8 rounded-md border border-[#262B36] bg-[#161920] px-2.5 text-xs text-[#E6E8EC] focus:border-[#495266] focus:outline-none"
              >
                <option value="" disabled>
                  + Add candidate ({selectedCandidates.length}/3)
                </option>
                {availableToAdd.map((cand) => (
                  <option key={cand.id} value={cand.id}>
                    #{cand.rank} {cand.profile.name} ({cand.overallScore}/100)
                  </option>
                ))}
              </select>
            </div>
          )}

          {allRanked.length >= 2 && (
            <button
              type="button"
              onClick={handleCompareTop3}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#262B36] bg-[#161920] px-3 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#1E222B]"
            >
              <Columns3 className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
              <span>Load top 3</span>
            </button>
          )}

          {selectedCandidates.length > 0 && (
            <button
              type="button"
              onClick={() => onSetCompareIds([])}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#262B36] bg-[#0F1115] px-2.5 text-xs text-[#9AA3B2] transition-colors hover:text-[#E6E8EC]"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Empty / Under-2 Prompt */}
      {selectedCandidates.length < 2 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-[#262B36] bg-[#161920] p-8 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-[#262B36] bg-[#0F1115] text-[#9AA3B2]">
            <Columns3 className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h2 className="text-sm font-medium text-[#E6E8EC]">
            Select at least 2 candidates to compare
          </h2>
          <p className="mt-1 max-w-md text-xs text-[#9AA3B2]">
            Use the Compare buttons in the Leaderboard, pick candidates from the dropdown above, or load the top 3 ranked candidates immediately.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {allRanked.slice(0, 6).map((cand) => {
              const chosen = compareIds.includes(cand.id);
              return (
                <button
                  key={cand.id}
                  type="button"
                  onClick={() => onToggleCompare(cand.id)}
                  className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs transition-colors ${
                    chosen
                      ? 'border-[#E6E8EC] bg-[#E6E8EC] font-medium text-[#0F1115]'
                      : 'border-[#262B36] bg-[#0F1115] text-[#E6E8EC] hover:bg-[#1E222B]'
                  }`}
                >
                  <Plus className={`h-3.5 w-3.5 ${chosen ? 'rotate-45' : ''}`} strokeWidth={1.5} />
                  <span>{cand.profile.name}</span>
                  <span className={`font-mono tabular-nums ${chosen ? 'text-[#0F1115]/70' : 'text-[#9AA3B2]'}`}>
                    {cand.overallScore}
                  </span>
                </button>
              );
            })}
          </div>

          {allRanked.length >= 2 && (
            <button
              type="button"
              onClick={handleCompareTop3}
              className="mt-5 inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E6E8EC] px-3.5 text-xs font-medium text-[#0F1115] hover:bg-[#D5D9E0]"
            >
              Compare top 3 ranked candidates
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Candidate Column Headers & Decision Controls */}
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: `200px repeat(${selectedCandidates.length}, minmax(0, 1fr))` }}
          >
            <div className="flex flex-col justify-end rounded-xl border border-[#262B36] bg-[#161920] p-4">
              <span className="text-xs font-medium text-[#E6E8EC]">Decision criteria</span>
              <span className="mt-1 text-[11px] text-[#6C7585]">
                Aligned on active rubric weights and skill requirements
              </span>
            </div>

            {selectedCandidates.map((cand) => {
              const style = getTierColor(cand.fitTier);
              const decision = decisions[cand.id] || null;
              return (
                <div
                  key={cand.id}
                  className="relative overflow-hidden rounded-xl border border-[#262B36] bg-[#161920] p-4"
                >
                  <span className={`absolute inset-x-0 top-0 h-[3px] ${style.bar}`} aria-hidden="true" />
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#9AA3B2]">#{cand.rank}</span>
                        <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${style.pill}`}>
                          {cand.fitTier}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectCandidate(cand.id)}
                        className="mt-1.5 block truncate text-left text-sm font-semibold text-[#E6E8EC] hover:underline"
                      >
                        {cand.profile.name}
                      </button>
                      <p className="truncate text-xs text-[#9AA3B2]">{cand.profile.currentTitle}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleCompare(cand.id)}
                      aria-label={`Remove ${cand.profile.name} from compare`}
                      className="rounded p-1 text-[#6C7585] hover:bg-[#1E222B] hover:text-[#E6E8EC]"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between border-t border-[#262B36] pt-3">
                    <div>
                      <span className={`font-mono text-2xl font-semibold tabular-nums ${style.text}`}>
                        {cand.overallScore}
                      </span>
                      <span className="ml-1 font-mono text-xs text-[#6C7585]">/100</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onSetDecision(cand.id, decision === 'shortlisted' ? null : 'shortlisted')
                        }
                        className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-xs font-medium transition-colors ${
                          decision === 'shortlisted'
                            ? 'border-[#2E9E6B] bg-[#2E9E6B]/20 text-[#2E9E6B]'
                            : 'border-[#262B36] bg-[#0F1115] text-[#E6E8EC] hover:border-[#2E9E6B]/50'
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={1.5} />
                        <span>{decision === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSetDecision(cand.id, decision === 'rejected' ? null : 'rejected')
                        }
                        aria-label={`Reject ${cand.profile.name}`}
                        className={`inline-flex h-7 w-7 items-center justify-center rounded border transition-colors ${
                          decision === 'rejected'
                            ? 'border-[#D14D56] bg-[#D14D56]/20 text-[#D14D56]'
                            : 'border-[#262B36] bg-[#0F1115] text-[#9AA3B2] hover:border-[#D14D56]/50 hover:text-[#D14D56]'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Synchronized Score Breakdown Comparison */}
          <div className="overflow-hidden rounded-xl border border-[#262B36] bg-[#161920]">
            <div className="border-b border-[#262B36] px-4 py-2.5 text-xs font-medium text-[#E6E8EC]">
              Weighted score breakdown
            </div>
            {[
              { label: 'Must-have skills', key: 'mustHaveScore' },
              { label: 'Nice-to-have skills', key: 'niceToHaveScore' },
              { label: 'Experience fit', key: 'experienceScore' },
              { label: 'Quantified impact', key: 'impactScore' },
            ].map((metric) => {
              const bestVal = Math.max(...selectedCandidates.map((c) => c.breakdown[metric.key]));
              return (
                <div
                  key={metric.key}
                  className="grid items-center gap-4 border-b border-[#262B36] px-4 py-3 last:border-b-0"
                  style={{ gridTemplateColumns: `200px repeat(${selectedCandidates.length}, minmax(0, 1fr))` }}
                >
                  <span className="text-xs text-[#9AA3B2]">{metric.label}</span>
                  {selectedCandidates.map((cand) => {
                    const val = cand.breakdown[metric.key];
                    const isLeader = val === bestVal && bestVal > 0;
                    return (
                      <div key={cand.id}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className={`font-mono tabular-nums ${isLeader ? 'font-medium text-[#E6E8EC]' : 'text-[#9AA3B2]'}`}>
                            {val} / 100
                          </span>
                          {isLeader && (
                            <span className="font-mono text-[10px] text-[#2E9E6B]">Leader</span>
                          )}
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0F1115]">
                          <div
                            className={`h-full ${
                              val >= 75 ? 'bg-[#2E9E6B]' : val >= 52 ? 'bg-[#D99B26]' : 'bg-[#D14D56]'
                            }`}
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Must-Have Skill-by-Skill Matrix */}
          <div className="overflow-hidden rounded-xl border border-[#262B36] bg-[#161920]">
            <div className="border-b border-[#262B36] px-4 py-2.5 text-xs font-medium text-[#E6E8EC]">
              Must-have skill coverage
            </div>
            {rubric.mustHaveSkills.map((skill) => (
              <div
                key={skill}
                className="grid items-center gap-4 border-b border-[#262B36] px-4 py-2.5 last:border-b-0"
                style={{ gridTemplateColumns: `200px repeat(${selectedCandidates.length}, minmax(0, 1fr))` }}
              >
                <span className="text-xs font-medium text-[#E6E8EC]">{skill}</span>
                {selectedCandidates.map((cand) => {
                  const found = cand.skills.mustHaveMatched.find((m) => m.skill === skill);
                  return (
                    <div key={cand.id} className="min-w-0">
                      {found ? (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2E9E6B]" strokeWidth={1.5} />
                          <span className="truncate font-mono text-[11px] text-[#9AA3B2]" title={found.quote}>
                            L{found.lineNumber}: &ldquo;{found.quote}&rdquo;
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-[#D14D56]">
                          <XCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                          <span>Not found</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Experience, Quantified Impact & Risk Comparison */}
          <div className="overflow-hidden rounded-xl border border-[#262B36] bg-[#161920]">
            <div className="border-b border-[#262B36] px-4 py-2.5 text-xs font-medium text-[#E6E8EC]">
              Experience, top quantified impact & risk flags
            </div>

            {/* Experience row */}
            <div
              className="grid items-start gap-4 border-b border-[#262B36] px-4 py-3"
              style={{ gridTemplateColumns: `200px repeat(${selectedCandidates.length}, minmax(0, 1fr))` }}
            >
              <span className="text-xs text-[#9AA3B2]">Experience & tenure</span>
              {selectedCandidates.map((cand) => (
                <div key={cand.id} className="text-xs">
                  <span
                    className={`font-mono font-medium tabular-nums ${
                      cand.experience.estimatedYears >= rubric.minYears
                        ? 'text-[#E6E8EC]'
                        : 'text-[#D99B26]'
                    }`}
                  >
                    {cand.experience.estimatedYears} yrs
                  </span>
                  <span className="ml-1.5 text-[#6C7585]">(req {rubric.minYears}+ yrs)</span>
                  {cand.experience.avgTenureMonths !== null && (
                    <p className="mt-0.5 text-[11px] text-[#9AA3B2]">
                      Avg tenure: <span className="font-mono tabular-nums">{cand.experience.avgTenureMonths} mo</span>{' '}
                      across {cand.experience.tenures.length} role(s)
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Top Quantified Impact row */}
            <div
              className="grid items-start gap-4 border-b border-[#262B36] px-4 py-3"
              style={{ gridTemplateColumns: `200px repeat(${selectedCandidates.length}, minmax(0, 1fr))` }}
            >
              <span className="text-xs text-[#9AA3B2]">Top verified metric</span>
              {selectedCandidates.map((cand) => (
                <div key={cand.id} className="text-xs">
                  {cand.impact.impactHighlights[0] ? (
                    <p className="font-mono text-[11px] leading-relaxed text-[#E6E8EC]">
                      &ldquo;{cand.impact.impactHighlights[0].quote}&rdquo;
                    </p>
                  ) : (
                    <span className="text-[#6C7585]">No quantified metrics extracted</span>
                  )}
                </div>
              ))}
            </div>

            {/* Risk Flags row */}
            <div
              className="grid items-start gap-4 px-4 py-3"
              style={{ gridTemplateColumns: `200px repeat(${selectedCandidates.length}, minmax(0, 1fr))` }}
            >
              <span className="text-xs text-[#9AA3B2]">Screening risks</span>
              {selectedCandidates.map((cand) => (
                <div key={cand.id} className="space-y-1.5">
                  {cand.riskFlags.length === 0 ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#2E9E6B]">
                      <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Clean profile
                    </span>
                  ) : (
                    cand.riskFlags.map((flag, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-1.5 rounded border border-[#D99B26]/30 bg-[#D99B26]/10 px-2 py-1.5 text-[11px] text-[#E6E8EC]"
                      >
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[#D99B26]" strokeWidth={1.5} />
                        <span>{flag.title}</span>
                      </div>
                    ))
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
