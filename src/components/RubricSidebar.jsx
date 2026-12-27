import React, { useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  RotateCcw,
  ScanText,
  X,
} from 'lucide-react';
import { extractRubricFromJD, normalizeSkillName } from '../engine/skillOntology.js';

export default function RubricSidebar({
  presets,
  activePresetId,
  onSelectPreset,
  rubric,
  onChangeRubric,
  onResetWeights,
}) {
  const [jdExpanded, setJdExpanded] = useState(false);
  const [mustInput, setMustInput] = useState('');
  const [niceInput, setNiceInput] = useState('');
  const [extractNotice, setExtractNotice] = useState('');

  const wSkills = rubric.weights.skills;
  const wExp = rubric.weights.experience;
  const wImpact = rubric.weights.impact;
  const wSum = wSkills + wExp + wImpact || 1;
  const normSkills = Math.round((wSkills / wSum) * 100);
  const normExp = Math.round((wExp / wSum) * 100);
  const normImpact = Math.max(0, 100 - normSkills - normExp);

  const handleAddSkill = (field, rawValue, clearFn) => {
    const cleaned = normalizeSkillName(rawValue);
    if (!cleaned) return;
    const existing = rubric[field] || [];
    if (existing.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      clearFn('');
      return;
    }
    const otherField = field === 'mustHaveSkills' ? 'niceToHaveSkills' : 'mustHaveSkills';
    onChangeRubric({
      ...rubric,
      [field]: [...existing, cleaned],
      [otherField]: (rubric[otherField] || []).filter(
        (s) => s.toLowerCase() !== cleaned.toLowerCase()
      ),
    });
    clearFn('');
  };

  const handleRemoveSkill = (field, skillToRemove) => {
    onChangeRubric({
      ...rubric,
      [field]: (rubric[field] || []).filter((s) => s !== skillToRemove),
    });
  };

  const handleExtractFromJD = () => {
    const extracted = extractRubricFromJD(rubric.description);
    if (extracted.mustHaveSkills.length === 0 && extracted.niceToHaveSkills.length === 0) {
      setExtractNotice('No recognizable skills detected in JD text');
      setTimeout(() => setExtractNotice(''), 3000);
      return;
    }
    onChangeRubric({
      ...rubric,
      mustHaveSkills: extracted.mustHaveSkills.length > 0 ? extracted.mustHaveSkills : rubric.mustHaveSkills,
      niceToHaveSkills: extracted.niceToHaveSkills,
      minYears: extracted.minYears,
    });
    setExtractNotice(
      `Extracted ${extracted.mustHaveSkills.length} must-have, ${extracted.niceToHaveSkills.length} nice-to-have, ${extracted.minYears}+ yrs`
    );
    setTimeout(() => setExtractNotice(''), 3500);
  };

  const handleWeightChange = (key, value) => {
    onChangeRubric({
      ...rubric,
      weights: {
        ...rubric.weights,
        [key]: Number(value),
      },
    });
  };

  const sliders = [
    { key: 'skills', label: 'Skills match', raw: wSkills, pct: normSkills },
    { key: 'experience', label: 'Experience fit', raw: wExp, pct: normExp },
    { key: 'impact', label: 'Project impact', raw: wImpact, pct: normImpact },
  ];

  return (
    <aside
      aria-label="Job description and weighted rubric"
      className="no-print flex h-full w-full flex-col overflow-y-auto border-r border-[#262B36] bg-[#161920] lg:w-[264px] xl:w-[276px] shrink-0"
    >
      {/* Role Selector */}
      <div className="border-b border-[#262B36] p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-[#E6E8EC]">
            <Briefcase className="h-4 w-4 text-[#9AA3B2]" strokeWidth={1.5} />
            <span>Target role</span>
          </div>
          <span className="font-mono text-[11px] text-[#6C7585]">Live rubric</span>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {presets.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`flex flex-col items-start rounded-md border px-3 py-2 text-left transition-colors ${
                  active
                    ? 'border-[#3B4354] bg-[#1E222B] text-[#E6E8EC]'
                    : 'border-[#262B36] bg-[#0F1115]/50 text-[#9AA3B2] hover:bg-[#1E222B]/60 hover:text-[#E6E8EC]'
                }`}
              >
                <span className="text-[13px] font-medium leading-snug">{preset.title}</span>
                <span className="mt-0.5 text-[11px] text-[#6C7585]">
                  {preset.department} · {preset.minYears}+ yrs
                </span>
              </button>
            );
          })}
        </div>

        {/* Role title input */}
        <div className="mt-3">
          <label htmlFor="role-title-input" className="mb-1 block text-[11px] text-[#9AA3B2]">
            Role title
          </label>
          <input
            id="role-title-input"
            type="text"
            value={rubric.title}
            onChange={(e) => onChangeRubric({ ...rubric, title: e.target.value })}
            className="h-8 w-full rounded-md border border-[#262B36] bg-[#0F1115] px-2.5 text-xs text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
          />
        </div>
      </div>

      {/* Job Description Editor + Auto-Extract */}
      <div className="border-b border-[#262B36] p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setJdExpanded((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-[#E6E8EC] hover:text-white"
          >
            <span>Job description</span>
            {jdExpanded ? (
              <ChevronUp className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={handleExtractFromJD}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#262B36] bg-[#1E222B] px-2 text-[11px] font-medium text-[#E6E8EC] transition-colors hover:bg-[#262B36]"
            title="Parse pasted JD to auto-populate Must-Have, Nice-to-Have, and Min Years"
          >
            <ScanText className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
            <span>Auto-extract</span>
          </button>
        </div>

        {extractNotice && (
          <p className="mt-2 rounded-md border border-[#2E9E6B]/30 bg-[#2E9E6B]/10 px-2.5 py-1.5 text-[11px] text-[#E6E8EC]">
            {extractNotice}
          </p>
        )}

        {jdExpanded ? (
          <div className="mt-2.5">
            <label htmlFor="jd-textarea" className="sr-only">
              Paste or edit job description
            </label>
            <textarea
              id="jd-textarea"
              rows={8}
              value={rubric.description}
              onChange={(e) => onChangeRubric({ ...rubric, description: e.target.value })}
              placeholder="Paste full job description text here, then click Auto-extract..."
              className="w-full rounded-md border border-[#262B36] bg-[#0F1115] p-2.5 text-xs leading-relaxed text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
            />
          </div>
        ) : (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#9AA3B2]">
            {rubric.description.replace(/\s+/g, ' ').trim()}
          </p>
        )}
      </div>

      {/* Weighted Rubric Sliders */}
      <div className="border-b border-[#262B36] p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium text-[#E6E8EC]">Scoring weights</span>
          <button
            type="button"
            onClick={onResetWeights}
            className="inline-flex items-center gap-1 text-[11px] text-[#9AA3B2] transition-colors hover:text-[#E6E8EC]"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.5} />
            <span>Reset</span>
          </button>
        </div>

        <div className="space-y-3">
          {sliders.map((item) => (
            <div key={item.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <label htmlFor={`weight-${item.key}`} className="text-[#9AA3B2]">
                  {item.label}
                </label>
                <span className="font-mono text-xs font-medium tabular-nums text-[#E6E8EC]">
                  {item.pct}%
                </span>
              </div>
              <input
                id={`weight-${item.key}`}
                type="range"
                min={0}
                max={100}
                step={5}
                value={item.raw}
                aria-valuetext={`${item.pct} percent`}
                onChange={(e) => handleWeightChange(item.key, e.target.value)}
                className="hl-slider"
                style={{ '--slider-progress': `${item.raw}%` }}
              />
            </div>
          ))}
        </div>

        {/* Normalized ratio bar */}
        <div className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-[#0F1115]" aria-hidden="true">
          <div style={{ width: `${normSkills}%` }} className="bg-[#E6E8EC]/80" />
          <div style={{ width: `${normExp}%` }} className="bg-[#9AA3B2]/60" />
          <div style={{ width: `${normImpact}%` }} className="bg-[#6C7585]/60" />
        </div>
        <p className="mt-2 text-[11px] text-[#6C7585]">
          Normalized to 100%. Adjusting any slider re-ranks candidates immediately.
        </p>
      </div>

      {/* Min Experience Stepper */}
      <div className="border-b border-[#262B36] p-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-xs font-medium text-[#E6E8EC]">Minimum experience</span>
            <span className="text-[11px] text-[#6C7585]">Target years of production work</span>
          </div>
          <div className="flex items-center gap-1 rounded-md border border-[#262B36] bg-[#0F1115] p-0.5">
            <button
              type="button"
              aria-label="Decrease minimum years"
              onClick={() =>
                onChangeRubric({ ...rubric, minYears: Math.max(0, rubric.minYears - 1) })
              }
              className="flex h-7 w-7 items-center justify-center rounded text-[#9AA3B2] transition-colors hover:bg-[#1E222B] hover:text-[#E6E8EC]"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
            <span className="min-w-[44px] text-center font-mono text-xs font-medium tabular-nums text-[#E6E8EC]">
              {rubric.minYears}+ yr
            </span>
            <button
              type="button"
              aria-label="Increase minimum years"
              onClick={() =>
                onChangeRubric({ ...rubric, minYears: Math.min(15, rubric.minYears + 1) })
              }
              className="flex h-7 w-7 items-center justify-center rounded text-[#9AA3B2] transition-colors hover:bg-[#1E222B] hover:text-[#E6E8EC]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Must-Have Skills */}
      <div className="border-b border-[#262B36] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-[#E6E8EC]">Must-have skills</span>
          <span className="font-mono text-[11px] tabular-nums text-[#9AA3B2]">
            {rubric.mustHaveSkills.length} high weight
          </span>
        </div>

        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {rubric.mustHaveSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-md border border-[#343B4A] bg-[#1E222B] px-2 py-1 text-xs text-[#E6E8EC]"
            >
              <span>{skill}</span>
              <button
                type="button"
                aria-label={`Remove must-have skill ${skill}`}
                onClick={() => handleRemoveSkill('mustHaveSkills', skill)}
                className="rounded p-0.5 text-[#9AA3B2] transition-colors hover:text-[#E6E8EC]"
              >
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddSkill('mustHaveSkills', mustInput, setMustInput);
          }}
          className="flex gap-1.5"
        >
          <input
            type="text"
            value={mustInput}
            onChange={(e) => setMustInput(e.target.value)}
            placeholder="Add must-have skill"
            aria-label="Add must-have skill"
            className="h-8 flex-1 rounded-md border border-[#262B36] bg-[#0F1115] px-2.5 text-xs text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-8 items-center justify-center rounded-md border border-[#262B36] bg-[#1E222B] px-2.5 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#262B36]"
          >
            Add
          </button>
        </form>
      </div>

      {/* Nice-to-Have Skills */}
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-[#E6E8EC]">Nice-to-have skills</span>
          <span className="font-mono text-[11px] tabular-nums text-[#6C7585]">
            {rubric.niceToHaveSkills.length} bonus
          </span>
        </div>

        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {rubric.niceToHaveSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-md border border-[#262B36] bg-[#0F1115] px-2 py-1 text-xs text-[#9AA3B2]"
            >
              <span>{skill}</span>
              <button
                type="button"
                aria-label={`Remove nice-to-have skill ${skill}`}
                onClick={() => handleRemoveSkill('niceToHaveSkills', skill)}
                className="rounded p-0.5 text-[#6C7585] transition-colors hover:text-[#E6E8EC]"
              >
                <X className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddSkill('niceToHaveSkills', niceInput, setNiceInput);
          }}
          className="flex gap-1.5"
        >
          <input
            type="text"
            value={niceInput}
            onChange={(e) => setNiceInput(e.target.value)}
            placeholder="Add nice-to-have skill"
            aria-label="Add nice-to-have skill"
            className="h-8 flex-1 rounded-md border border-[#262B36] bg-[#0F1115] px-2.5 text-xs text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-8 items-center justify-center rounded-md border border-[#262B36] bg-[#1E222B] px-2.5 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#262B36]"
          >
            Add
          </button>
        </form>
      </div>
    </aside>
  );
}
