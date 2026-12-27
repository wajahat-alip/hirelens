import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SAMPLE_CANDIDATES,
  SAMPLE_JOB_DESCRIPTIONS,
} from './data/sampleData.js';
import {
  LLM_PROVIDERS,
  evaluateCandidateWithLLM,
  rankCandidates,
} from './engine/screeningEngine.js';
import { buildShortlistCsv, downloadCsvFile } from './utils/exportUtils.js';
import TopBar from './components/TopBar.jsx';
import RubricSidebar from './components/RubricSidebar.jsx';
import BulkUploadZone from './components/BulkUploadZone.jsx';
import CandidateLeaderboard from './components/CandidateLeaderboard.jsx';
import CandidateInspector from './components/CandidateInspector.jsx';
import CompareView from './components/CompareView.jsx';
import AnalyticsView from './components/AnalyticsView.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import HiringManagerReportModal from './components/HiringManagerReportModal.jsx';

const LLM_STORAGE_KEY = 'hirelens_llm_config_v1';

function loadInitialLLMConfig() {
  try {
    const raw = window.localStorage.getItem(LLM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        mode: parsed.mode === 'llm' ? 'llm' : 'local',
        provider: LLM_PROVIDERS[parsed.provider] ? parsed.provider : 'openai',
        model: parsed.model || LLM_PROVIDERS[parsed.provider]?.defaultModel || 'gpt-4o-mini',
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      };
    }
  } catch {
    // Ignore storage read failures
  }
  return {
    mode: 'local',
    provider: 'openai',
    model: LLM_PROVIDERS.openai.defaultModel,
    apiKey: '',
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('leaderboard');
  const [activePresetId, setActivePresetId] = useState(SAMPLE_JOB_DESCRIPTIONS[0].id);
  const [rubric, setRubric] = useState(() => ({
    ...SAMPLE_JOB_DESCRIPTIONS[0],
    weights: { ...SAMPLE_JOB_DESCRIPTIONS[0].weights },
    mustHaveSkills: [...SAMPLE_JOB_DESCRIPTIONS[0].mustHaveSkills],
    niceToHaveSkills: [...SAMPLE_JOB_DESCRIPTIONS[0].niceToHaveSkills],
  }));

  const [rawCandidates, setRawCandidates] = useState(() => SAMPLE_CANDIDATES);
  const [decisionsByRole, setDecisionsByRole] = useState({
    'jd-fullstack': { 'cand-elena': 'shortlisted' },
    'jd-ai-automation': { 'cand-marcus': 'shortlisted' },
  });
  const decisions = useMemo(
    () => decisionsByRole[rubric.id] || {},
    [decisionsByRole, rubric.id]
  );
  const [compareIds, setCompareIds] = useState(['cand-elena', 'cand-sofia', 'cand-priya']);
  const [selectedCandidateId, setSelectedCandidateId] = useState('cand-elena');
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [filters, setFilters] = useState({
    query: '',
    tier: 'All',
    status: 'all',
    minScore: 0,
  });

  const [llmConfig, setLlmConfig] = useState(loadInitialLLMConfig);
  const [llmOverridesByRole, setLlmOverridesByRole] = useState({});
  const [llmEvaluatingId, setLlmEvaluatingId] = useState(null);
  const [llmBatchRunning, setLlmBatchRunning] = useState(false);
  const [llmBatchProgress, setLlmBatchProgress] = useState(null);
  const [llmError, setLlmError] = useState('');

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const searchInputRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3000);
  };

  // Persist Live LLM settings solely in localStorage
  const handleSaveLLMConfig = (nextConfig) => {
    setLlmConfig(nextConfig);
    try {
      window.localStorage.setItem(LLM_STORAGE_KEY, JSON.stringify(nextConfig));
    } catch {
      // Ignore storage quota issues
    }
    showToast(
      nextConfig.mode === 'llm' && nextConfig.apiKey.trim()
        ? `Live LLM Mode enabled (${LLM_PROVIDERS[nextConfig.provider]?.label})`
        : 'Smart Local Engine active'
    );
  };

  // Instantaneous deterministic ranking whenever candidates, rubric, weights, or LLM overrides change
  const roleOverrides = llmOverridesByRole[rubric.id] || {};
  const rankedCandidates = useMemo(
    () => rankCandidates(rawCandidates, rubric, roleOverrides),
    [rawCandidates, rubric, roleOverrides]
  );

  // Instant filtered view for Leaderboard
  const filteredCandidates = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return rankedCandidates.filter((cand) => {
      if (filters.tier !== 'All' && cand.fitTier !== filters.tier) return false;
      const decision = decisions[cand.id] || 'unreviewed';
      if (filters.status !== 'all' && decision !== filters.status) return false;
      if (cand.overallScore < filters.minScore) return false;
      if (q) {
        const haystack = [
          cand.profile.name,
          cand.profile.email,
          cand.profile.currentTitle,
          cand.fileName,
          cand.rawText,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [rankedCandidates, filters, decisions]);

  const selectedCandidate = useMemo(() => {
    return (
      rankedCandidates.find((c) => c.id === selectedCandidateId)
      || filteredCandidates[0]
      || rankedCandidates[0]
      || null
    );
  }, [rankedCandidates, filteredCandidates, selectedCandidateId]);

  const shortlistedCount = useMemo(
    () => rankedCandidates.filter((c) => decisions[c.id] === 'shortlisted').length,
    [rankedCandidates, decisions]
  );

  const llmReady = llmConfig.mode === 'llm' && Boolean(llmConfig.apiKey?.trim());

  // Switch between preloaded Job Descriptions
  const handleSelectPreset = (presetId) => {
    const preset = SAMPLE_JOB_DESCRIPTIONS.find((jd) => jd.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setRubric({
      ...preset,
      weights: { ...preset.weights },
      mustHaveSkills: [...preset.mustHaveSkills],
      niceToHaveSkills: [...preset.niceToHaveSkills],
    });
    // Select the new #1 candidate cleanly after switch
    const newlyRanked = rankCandidates(rawCandidates, preset, llmOverridesByRole[preset.id] || {});
    if (newlyRanked[0]) {
      setSelectedCandidateId(newlyRanked[0].id);
      setCompareIds(newlyRanked.slice(0, 3).map((c) => c.id));
    }
    showToast(`Switched rubric to ${preset.title}`);
  };

  const handleResetWeights = () => {
    const preset = SAMPLE_JOB_DESCRIPTIONS.find((jd) => jd.id === activePresetId);
    const defaultWeights = preset ? { ...preset.weights } : { skills: 55, experience: 25, impact: 20 };
    setRubric((prev) => ({ ...prev, weights: defaultWeights }));
  };

  const handleCandidatesAdded = (newItems) => {
    setRawCandidates((prev) => [...newItems, ...prev]);
    if (newItems[0]) {
      setSelectedCandidateId(newItems[0].id);
    }
    showToast(`Parsed and ranked ${newItems.length} resume${newItems.length === 1 ? '' : 's'}`);
  };

  const handleResetSamples = () => {
    setRawCandidates(SAMPLE_CANDIDATES);
    setDecisionsByRole({
      'jd-fullstack': { 'cand-elena': 'shortlisted' },
      'jd-ai-automation': { 'cand-marcus': 'shortlisted' },
    });
    setSelectedCandidateId(SAMPLE_CANDIDATES[0].id);
    setCompareIds(['cand-elena', 'cand-sofia', 'cand-priya']);
    showToast('Restored 6 sample resumes');
  };

  const handleClearAll = () => {
    setRawCandidates([]);
    setSelectedCandidateId(null);
    setCompareIds([]);
    setDecisionsByRole({});
    showToast('Cleared candidate workspace');
  };

  const handleSetDecision = (candidateId, status) => {
    setDecisionsByRole((prev) => {
      const current = { ...(prev[rubric.id] || {}) };
      if (!status) delete current[candidateId];
      else current[candidateId] = status;
      return {
        ...prev,
        [rubric.id]: current,
      };
    });
  };

  const handleToggleCompare = (candidateId) => {
    setCompareIds((prev) => {
      if (prev.includes(candidateId)) {
        return prev.filter((id) => id !== candidateId);
      }
      if (prev.length >= 3) {
        showToast('Comparison holds up to 3 candidates — replaced oldest slot');
        return [...prev.slice(1), candidateId];
      }
      return [...prev, candidateId];
    });
  };

  // Single candidate Live LLM evaluation
  const handleEvaluateSingleLLM = async (candidate) => {
    if (!llmReady) {
      setSettingsOpen(true);
      return;
    }
    setLlmEvaluatingId(candidate.id);
    setLlmError('');
    try {
      const result = await evaluateCandidateWithLLM(candidate, rubric, llmConfig);
      setLlmOverridesByRole((prev) => ({
        ...prev,
        [rubric.id]: {
          ...(prev[rubric.id] || {}),
          [candidate.id]: result,
        },
      }));
      showToast(`LLM evaluation updated for ${candidate.profile.name}`);
    } catch (err) {
      setLlmError(err instanceof Error ? err.message : 'LLM request failed — Local Engine score preserved.');
    } finally {
      setLlmEvaluatingId(null);
    }
  };

  // Batch Live LLM evaluation across visible candidates
  const handleRunLLMBatch = async () => {
    if (!llmReady || llmBatchRunning || filteredCandidates.length === 0) return;
    setLlmBatchRunning(true);
    setLlmError('');
    const queue = filteredCandidates.slice(0, 12);
    let completed = 0;
    let failed = 0;
    setLlmBatchProgress({ completed: 0, total: queue.length });

    for (const cand of queue) {
      try {
        const result = await evaluateCandidateWithLLM(cand, rubric, llmConfig);
        setLlmOverridesByRole((prev) => ({
          ...prev,
          [rubric.id]: {
            ...(prev[rubric.id] || {}),
            [cand.id]: result,
          },
        }));
      } catch (err) {
        failed += 1;
        setLlmError(err instanceof Error ? err.message : 'Some LLM evaluations fell back to Local Engine.');
      }
      completed += 1;
      setLlmBatchProgress({ completed, total: queue.length });
    }

    setLlmBatchRunning(false);
    setLlmBatchProgress(null);
    showToast(
      failed === 0
        ? `LLM batch complete (${completed} candidates evaluated)`
        : `LLM batch finished: ${completed - failed} upgraded, ${failed} kept local score`
    );
  };

  // One-Click CSV Export (exports shortlisted when available, else all ranked candidates)
  const handleExportCsv = () => {
    const shortlisted = rankedCandidates.filter((c) => decisions[c.id] === 'shortlisted');
    const targetList = shortlisted.length > 0 ? shortlisted : rankedCandidates;
    if (targetList.length === 0) {
      showToast('No candidates available to export');
      return;
    }
    const csv = buildShortlistCsv(targetList, decisions, rubric);
    const slug = rubric.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const suffix = shortlisted.length > 0 ? 'shortlist' : 'ranked-pool';
    downloadCsvFile(csv, `hirelens-${slug}-${suffix}.csv`);
    showToast(`Exported ${targetList.length} candidate(s) to CSV`);
  };

  // Keyboard shortcuts for fast enterprise triage (J/K, S, R, C, /)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (settingsOpen || reportOpen) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }

      if (e.key === '/' && activeTab === 'leaderboard') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (activeTab !== 'leaderboard' || filteredCandidates.length === 0) return;
      const currentIdx = filteredCandidates.findIndex((c) => c.id === selectedCandidate?.id);

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = currentIdx < filteredCandidates.length - 1 ? currentIdx + 1 : 0;
        setSelectedCandidateId(filteredCandidates[nextIdx].id);
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = currentIdx > 0 ? currentIdx - 1 : filteredCandidates.length - 1;
        setSelectedCandidateId(filteredCandidates[prevIdx].id);
      } else if (selectedCandidate && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSetDecision(
          selectedCandidate.id,
          decisions[selectedCandidate.id] === 'shortlisted' ? null : 'shortlisted'
        );
      } else if (selectedCandidate && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleSetDecision(
          selectedCandidate.id,
          decisions[selectedCandidate.id] === 'rejected' ? null : 'rejected'
        );
      } else if (selectedCandidate && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleToggleCompare(selectedCandidate.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, filteredCandidates, selectedCandidate, decisions, settingsOpen, reportOpen]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0F1115] text-[#E6E8EC]">
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        rubricTitle={rubric.title}
        totalCandidates={rankedCandidates.length}
        compareCount={compareIds.length}
        shortlistedCount={shortlistedCount}
        llmConfig={llmConfig}
        onOpenSettings={() => setSettingsOpen(true)}
        onExportCsv={handleExportCsv}
        onOpenReport={() => setReportOpen(true)}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      {/* Main Workspace Area */}
      <main className="no-print relative flex min-h-0 flex-1 overflow-hidden">
        {activeTab === 'leaderboard' && (
          <>
            {sidebarOpen && (
              <RubricSidebar
                presets={SAMPLE_JOB_DESCRIPTIONS}
                activePresetId={activePresetId}
                onSelectPreset={handleSelectPreset}
                rubric={rubric}
                onChangeRubric={setRubric}
                onResetWeights={handleResetWeights}
              />
            )}

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <BulkUploadZone
                onCandidatesAdded={handleCandidatesAdded}
                onResetSamples={handleResetSamples}
                onClearAll={handleClearAll}
                candidateCount={rawCandidates.length}
              />

              <CandidateLeaderboard
                candidates={filteredCandidates}
                allCandidatesCount={rankedCandidates.length}
                selectedId={selectedCandidate?.id || null}
                onSelectCandidate={(id) => {
                  setSelectedCandidateId(id);
                  setMobileInspectorOpen(true);
                }}
                decisions={decisions}
                onSetDecision={handleSetDecision}
                compareIds={compareIds}
                onToggleCompare={handleToggleCompare}
                filters={filters}
                onChangeFilters={setFilters}
                minYearsRequired={rubric.minYears}
                searchInputRef={searchInputRef}
                llmReady={llmReady}
                llmBatchRunning={llmBatchRunning}
                llmBatchProgress={llmBatchProgress}
                onRunLlmBatch={handleRunLLMBatch}
              />
            </div>

            {/* Desktop Persistent Right Inspector */}
            <div className="hidden lg:flex">
              <CandidateInspector
                candidate={selectedCandidate}
                rubric={rubric}
                decision={selectedCandidate ? decisions[selectedCandidate.id] || null : null}
                inCompare={selectedCandidate ? compareIds.includes(selectedCandidate.id) : false}
                onSetDecision={handleSetDecision}
                onToggleCompare={handleToggleCompare}
                llmReady={llmReady}
                llmEvaluatingId={llmEvaluatingId}
                llmError={llmError}
                onEvaluateWithLLM={handleEvaluateSingleLLM}
              />
            </div>

            {/* Compact Viewport Inspector Drawer Overlay */}
            {mobileInspectorOpen && selectedCandidate && (
              <div className="fixed inset-0 z-40 flex justify-end bg-black/60 lg:hidden">
                <div className="h-full w-full max-w-[460px]">
                  <CandidateInspector
                    candidate={selectedCandidate}
                    rubric={rubric}
                    decision={decisions[selectedCandidate.id] || null}
                    inCompare={compareIds.includes(selectedCandidate.id)}
                    onSetDecision={handleSetDecision}
                    onToggleCompare={handleToggleCompare}
                    onCloseMobile={() => setMobileInspectorOpen(false)}
                    llmReady={llmReady}
                    llmEvaluatingId={llmEvaluatingId}
                    llmError={llmError}
                    onEvaluateWithLLM={handleEvaluateSingleLLM}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'compare' && (
          <CompareView
            allRanked={rankedCandidates}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onSetCompareIds={setCompareIds}
            decisions={decisions}
            onSetDecision={handleSetDecision}
            rubric={rubric}
            onInspectCandidate={(id) => {
              setSelectedCandidateId(id);
              setActiveTab('leaderboard');
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            allRanked={rankedCandidates}
            decisions={decisions}
            rubric={rubric}
            onExportCsv={handleExportCsv}
            onOpenReport={() => setReportOpen(true)}
          />
        )}
      </main>

      {/* Modals */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        llmConfig={llmConfig}
        onSaveConfig={handleSaveLLMConfig}
      />

      <HiringManagerReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        allRanked={rankedCandidates}
        decisions={decisions}
        rubric={rubric}
      />

      {/* Quiet Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md border border-[#343B4A] bg-[#161920] px-3.5 py-2 text-xs text-[#E6E8EC] shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
