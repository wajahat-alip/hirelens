import React from 'react';
import {
  Check,
  Columns3,
  Cpu,
  Search,
  X,
  AlertTriangle,
} from 'lucide-react';

function getTierStyles(tier) {
  if (tier === 'Strong Fit') {
    return {
      bar: 'bg-[#2E9E6B]',
      badge: 'border-[#2E9E6B]/35 bg-[#2E9E6B]/12 text-[#2E9E6B]',
      score: 'text-[#2E9E6B]',
    };
  }
  if (tier === 'Review') {
    return {
      bar: 'bg-[#D99B26]',
      badge: 'border-[#D99B26]/35 bg-[#D99B26]/12 text-[#D99B26]',
      score: 'text-[#D99B26]',
    };
  }
  return {
    bar: 'bg-[#D14D56]',
    badge: 'border-[#D14D56]/35 bg-[#D14D56]/12 text-[#D14D56]',
    score: 'text-[#D14D56]',
  };
}

export default function CandidateLeaderboard({
  candidates,
  allCandidatesCount,
  selectedId,
  onSelectCandidate,
  decisions,
  onSetDecision,
  compareIds,
  onToggleCompare,
  filters,
  onChangeFilters,
  minYearsRequired,
  searchInputRef,
  llmReady,
  llmBatchRunning,
  llmBatchProgress,
  onRunLlmBatch,
}) {
  const tiers = ['All', 'Strong Fit', 'Review', 'Pass'];
  const statuses = [
    { id: 'all', label: 'All' },
    { id: 'shortlisted', label: 'Shortlisted' },
    { id: 'rejected', label: 'Rejected' },
    { id: 'unreviewed', label: 'Unreviewed' },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Dense Enterprise Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262B36] bg-[#0F1115] px-4 py-2.5">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {/* Keyword Search */}
          <div className="relative min-w-[200px] flex-1 max-w-[280px]">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C7585]"
              strokeWidth={1.5}
            />
            <input
              ref={searchInputRef}
              type="search"
              value={filters.query}
              onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
              placeholder="Search name, skill, text"
              aria-label="Search candidates"
              className="h-8 w-full rounded-md border border-[#262B36] bg-[#161920] pl-8 pr-8 text-xs text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-[#262B36] bg-[#0F1115] px-1.5 py-0.5 font-mono text-[10px] text-[#6C7585]">
              /
            </kbd>
          </div>

          {/* Fit Tier Filter */}
          <div
            role="group"
            aria-label="Filter by fit tier"
            className="flex items-center rounded-md border border-[#262B36] bg-[#161920] p-0.5"
          >
            {tiers.map((tier) => {
              const active = filters.tier === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, tier })}
                  className={`h-7 rounded px-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-[#1E222B] font-medium text-[#E6E8EC]'
                      : 'text-[#9AA3B2] hover:text-[#E6E8EC]'
                  }`}
                >
                  {tier}
                </button>
              );
            })}
          </div>

          {/* Status Filter */}
          <div
            role="group"
            aria-label="Filter by review status"
            className="flex items-center rounded-md border border-[#262B36] bg-[#161920] p-0.5"
          >
            {statuses.map((st) => {
              const active = filters.status === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, status: st.id })}
                  className={`h-7 rounded px-2.5 text-xs transition-colors ${
                    active
                      ? 'bg-[#1E222B] font-medium text-[#E6E8EC]'
                      : 'text-[#9AA3B2] hover:text-[#E6E8EC]'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          {/* Minimum Score Slider */}
          <div className="flex items-center gap-2 rounded-md border border-[#262B36] bg-[#161920] px-2.5 py-1">
            <label htmlFor="min-score-filter" className="whitespace-nowrap text-[11px] text-[#9AA3B2]">
              Min score
            </label>
            <input
              id="min-score-filter"
              type="range"
              min={0}
              max={95}
              step={5}
              value={filters.minScore}
              onChange={(e) => onChangeFilters({ ...filters, minScore: Number(e.target.value) })}
              className="hl-slider !w-20"
              style={{ '--slider-progress': `${(filters.minScore / 95) * 100}%` }}
            />
            <span className="w-7 text-right font-mono text-[11px] tabular-nums text-[#E6E8EC]">
              {filters.minScore}+
            </span>
          </div>
        </div>

        {/* Right: Count + Optional Batch LLM Trigger */}
        <div className="flex items-center gap-2.5">
          {llmReady && (
            <button
              type="button"
              disabled={llmBatchRunning || candidates.length === 0}
              onClick={onRunLlmBatch}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#2E9E6B]/40 bg-[#2E9E6B]/12 px-2.5 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#2E9E6B]/20 disabled:opacity-50"
            >
              <Cpu className="h-3.5 w-3.5 text-[#2E9E6B]" strokeWidth={1.5} />
              <span>
                {llmBatchRunning && llmBatchProgress
                  ? `LLM ${llmBatchProgress.completed}/${llmBatchProgress.total}`
                  : 'Run LLM batch'}
              </span>
            </button>
          )}

          <span className="font-mono text-xs tabular-nums text-[#9AA3B2]">
            {candidates.length}/{allCandidatesCount} shown
          </span>
        </div>
      </div>

      {/* Candidate Data Table */}
      <div className="min-h-0 flex-1 overflow-auto">
        {candidates.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 px-6 text-center">
            <p className="text-sm font-medium text-[#E6E8EC]">No candidates match current filters</p>
            <p className="text-xs text-[#9AA3B2]">
              Relax the fit tier, status, or minimum score threshold, or upload additional resumes above.
            </p>
            {(filters.query || filters.tier !== 'All' || filters.status !== 'all' || filters.minScore > 0) && (
              <button
                type="button"
                onClick={() =>
                  onChangeFilters({ query: '', tier: 'All', status: 'all', minScore: 0 })
                }
                className="mt-2 rounded-md border border-[#262B36] bg-[#161920] px-3 py-1.5 text-xs text-[#E6E8EC] hover:bg-[#1E222B]"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 border-b border-[#262B36] bg-[#161920] text-xs font-medium text-[#9AA3B2]">
              <tr>
                <th className="w-11 py-2.5 pl-3.5 pr-1.5 font-medium">Rank</th>
                <th className="py-2.5 px-2.5 font-medium">Candidate</th>
                <th className="w-24 py-2.5 px-2.5 font-medium">Score</th>
                <th className="w-24 py-2.5 px-2 font-medium">Fit tier</th>
                <th className="py-2.5 px-2.5 font-medium">Must-have skills</th>
                <th className="w-16 py-2.5 px-2 text-right font-medium">Exp</th>
                <th className="w-28 py-2.5 pl-2 pr-3.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262B36]">
              {candidates.map((cand) => {
                const selected = cand.id === selectedId;
                const decision = decisions[cand.id] || null;
                const inCompare = compareIds.includes(cand.id);
                const tierStyle = getTierStyles(cand.fitTier);
                const totalMust =
                  cand.skills.mustHaveMatched.length + cand.skills.mustHaveMissing.length;
                const highRisks = cand.riskFlags.filter((r) => r.severity === 'high').length;

                return (
                  <tr
                    key={cand.id}
                    onClick={() => onSelectCandidate(cand.id)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCandidate(cand.id);
                      }
                    }}
                    aria-selected={selected}
                    className={`group cursor-pointer transition-colors focus:outline-none focus-visible:bg-[#1E222B] ${
                      selected ? 'bg-[#1E222B]' : 'bg-[#0F1115] hover:bg-[#161920]'
                    }`}
                  >
                    {/* Rank + Signature 3px Status Edge */}
                    <td className="relative py-2.5 pl-3.5 pr-1.5 align-middle">
                      <span
                        className={`absolute inset-y-0 left-0 w-[3px] ${
                          selected ? tierStyle.bar : 'bg-transparent group-hover:bg-[#262B36]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-xs tabular-nums text-[#9AA3B2]">
                        #{cand.rank}
                      </span>
                    </td>

                    {/* Candidate Identity */}
                    <td className="py-2.5 px-2.5 align-middle">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[13px] font-medium text-[#E6E8EC]">
                          {cand.profile.name}
                        </span>
                        {decision === 'shortlisted' && (
                          <span className="inline-flex items-center rounded border border-[#2E9E6B]/40 bg-[#2E9E6B]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#2E9E6B]">
                            Shortlisted
                          </span>
                        )}
                        {decision === 'rejected' && (
                          <span className="inline-flex items-center rounded border border-[#D14D56]/40 bg-[#D14D56]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#D14D56]">
                            Rejected
                          </span>
                        )}
                        {cand.engineMode.startsWith('llm:') && (
                          <span className="inline-flex items-center gap-1 rounded border border-[#343B4A] bg-[#161920] px-1.5 py-0.5 font-mono text-[10px] text-[#9AA3B2]">
                            LLM
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[#9AA3B2]">
                        <span className="max-w-[160px] truncate">{cand.profile.currentTitle}</span>
                        {highRisks > 0 && (
                          <span
                            className="inline-flex items-center gap-0.5 text-[11px] text-[#D99B26]"
                            title={`${highRisks} high-priority risk flag(s)`}
                          >
                            <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
                            <span className="font-mono tabular-nums">{highRisks}</span>
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Overall Match Score */}
                    <td className="py-2.5 px-2.5 align-middle">
                      <div className="flex items-baseline gap-0.5">
                        <span className={`font-mono text-sm font-medium tabular-nums ${tierStyle.score}`}>
                          {cand.overallScore}
                        </span>
                        <span className="font-mono text-[10px] text-[#6C7585]">/100</span>
                      </div>
                      <div className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-[#262B36]">
                        <div
                          className={`h-full ${tierStyle.bar}`}
                          style={{ width: `${cand.overallScore}%` }}
                        />
                      </div>
                    </td>

                    {/* Fit Tier */}
                    <td className="py-2.5 px-2 align-middle">
                      <span
                        className={`inline-flex whitespace-nowrap items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${tierStyle.badge}`}
                      >
                        {cand.fitTier}
                      </span>
                    </td>

                    {/* Matched vs Missing Must-Have Skills */}
                    <td className="py-2.5 px-2.5 align-middle">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="mr-0.5 font-mono text-[11px] font-medium tabular-nums text-[#E6E8EC]">
                          {cand.skills.mustHaveMatched.length}/{totalMust}
                        </span>
                        {cand.skills.mustHaveMatched.slice(0, 2).map((m) => (
                          <span
                            key={m.skill}
                            className="rounded border border-[#2E9E6B]/30 bg-[#2E9E6B]/10 px-1.5 py-0.5 text-[11px] text-[#E6E8EC]"
                          >
                            {m.skill}
                          </span>
                        ))}
                        {cand.skills.mustHaveMatched.length > 2 && (
                          <span className="font-mono text-[10px] text-[#6C7585]">
                            +{cand.skills.mustHaveMatched.length - 2}
                          </span>
                        )}
                        {cand.skills.mustHaveMissing.slice(0, 2).map((miss) => (
                          <span
                            key={miss}
                            className="rounded border border-[#D14D56]/30 bg-[#D14D56]/10 px-1.5 py-0.5 text-[11px] text-[#D14D56]"
                          >
                            −{miss}
                          </span>
                        ))}
                        {cand.skills.mustHaveMissing.length > 2 && (
                          <span className="font-mono text-[10px] text-[#D14D56]">
                            +{cand.skills.mustHaveMissing.length - 2}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Estimated Experience */}
                    <td className="py-2.5 px-2 text-right align-middle">
                      <span
                        className={`whitespace-nowrap font-mono text-xs tabular-nums ${
                          cand.experience.estimatedYears >= minYearsRequired
                            ? 'text-[#E6E8EC]'
                            : 'text-[#D99B26]'
                        }`}
                      >
                        {cand.experience.estimatedYears}y
                      </span>
                      <span className="block whitespace-nowrap font-mono text-[10px] tabular-nums text-[#6C7585]">
                        req {minYearsRequired}+
                      </span>
                    </td>

                    {/* Quick Actions */}
                    <td
                      className="py-2.5 pl-2 pr-3.5 text-right align-middle"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onSetDecision(
                              cand.id,
                              decision === 'shortlisted' ? null : 'shortlisted'
                            )
                          }
                          aria-label={`Shortlist ${cand.profile.name}`}
                          title="Shortlist (S)"
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                            decision === 'shortlisted'
                              ? 'border-[#2E9E6B] bg-[#2E9E6B]/20 text-[#2E9E6B]'
                              : 'border-[#262B36] bg-[#161920] text-[#9AA3B2] hover:border-[#2E9E6B]/50 hover:text-[#2E9E6B]'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onSetDecision(cand.id, decision === 'rejected' ? null : 'rejected')
                          }
                          aria-label={`Reject ${cand.profile.name}`}
                          title="Reject (R)"
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                            decision === 'rejected'
                              ? 'border-[#D14D56] bg-[#D14D56]/20 text-[#D14D56]'
                              : 'border-[#262B36] bg-[#161920] text-[#9AA3B2] hover:border-[#D14D56]/50 hover:text-[#D14D56]'
                          }`}
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleCompare(cand.id)}
                          aria-label={`Compare ${cand.profile.name}`}
                          title={inCompare ? 'Remove from comparison (C)' : 'Add to comparison (C)'}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                            inCompare
                              ? 'border-[#E6E8EC] bg-[#E6E8EC] text-[#0F1115]'
                              : 'border-[#262B36] bg-[#161920] text-[#9AA3B2] hover:bg-[#1E222B] hover:text-[#E6E8EC]'
                          }`}
                        >
                          <Columns3 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Quiet Keyboard Shortcut Footer */}
      <div className="flex items-center justify-between gap-4 border-t border-[#262B36] bg-[#161920] px-4 py-1.5 text-[11px] text-[#6C7585]">
        <div className="hidden items-center gap-3 whitespace-nowrap md:flex">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#262B36] bg-[#0F1115] px-1 font-mono text-[10px] text-[#9AA3B2]">J</kbd>
            <kbd className="rounded border border-[#262B36] bg-[#0F1115] px-1 font-mono text-[10px] text-[#9AA3B2]">K</kbd>
            <span>Navigate</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#262B36] bg-[#0F1115] px-1 font-mono text-[10px] text-[#9AA3B2]">S</kbd>
            <span>Shortlist</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#262B36] bg-[#0F1115] px-1 font-mono text-[10px] text-[#9AA3B2]">R</kbd>
            <span>Reject</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#262B36] bg-[#0F1115] px-1 font-mono text-[10px] text-[#9AA3B2]">C</kbd>
            <span>Compare</span>
          </span>
        </div>
        <span className="truncate font-mono text-[11px] text-[#6C7585]">
          On-device screening · Zero cloud uploads in Local mode
        </span>
      </div>
    </div>
  );
}
