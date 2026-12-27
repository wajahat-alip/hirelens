import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Trash2,
  X,
  AlertTriangle,
} from 'lucide-react';
import { LLM_PROVIDERS, testLLMConnection } from '../engine/screeningEngine.js';

export default function SettingsModal({ open, onClose, llmConfig, onSaveConfig }) {
  const dialogRef = useRef(null);
  const [draft, setDraft] = useState(llmConfig);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    setDraft(llmConfig);
    setTestResult(null);
  }, [llmConfig, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native dialog closedby="any"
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

  const handleProviderChange = (providerId) => {
    const nextMeta = LLM_PROVIDERS[providerId];
    setDraft((prev) => ({
      ...prev,
      provider: providerId,
      model: nextMeta?.defaultModel || prev.model,
    }));
    setTestResult(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await testLLMConnection(draft);
      setTestResult({ ok: true, message: `Connected to ${LLM_PROVIDERS[res.provider]?.label} (${res.model}).` });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Connection failed.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSaveConfig(draft);
    onClose();
  };

  const providerMeta = LLM_PROVIDERS[draft.provider] || LLM_PROVIDERS.openai;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="settings-dialog-title"
      onClose={onClose}
      className="hl-dialog w-full max-w-[540px]"
    >
      <form onSubmit={handleSave} className="flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#262B36] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-4 w-4 text-[#9AA3B2]" strokeWidth={1.5} />
            <h1 id="settings-dialog-title" className="text-sm font-semibold text-[#E6E8EC]">
              Screening engine settings
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-md p-1 text-[#9AA3B2] hover:bg-[#1E222B] hover:text-[#E6E8EC]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5">
          {/* Execution Mode Selector */}
          <div>
            <span className="mb-2 block text-xs font-medium text-[#E6E8EC]">Execution engine</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, mode: 'local' }))}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  draft.mode === 'local'
                    ? 'border-[#E6E8EC] bg-[#1E222B]'
                    : 'border-[#262B36] bg-[#0F1115] hover:bg-[#1E222B]/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#E6E8EC]">Smart Local Engine</span>
                  <span className="font-mono text-[10px] text-[#2E9E6B]">Default</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#9AA3B2]">
                  Zero API keys. Instant deterministic rubric scoring, synonym matching, and evidence quotes.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, mode: 'llm' }))}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  draft.mode === 'llm'
                    ? 'border-[#E6E8EC] bg-[#1E222B]'
                    : 'border-[#262B36] bg-[#0F1115] hover:bg-[#1E222B]/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#E6E8EC]">Live LLM Mode</span>
                  <span className="font-mono text-[10px] text-[#9AA3B2]">BYOK</span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#9AA3B2]">
                  Deep semantic resume grading and custom LLM interview kits via your own API key.
                </p>
              </button>
            </div>
          </div>

          {/* Provider Selection */}
          <div>
            <span className="mb-2 block text-xs font-medium text-[#E6E8EC]">LLM provider</span>
            <div className="grid grid-cols-3 gap-2">
              {Object.values(LLM_PROVIDERS).map((p) => {
                const active = draft.provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleProviderChange(p.id)}
                    className={`h-9 rounded-md border text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#495266] bg-[#1E222B] text-[#E6E8EC]'
                        : 'border-[#262B36] bg-[#0F1115] text-[#9AA3B2] hover:text-[#E6E8EC]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model ID */}
          <div>
            <label htmlFor="llm-model-input" className="mb-1.5 block text-xs font-medium text-[#E6E8EC]">
              Model identifier
            </label>
            <input
              id="llm-model-input"
              type="text"
              value={draft.model}
              onChange={(e) => setDraft((prev) => ({ ...prev, model: e.target.value }))}
              placeholder={providerMeta.defaultModel}
              className="h-9 w-full rounded-md border border-[#262B36] bg-[#0F1115] px-3 font-mono text-xs text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
            />
          </div>

          {/* API Key Input */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="llm-key-input" className="text-xs font-medium text-[#E6E8EC]">
                {providerMeta.label} API key
              </label>
              {draft.apiKey && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, apiKey: '' }))}
                  className="inline-flex items-center gap-1 text-[11px] text-[#9AA3B2] hover:text-[#D14D56]"
                >
                  <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                  <span>Clear key</span>
                </button>
              )}
            </div>
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <input
                  id="llm-key-input"
                  type={showKey ? 'text' : 'password'}
                  value={draft.apiKey}
                  onChange={(e) => setDraft((prev) => ({ ...prev, apiKey: e.target.value }))}
                  placeholder={providerMeta.placeholderKey}
                  autoComplete="off"
                  className="h-9 w-full rounded-md border border-[#262B36] bg-[#0F1115] pl-3 pr-9 font-mono text-xs text-[#E6E8EC] placeholder:text-[#6C7585] focus:border-[#495266] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#9AA3B2] hover:text-[#E6E8EC]"
                >
                  {showKey ? (
                    <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                </button>
              </div>
              <button
                type="button"
                disabled={testing || !draft.apiKey.trim()}
                onClick={handleTest}
                className="inline-flex h-9 shrink-0 items-center rounded-md border border-[#262B36] bg-[#1E222B] px-3 text-xs font-medium text-[#E6E8EC] transition-colors hover:bg-[#262B36] disabled:opacity-40"
              >
                {testing ? 'Testing...' : 'Test key'}
              </button>
            </div>
          </div>

          {/* Connection test feedback */}
          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${
                testResult.ok
                  ? 'border-[#2E9E6B]/35 bg-[#2E9E6B]/10 text-[#E6E8EC]'
                  : 'border-[#D14D56]/35 bg-[#D14D56]/10 text-[#E6E8EC]'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E9E6B]" strokeWidth={1.5} />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D14D56]" strokeWidth={1.5} />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          {/* Security Notice */}
          <div className="flex items-start gap-2.5 rounded-lg border border-[#262B36] bg-[#0F1115] p-3 text-[11px] leading-relaxed text-[#9AA3B2]">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9AA3B2]" strokeWidth={1.5} />
            <span>
              Your API key is stored exclusively in browser <code className="text-[#E6E8EC]">localStorage</code> and sent directly from your browser to the chosen provider only when you run Live LLM evaluations.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#262B36] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 items-center rounded-md border border-[#262B36] bg-[#0F1115] px-3 text-xs font-medium text-[#9AA3B2] transition-colors hover:text-[#E6E8EC]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-8 items-center rounded-md bg-[#E6E8EC] px-3.5 text-xs font-medium text-[#0F1115] transition-colors hover:bg-[#D5D9E0]"
          >
            Save engine settings
          </button>
        </div>
      </form>
    </dialog>
  );
}
