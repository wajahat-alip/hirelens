import React from 'react';
import {
  BarChart3,
  Columns3,
  Download,
  FileText,
  ListOrdered,
  SlidersHorizontal,
  Cpu,
  PanelLeft,
} from 'lucide-react';
import { LLM_PROVIDERS } from '../engine/screeningEngine.js';

export default function TopBar({
  activeTab,
  onTabChange,
  rubricTitle,
  totalCandidates,
  compareCount,
  shortlistedCount,
  llmConfig,
  onOpenSettings,
  onExportCsv,
  onOpenReport,
  sidebarOpen,
  onToggleSidebar,
}) {
  const isLiveLLM = llmConfig.mode === 'llm' && Boolean(llmConfig.apiKey?.trim());
  const providerLabel = LLM_PROVIDERS[llmConfig.provider]?.label || llmConfig.provider;

  const tabs = [
    { id: 'leaderboard', label: 'Leaderboard', icon: ListOrdered, count: totalCandidates },
    { id: 'compare', label: 'Compare', icon: Columns3, count: compareCount > 0 ? `${compareCount}/3` : '0' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, count: null },
  ];

  return (
    <header className="no-print sticky top-0 z-30 h-14 border-b border-[#262B36] bg-[#0F1115]/95 backdrop-blur-sm">
      <div className="flex h-full items-center justify-between gap-3 px-4">
        {/* Left: Brand + Sidebar toggle + Active Role */}
        <div className="flex min-w-0 items-center gap-3">
          {activeTab === 'leaderboard' && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={sidebarOpen ? 'Hide rubric sidebar' : 'Show rubric sidebar'}
              title={sidebarOpen ? 'Hide rubric sidebar' : 'Show rubric sidebar'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#262B36] bg-[#161920] text-[#9AA3B2] transition-colors hover:bg-[#1E222B] hover:text-[#E6E8EC]"
            >
              <PanelLeft className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}

          <div className="flex items-center gap-2.5">
            {/* Flat geometric HireLens mark */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" fill="#161920" stroke="#262B36" strokeWidth="1.5" />
              <path d="M7.5 8V16M16.5 8V16M7.5 12H16.5" stroke="#E6E8EC" strokeWidth="1.7" strokeLinecap="round" />
              <circle cx="12" cy="12" r="2" fill="#2E9E6B" />
            </svg>
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-[#E6E8EC]">HireLens</span>
              <span className="hidden text-xs text-[#6C7585] xl:inline">/</span>
              <span className="hidden max-w-[200px] truncate text-xs text-[#9AA3B2] xl:inline">
                {rubricTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Primary Navigation Tabs */}
        <nav aria-label="Workspace views" className="flex items-center gap-1 rounded-lg border border-[#262B36] bg-[#161920] p-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#1E222B] text-[#E6E8EC] shadow-[inset_0_0_0_1px_#262B36]'
                    : 'text-[#9AA3B2] hover:bg-[#1E222B]/60 hover:text-[#E6E8EC]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className="font-mono text-[11px] tabular-nums text-[#9AA3B2]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Engine Mode + Exports */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex h-8 items-center gap-2 rounded-md border border-[#262B36] bg-[#161920] px-2.5 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#1E222B]"
            title="Configure Screening Engine and Live LLM API key"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLiveLLM ? 'bg-[#2E9E6B]' : 'bg-[#9AA3B2]'
              }`}
            />
            <Cpu className="hidden h-3.5 w-3.5 text-[#9AA3B2] sm:inline" strokeWidth={1.5} />
            <span className="hidden md:inline">
              {isLiveLLM ? `Live LLM · ${providerLabel}` : 'Local Engine'}
            </span>
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#262B36] bg-[#161920] px-2.5 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#1E222B]"
            title={
              shortlistedCount > 0
                ? `Export ${shortlistedCount} shortlisted candidate(s) to CSV`
                : 'Export ranked candidates to CSV'
            }
          >
            <Download className="h-3.5 w-3.5 text-[#9AA3B2]" strokeWidth={1.5} />
            <span className="hidden sm:inline">
              {shortlistedCount > 0 ? `Export shortlist (${shortlistedCount})` : 'Export CSV'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E6E8EC] px-3 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#D5D9E0]"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Hiring report</span>
          </button>
        </div>
      </div>
    </header>
  );
}
