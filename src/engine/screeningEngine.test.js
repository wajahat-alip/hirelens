import { describe, expect, it } from 'vitest';
import { SAMPLE_CANDIDATES, SAMPLE_JOB_DESCRIPTIONS } from '../data/sampleData.js';
import { extractRubricFromJD } from './skillOntology.js';
import {
  evaluateCandidateLocal,
  extractExperienceData,
  rankCandidates,
} from './screeningEngine.js';
import { buildShortlistCsv } from '../utils/exportUtils.js';

describe('HireLens Screening Engine', () => {
  const fullStackJD = SAMPLE_JOB_DESCRIPTIONS[0];
  const aiAutomationJD = SAMPLE_JOB_DESCRIPTIONS[1];

  it('ranks Elena Rostova #1 for Senior Full-Stack Engineer and Jordan Vance as Pass', () => {
    const ranked = rankCandidates(SAMPLE_CANDIDATES, fullStackJD);
    expect(ranked).toHaveLength(6);
    expect(ranked[0].profile.name).toBe('Elena Rostova');
    expect(ranked[0].fitTier).toBe('Strong Fit');
    expect(ranked[0].overallScore).toBeGreaterThanOrEqual(85);

    const jordan = ranked.find((c) => c.profile.name === 'Jordan Vance');
    expect(jordan).toBeDefined();
    expect(jordan.fitTier).toBe('Pass');
    expect(jordan.riskFlags.some((f) => f.code === 'NO_PORTFOLIO_GITHUB')).toBe(true);
    expect(jordan.riskFlags.some((f) => f.code === 'SHORT_TENURE')).toBe(true);
    expect(jordan.riskFlags.some((f) => f.code === 'NO_QUANTIFIED_METRICS')).toBe(true);
  });

  it('re-ranks Marcus Chen #1 when switching to AI Automation Developer JD', () => {
    const rankedAI = rankCandidates(SAMPLE_CANDIDATES, aiAutomationJD);
    expect(rankedAI[0].profile.name).toBe('Marcus Chen');
    expect(rankedAI[0].fitTier).toBe('Strong Fit');
    expect(rankedAI[0].skills.mustHaveMissing).toHaveLength(0);
  });

  it('extracts verbatim quoted resume lines proving matched skills', () => {
    const priyaRaw = SAMPLE_CANDIDATES.find((c) => c.id === 'cand-priya');
    const result = evaluateCandidateLocal(priyaRaw, fullStackJD);
    const reactEvidence = result.skills.mustHaveMatched.find((m) => m.skill === 'React');
    expect(reactEvidence).toBeDefined();
    expect(reactEvidence.quote.length).toBeGreaterThan(20);
    expect(priyaRaw.rawText).toContain(reactEvidence.quote);
    expect(result.skills.mustHaveMissing).toContain('AWS');
    expect(result.skills.mustHaveMissing).toContain('Docker');
  });

  it('generates 5 tailored interview questions with Strong Answer rubrics for every candidate', () => {
    const ranked = rankCandidates(SAMPLE_CANDIDATES, fullStackJD);
    for (const cand of ranked) {
      expect(cand.interviewKit).toHaveLength(5);
      for (const q of cand.interviewKit) {
        expect(q.question.length).toBeGreaterThan(30);
        expect(Array.isArray(q.strongAnswerRubric)).toBe(true);
        expect(q.strongAnswerRubric.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('re-scores dynamically when custom rubric weights change', () => {
    const sofiaRaw = SAMPLE_CANDIDATES.find((c) => c.id === 'cand-sofia');
    const skillsHeavy = evaluateCandidateLocal(sofiaRaw, {
      ...fullStackJD,
      weights: { skills: 80, experience: 10, impact: 10 },
    });
    const expHeavy = evaluateCandidateLocal(sofiaRaw, {
      ...fullStackJD,
      weights: { skills: 10, experience: 80, impact: 10 },
    });
    expect(skillsHeavy.overallScore).not.toBe(expHeavy.overallScore);
  });

  it('parses and deduplicates work history date ranges including MM/YYYY formats', () => {
    const exp = extractExperienceData(`
      Senior Engineer
      01/2022 - 12/2024
      Staff Engineer
      Jan 2023 - Dec 2025
    `);
    // Overlapping 2022-2024 and 2023-2025 spans 4 years total (not 6!)
    expect(exp.estimatedYears).toBe(4);
  });

  it('uses grammatically correct article ("an AI Automation Developer") in interview questions', () => {
    const elena = SAMPLE_CANDIDATES.find((c) => c.id === 'cand-elena');
    const result = evaluateCandidateLocal(elena, aiAutomationJD);
    expect(result.interviewKit[0].question).toContain('an AI Automation Developer');
    expect(result.interviewKit[0].question).not.toContain('a AI Automation Developer');
  });

  it('extracts Must-Have, Nice-to-Have, and Min Years from raw JD text', () => {
    const extractedAI = extractRubricFromJD(aiAutomationJD.description);
    expect(extractedAI.minYears).toBe(2);
    expect(extractedAI.mustHaveSkills).toContain('Python');
    expect(extractedAI.mustHaveSkills).toContain('RAG');
    expect(extractedAI.mustHaveSkills).toContain('LangChain');

    const extractedFS = extractRubricFromJD(fullStackJD.description);
    expect(extractedFS.minYears).toBe(4);
    expect(extractedFS.mustHaveSkills).toContain('React');
    expect(extractedFS.mustHaveSkills).toContain('TypeScript');
    expect(extractedFS.mustHaveSkills).toContain('PostgreSQL');
  });

  it('builds RFC-4180 CSV with UTF-8 BOM and recruiter notes', () => {
    const ranked = rankCandidates(SAMPLE_CANDIDATES, fullStackJD);
    const csv = buildShortlistCsv(
      ranked.slice(0, 2),
      { 'cand-elena': 'shortlisted' },
      fullStackJD,
      { 'cand-elena': 'Strong architecture depth, advance to panel' }
    );
    expect(csv.startsWith('\uFEFFRank,Candidate Name')).toBe(true);
    expect(csv).toContain('Elena Rostova');
    expect(csv).toContain('Shortlisted');
    expect(csv).toContain('Strong architecture depth, advance to panel');
  });
});
