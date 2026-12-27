import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileText } from 'lucide-react';

function CustomTooltip({ active, payload, label, suffix = '' }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-md border border-[#262B36] bg-[#0F1115] px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-[#E6E8EC]">{label}</p>
      <p className="mt-0.5 font-mono tabular-nums text-[#9AA3B2]">
        {payload[0].value}
        {suffix}
      </p>
    </div>
  );
}

export default function AnalyticsView({
  allRanked,
  decisions,
  rubric,
  onExportCsv,
  onOpenReport,
}) {
  const stats = useMemo(() => {
    const total = allRanked.length;
    const strongFit = allRanked.filter((c) => c.fitTier === 'Strong Fit').length;
    const review = allRanked.filter((c) => c.fitTier === 'Review').length;
    const pass = allRanked.filter((c) => c.fitTier === 'Pass').length;
    const shortlisted = allRanked.filter((c) => decisions[c.id] === 'shortlisted').length;
    const rejected = allRanked.filter((c) => decisions[c.id] === 'rejected').length;
    const avgScore =
      total > 0
        ? Math.round(allRanked.reduce((sum, c) => sum + c.overallScore, 0) / total)
        : 0;
    const meetsThreshold = allRanked.filter((c) => c.overallScore >= 60).length;
    const shortlistRate = total > 0 ? Math.round((shortlisted / total) * 100) : 0;
    const strongFitRate = total > 0 ? Math.round((strongFit / total) * 100) : 0;

    // Score distribution buckets
    const buckets = [
      { range: '0–39', count: 0, fill: '#D14D56' },
      { range: '40–59', count: 0, fill: '#D14D56' },
      { range: '60–74', count: 0, fill: '#D99B26' },
      { range: '75–89', count: 0, fill: '#2E9E6B' },
      { range: '90–100', count: 0, fill: '#2E9E6B' },
    ];
    for (const c of allRanked) {
      if (c.overallScore < 40) buckets[0].count += 1;
      else if (c.overallScore < 60) buckets[1].count += 1;
      else if (c.overallScore < 75) buckets[2].count += 1;
      else if (c.overallScore < 90) buckets[3].count += 1;
      else buckets[4].count += 1;
    }

    // Missing skills frequency across applicant pool
    const missingCounts = new Map();
    for (const skill of rubric.mustHaveSkills) {
      missingCounts.set(skill, { skill, missing: 0, type: 'Must-have' });
    }
    for (const skill of rubric.niceToHaveSkills) {
      if (!missingCounts.has(skill)) {
        missingCounts.set(skill, { skill, missing: 0, type: 'Nice-to-have' });
      }
    }
    for (const c of allRanked) {
      for (const m of c.skills.mustHaveMissing) {
        const entry = missingCounts.get(m) || { skill: m, missing: 0, type: 'Must-have' };
        entry.missing += 1;
        missingCounts.set(m, entry);
      }
      for (const n of c.skills.niceToHaveMissing) {
        const entry = missingCounts.get(n) || { skill: n, missing: 0, type: 'Nice-to-have' };
        entry.missing += 1;
        missingCounts.set(n, entry);
      }
    }

    const missingSkills = Array.from(missingCounts.values())
      .filter((item) => item.missing > 0)
      .sort((a, b) => {
        if (b.missing !== a.missing) return b.missing - a.missing;
        return a.type === 'Must-have' ? -1 : 1;
      })
      .map((item) => ({
        ...item,
        pct: total > 0 ? Math.round((item.missing / total) * 100) : 0,
      }))
      .slice(0, 8);

    const funnel = [
      { stage: 'Total screened', count: total, pct: 100, color: 'bg-[#9AA3B2]' },
      {
        stage: 'Score 60+ qualified',
        count: meetsThreshold,
        pct: total > 0 ? Math.round((meetsThreshold / total) * 100) : 0,
        color: 'bg-[#D99B26]',
      },
      {
        stage: 'Strong fit tier',
        count: strongFit,
        pct: strongFitRate,
        color: 'bg-[#2E9E6B]/80',
      },
      {
        stage: 'Shortlisted for interview',
        count: shortlisted,
        pct: shortlistRate,
        color: 'bg-[#2E9E6B]',
      },
    ];

    return {
      total,
      strongFit,
      review,
      pass,
      shortlisted,
      rejected,
      avgScore,
      shortlistRate,
      strongFitRate,
      buckets,
      missingSkills,
      funnel,
    };
  }, [allRanked, decisions, rubric]);

  return (
    <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col overflow-y-auto px-6 py-5">
      {/* Header & Client Handoff Actions */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#262B36] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-base font-semibold text-[#E6E8EC]">Pipeline analytics & handoff</h1>
          <p className="mt-0.5 text-xs text-[#9AA3B2]">
            Applicant pool telemetry and skill-gap density for{' '}
            <span className="text-[#E6E8EC]">{rubric.title}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#262B36] bg-[#161920] px-3 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#1E222B]"
          >
            <Download className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
            <span>
              {stats.shortlisted > 0
                ? `Export shortlist CSV (${stats.shortlisted})`
                : 'Export pool CSV'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E6E8EC] px-3 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#D5D9E0]"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Open hiring manager report</span>
          </button>
        </div>
      </div>

      {/* 4 Crisp KPI Stat Cards (Numbers only, no decorative clutter) */}
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[#262B36] bg-[#161920] p-4">
          <span className="text-xs text-[#9AA3B2]">Screened candidates</span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#E6E8EC]">
            {stats.total}
          </div>
          <p className="mt-1 text-xs text-[#6C7585]">
            {stats.review} in review · {stats.pass} pass
          </p>
        </div>

        <div className="rounded-xl border border-[#262B36] bg-[#161920] p-4">
          <span className="text-xs text-[#9AA3B2]">Average match score</span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="font-mono text-2xl font-semibold tabular-nums text-[#E6E8EC]">
              {stats.avgScore}
            </span>
            <span className="font-mono text-xs text-[#6C7585]">/ 100</span>
          </div>
          <p className="mt-1 text-xs text-[#6C7585]">
            Weights {rubric.weights.skills}/{rubric.weights.experience}/{rubric.weights.impact}
          </p>
        </div>

        <div className="rounded-xl border border-[#262B36] bg-[#161920] p-4">
          <span className="text-xs text-[#9AA3B2]">Strong fit rate</span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#2E9E6B]">
            {stats.strongFitRate}%
          </div>
          <p className="mt-1 text-xs text-[#6C7585]">
            {stats.strongFit} of {stats.total} meet 75+ & core stack
          </p>
        </div>

        <div className="rounded-xl border border-[#262B36] bg-[#161920] p-4">
          <span className="text-xs text-[#9AA3B2]">Shortlist conversion</span>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#E6E8EC]">
            {stats.shortlistRate}%
          </div>
          <p className="mt-1 text-xs text-[#6C7585]">
            {stats.shortlisted} shortlisted · {stats.rejected} rejected
          </p>
        </div>
      </div>

      {/* Asymmetric Visual Grid: Lead Score Distribution Chart (8 cols) + Hiring Funnel (4 cols) */}
      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-[#262B36] bg-[#161920] p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-[#E6E8EC]">Candidate score distribution</h2>
              <p className="mt-0.5 text-xs text-[#9AA3B2]">
                Number of applicants by weighted match score bucket
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#9AA3B2]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#2E9E6B]" /> Strong fit (75+)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D99B26]" /> Review (60–74)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#D14D56]" /> Below threshold
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.buckets} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#262B36" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="range"
                  tick={{ fill: '#9AA3B2', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  axisLine={{ stroke: '#262B36' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#9AA3B2', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#1E222B', opacity: 0.6 }}
                  content={<CustomTooltip suffix=" candidate(s)" />}
                />
                <Bar dataKey="count" isAnimationActive={false} radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {stats.buckets.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Conversion Funnel */}
        <div className="rounded-xl border border-[#262B36] bg-[#161920] p-5 lg:col-span-4">
          <h2 className="text-sm font-medium text-[#E6E8EC]">Shortlist conversion funnel</h2>
          <p className="mt-0.5 text-xs text-[#9AA3B2]">
            Stage-by-stage progression across current batch
          </p>

          <div className="mt-5 space-y-4">
            {stats.funnel.map((step) => (
              <div key={step.stage}>
                <div className="mb-1.5 flex items-baseline justify-between text-xs">
                  <span className="text-[#E6E8EC]">{step.stage}</span>
                  <span className="font-mono tabular-nums text-[#9AA3B2]">
                    {step.count}{' '}
                    <span className="text-[#6C7585]">({step.pct}%)</span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#0F1115]">
                  <div
                    className={`h-full ${step.color}`}
                    style={{ width: `${Math.max(step.count > 0 ? 6 : 0, step.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-[#262B36] bg-[#0F1115] p-3 text-xs text-[#9AA3B2]">
            {stats.shortlisted === 0
              ? 'Mark finalists with Shortlist in the Leaderboard or Compare view to lock in your interview slate.'
              : `${stats.shortlisted} candidate(s) shortlisted and ready for CSV or print-ready Hiring Manager handoff.`}
          </div>
        </div>
      </div>

      {/* Most Common Missing Skills Across Applicant Pool */}
      <div className="rounded-xl border border-[#262B36] bg-[#161920] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-[#E6E8EC]">Most common missing skills</h2>
            <p className="mt-0.5 text-xs text-[#9AA3B2]">
              Share of screened candidates lacking each rubric requirement
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#6C7585]">
            Pool size: {stats.total}
          </span>
        </div>

        {stats.missingSkills.length === 0 ? (
          <p className="text-xs text-[#9AA3B2]">
            Every candidate in the current pool covers all configured rubric skills.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
            {stats.missingSkills.map((item) => (
              <div key={item.skill}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[#E6E8EC]">{item.skill}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                        item.type === 'Must-have'
                          ? 'bg-[#D14D56]/15 text-[#D14D56]'
                          : 'bg-[#1E222B] text-[#9AA3B2]'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-[#9AA3B2]">
                    {item.missing}/{stats.total} missing ({item.pct}%)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0F1115]">
                  <div
                    className={`h-full ${
                      item.type === 'Must-have' ? 'bg-[#D14D56]' : 'bg-[#D99B26]'
                    }`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
