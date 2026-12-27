import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { parseResumeBatch } from '../engine/pdfParser.js';
import { extractCandidateProfile } from '../engine/screeningEngine.js';

export default function BulkUploadZone({
  onCandidatesAdded,
  onResetSamples,
  onClearAll,
  candidateCount,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(null);
  const [lastBatchReport, setLastBatchReport] = useState(null);

  const processFiles = async (fileList) => {
    if (!fileList || fileList.length === 0 || processing) return;
    setProcessing(true);
    setLastBatchReport(null);

    const { successes, errors } = await parseResumeBatch(fileList, (prog) => {
      setProgress(prog);
    });

    const enrichedReceipts = successes.map((item) => {
      const profile = extractCandidateProfile(item.rawText, item.fileName);
      return {
        fileName: item.fileName,
        charCount: item.charCount,
        name: profile.name,
        email: profile.email,
      };
    });

    if (successes.length > 0) {
      onCandidatesAdded(successes);
    }

    setLastBatchReport({
      succeeded: enrichedReceipts,
      failed: errors,
    });
    setProcessing(false);
    setProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  return (
    <section aria-label="Bulk resume upload" className="border-b border-[#262B36] bg-[#161920]/70 px-4 py-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragging) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col gap-3 rounded-lg border border-dashed px-4 py-3 transition-colors sm:flex-row sm:items-center sm:justify-between ${
          isDragging
            ? 'border-[#2E9E6B] bg-[#2E9E6B]/10'
            : 'border-[#2E3442] bg-[#0F1115]/70 hover:border-[#3D4557]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#262B36] bg-[#161920] text-[#9AA3B2]">
            <FileUp className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-[13px] font-medium text-[#E6E8EC]">Bulk resume intake</span>
              <span className="whitespace-nowrap font-mono text-[11px] text-[#6C7585]">
                .pdf · .txt · .md
              </span>
            </div>
            <p className="truncate text-xs text-[#9AA3B2]">
              Drop multiple resumes to parse client-side with pdf.js and score live
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md"
            onChange={(e) => processFiles(e.target.files)}
            className="hidden"
            aria-label="Select resume files to upload"
          />
          <button
            type="button"
            disabled={processing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#E6E8EC] px-3 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#D5D9E0] disabled:opacity-50"
          >
            <FileUp className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{processing ? 'Parsing batch...' : 'Upload resumes'}</span>
          </button>

          <button
            type="button"
            onClick={onResetSamples}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#262B36] bg-[#161920] px-2.5 text-xs text-[#9AA3B2] transition-colors hover:bg-[#1E222B] hover:text-[#E6E8EC]"
            title="Restore the 6 preloaded sample resumes"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Load 6 samples</span>
          </button>

          {candidateCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-[#262B36] bg-[#161920] px-2 text-xs text-[#9AA3B2] transition-colors hover:border-[#D14D56]/40 hover:text-[#D14D56]"
              title="Clear all candidates from workspace"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      {/* Live Batch Processing Progress Bar */}
      {processing && progress && (
        <div className="mt-2.5 rounded-md border border-[#262B36] bg-[#0F1115] px-3 py-2">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="truncate text-[#E6E8EC]">
              Parsing <span className="font-mono text-[#9AA3B2]">{progress.currentFileName}</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#9AA3B2]">
              {progress.completed}/{progress.total} ({progress.percent}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1E222B]">
            <div
              className="h-full bg-[#2E9E6B] transition-[width] duration-150"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Per-File Batch Receipt & Graceful Error Summary */}
      {lastBatchReport && !processing && (
        <div className="mt-2.5 rounded-md border border-[#262B36] bg-[#0F1115] p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#E6E8EC]">
              <span>Batch intake complete</span>
              <span className="font-mono text-[11px] tabular-nums text-[#2E9E6B]">
                {lastBatchReport.succeeded.length} parsed
              </span>
              {lastBatchReport.failed.length > 0 && (
                <span className="font-mono text-[11px] tabular-nums text-[#D14D56]">
                  {lastBatchReport.failed.length} failed
                </span>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss batch receipt"
              onClick={() => setLastBatchReport(null)}
              className="rounded p-0.5 text-[#9AA3B2] hover:text-[#E6E8EC]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="space-y-1.5">
            {lastBatchReport.succeeded.map((item, idx) => (
              <div
                key={`${item.fileName}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#262B36] bg-[#161920] px-2.5 py-1.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#2E9E6B]" strokeWidth={1.5} />
                  <span className="truncate font-medium text-[#E6E8EC]">{item.name}</span>
                  {item.email && (
                    <span className="truncate font-mono text-[11px] text-[#9AA3B2]">
                      {item.email}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[#6C7585]">
                  {item.fileName} · {item.charCount.toLocaleString()} chars
                </span>
              </div>
            ))}

            {lastBatchReport.failed.map((err, idx) => (
              <div
                key={`${err.fileName}-${idx}`}
                className="flex items-start gap-2 rounded border border-[#D14D56]/30 bg-[#D14D56]/10 px-2.5 py-1.5 text-xs text-[#E6E8EC]"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D14D56]" strokeWidth={1.5} />
                <div>
                  <span className="font-mono text-[11px] font-medium">{err.fileName}: </span>
                  <span className="text-[#9AA3B2]">{err.reason}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
