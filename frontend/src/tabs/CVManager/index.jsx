import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../store';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const JD_MAX_CHARS = 3000;

function computeLineDiff(original, tailored) {
  const origLines = original.split('\n');
  const tailLines = tailored.split('\n');
  const maxLen = Math.max(origLines.length, tailLines.length);
  const result = [];
  for (let i = 0; i < maxLen; i++) {
    const o = origLines[i] ?? null;
    const t = tailLines[i] ?? null;
    if (o === t) {
      result.push({ type: 'same', text: t ?? '' });
    } else {
      if (o !== null) result.push({ type: 'removed', text: o });
      if (t !== null) result.push({ type: 'added', text: t });
    }
  }
  return result;
}

function DiffView({ original, tailored }) {
  const lines = computeLineDiff(original, tailored);
  return (
    <div className="rounded border border-slate-200 bg-white p-3 font-mono text-sm leading-relaxed overflow-auto max-h-[500px]">
      {lines.map((line, i) => (
        <div
          key={i}
          className={
            line.type === 'removed'
              ? 'bg-red-50 text-red-700 line-through'
              : line.type === 'added'
              ? 'bg-green-50 text-green-800'
              : 'text-slate-700'
          }
        >
          {line.text || ' '}
        </div>
      ))}
    </div>
  );
}

export default function CVManager() {
  const rawCv = useStore((s) => s.cv.rawCv);
  const tailoredCv = useStore((s) => s.cv.tailoredCv);
  const jdText = useStore((s) => s.cv.jdText);
  const isStreaming = useStore((s) => s.cv.isStreaming);
  const setRawCv = useStore((s) => s.setRawCv);
  const setTailoredCv = useStore((s) => s.setTailoredCv);
  const setJdText = useStore((s) => s.setJdText);
  const setIsStreaming = useStore((s) => s.setIsStreaming);

  const [outputTab, setOutputTab] = useState('raw');
  const [copyLabel, setCopyLabel] = useState('Copy');
  const isMountedRef = useRef(true);
  const readerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (readerRef.current) {
        readerRef.current.cancel().catch(() => {});
        readerRef.current = null;
      }
    };
  }, []);

  const handleTailor = async () => {
    if (!rawCv.trim() || !jdText.trim() || isStreaming) return;
    if (readerRef.current) {
      readerRef.current.cancel().catch(() => {});
      readerRef.current = null;
    }
    setTailoredCv('');
    setIsStreaming(true);
    setOutputTab('raw');

    try {
      const res = await fetch(`${API_BASE}/api/cv/tailor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw_cv: rawCv, jd_snippet: jdText }),
      });

      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(error || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split('\n\n');
        buffer = parts.pop();

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith('data: ')) continue;
          const payload = line.slice('data: '.length);
          if (payload === '[DONE]') break;
          if (payload === '[ERROR]') throw new Error('Streaming error from server');
          const token = payload.replace(/\\n/g, '\n');
          if (isMountedRef.current) {
            setTailoredCv((prev) => prev + token);
          }
        }
      }
    } catch (err) {
      if (isMountedRef.current) {
        setTailoredCv(`[Error: ${err.message}]`);
      }
    } finally {
      readerRef.current = null;
      if (isMountedRef.current) {
        setIsStreaming(false);
      }
    }
  };

  const handleCopy = async () => {
    if (!tailoredCv || isStreaming) return;
    await navigator.clipboard.writeText(tailoredCv);
    setCopyLabel('Copied!');
    setTimeout(() => setCopyLabel('Copy'), 2000);
  };

  const handleDownload = () => {
    if (!tailoredCv || isStreaming) return;
    const blob = new Blob([tailoredCv], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tailored-cv.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const canTailor = rawCv.trim().length > 0 && jdText.trim().length > 0 && !isStreaming;
  const hasOutput = tailoredCv.length > 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6">
      <h2 className="text-2xl font-semibold">CV Manager</h2>
      <p className="mt-1 text-sm text-slate-500">
        Paste your CV and job description, then let Claude tailor it in real time.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Your CV
          </label>
          <textarea
            className="h-64 w-full rounded border border-slate-200 bg-white p-3 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-slate-400"
            placeholder="Paste your CV here…"
            value={rawCv}
            onChange={(e) => setRawCv(e.target.value)}
            disabled={isStreaming}
          />
        </div>
        <div>
          <label className="mb-1 flex items-center justify-between text-sm font-medium text-slate-700">
            <span>Job Description</span>
            <span
              className={`text-xs ${
                jdText.length > JD_MAX_CHARS * 0.9 ? 'text-amber-600' : 'text-slate-400'
              }`}
            >
              {jdText.length}/{JD_MAX_CHARS}
            </span>
          </label>
          <textarea
            className="h-64 w-full rounded border border-slate-200 bg-white p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-slate-400"
            placeholder="Paste the job description here… (capped at 3,000 chars)"
            value={jdText}
            onChange={(e) => setJdText(e.target.value.slice(0, JD_MAX_CHARS))}
            disabled={isStreaming}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={handleTailor}
          disabled={!canTailor}
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isStreaming ? 'Tailoring…' : 'Tailor CV with Claude'}
        </button>
        {isStreaming && (
          <span className="text-xs text-slate-400">
            Streaming — this takes ~15–30 seconds
          </span>
        )}
      </div>

      {hasOutput && (
        <div className="mt-8">
          <div className="flex items-center justify-between border-b border-slate-200">
            <div className="flex gap-2">
              {['raw', 'diff'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  disabled={tab === 'diff' && isStreaming}
                  onClick={() => setOutputTab(tab)}
                  className={[
                    'px-3 py-2 text-sm transition-colors capitalize',
                    outputTab === tab
                      ? 'border-b-2 border-slate-900 font-bold text-slate-900'
                      : 'text-slate-500 hover:text-slate-800',
                    tab === 'diff' && isStreaming ? 'opacity-40 cursor-not-allowed' : '',
                  ].join(' ')}
                >
                  {tab === 'diff' ? 'Diff View' : 'Raw Output'}
                </button>
              ))}
            </div>
            <div className="flex gap-2 pb-1">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!hasOutput || isStreaming}
                className="rounded border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                {copyLabel}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!hasOutput || isStreaming}
                className="rounded border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                Download .txt
              </button>
            </div>
          </div>

          <div className="mt-4">
            {outputTab === 'raw' ? (
              <pre className="max-h-[500px] overflow-auto rounded border border-slate-200 bg-white p-4 font-mono text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                {tailoredCv}
                {isStreaming && (
                  <span className="ml-0.5 inline-block h-4 w-2 animate-pulse bg-blue-500 align-text-bottom" />
                )}
              </pre>
            ) : (
              <DiffView original={rawCv} tailored={tailoredCv} />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
