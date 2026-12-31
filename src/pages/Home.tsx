import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, History, KeyRound, Loader2, Settings, Sparkles } from 'lucide-react';
import SettingsPanel from '@/components/SettingsPanel';
import HistoryItem from '@/components/HistoryItem';
import { generateReview, AiError } from '@/ai';
import { defaultConfig, loadConfig, loadHistory, saveConfig, saveHistory } from '@/storage';
import type { AiConfig, ReviewEntry, ReviewResult } from '@/types';

function todayLabel() {
  const d = new Date();
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 周${week}`;
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Home() {
  const [config, setConfig] = useState<AiConfig>(defaultConfig);
  const [history, setHistory] = useState<ReviewEntry[]>([]);
  const [learned, setLearned] = useState('');
  const [difficulties, setDifficulties] = useState('');
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hasKey, setHasKey] = useState(true);

  useEffect(() => {
    setConfig(loadConfig());
    setHistory(loadHistory());
  }, []);

  const sortedHistory = useMemo(
    () => [...history].sort((a, b) => b.createdAt - a.createdAt),
    [history],
  );

  const handleSaveConfig = (next: AiConfig) => {
    setConfig(next);
    saveConfig(next);
    setHasKey(next.apiKey.trim().length > 0);
  };

  const handleGenerate = async () => {
    if (!learned.trim() && !difficulties.trim() && !plan.trim()) {
      setError('请至少填写一项内容，再生成复盘。');
      return;
    }
    if (!config.apiKey.trim()) {
      setHasKey(false);
      setError('还没有配置 API Key。请点击右上角设置，填入你的 API Key 后再生成复盘。');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);
    try {
      const review = await generateReview(config, {
        learned: learned.trim(),
        difficulties: difficulties.trim(),
        plan: plan.trim(),
      });
      setResult(review);

      const entry: ReviewEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
        learned: learned.trim(),
        difficulties: difficulties.trim(),
        plan: plan.trim(),
        result: review,
      };
      const next = [entry, ...history];
      setHistory(next);
      saveHistory(next);
    } catch (e) {
      const msg = e instanceof AiError ? e.message : '生成复盘失败，请稍后重试。';
      setError(msg);

      const entry: ReviewEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: Date.now(),
        learned: learned.trim(),
        difficulties: difficulties.trim(),
        plan: plan.trim(),
        result: null,
        error: msg,
      };
      const next = [entry, ...history];
      setHistory(next);
      saveHistory(next);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    saveHistory(next);
    if (expandedId === id) setExpandedId(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-2xl px-4 pb-16 sm:px-6">
        <header className="flex items-start justify-between gap-4 pt-10 pb-8 sm:pt-14">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">每日学习复盘助手</h1>
            <p className="mt-1.5 text-sm text-zinc-500">{todayLabel()}</p>
          </div>
          <button
            onClick={() => setSettingsOpen(true)}
            className={`shrink-0 rounded-full p-2.5 transition-colors ${
              hasKey
                ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                : 'text-amber-400 bg-amber-400/10 hover:bg-amber-400/20'
            }`}
            aria-label="AI 配置"
          >
            {hasKey ? <Settings size={20} /> : <KeyRound size={20} />}
          </button>
        </header>

        <section className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">今天学了什么</label>
            <textarea
              value={learned}
              onChange={(e) => setLearned(e.target.value)}
              rows={3}
              placeholder="记录今天学到的知识点、完成的任务…"
              className="w-full resize-y rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">遇到什么困难 / 卡点</label>
            <textarea
              value={difficulties}
              onChange={(e) => setDifficulties(e.target.value)}
              rows={3}
              placeholder="哪里卡住了？哪里没看懂？"
              className="w-full resize-y rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">明天计划</label>
            <textarea
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              rows={3}
              placeholder="明天想完成什么？"
              className="w-full resize-y rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm leading-relaxed text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 text-sm font-semibold text-zinc-950 transition-all hover:bg-emerald-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                正在生成复盘…
              </>
            ) : (
              <>
                <Sparkles size={17} />
                生成复盘
              </>
            )}
          </button>
        </section>

        {result && (
          <section className="mt-8 space-y-4 rounded-2xl border border-emerald-500/20 bg-zinc-900/80 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Sparkles size={17} className="text-emerald-400" />
              <h2 className="text-sm font-semibold text-emerald-400">AI 复盘</h2>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1">今日收获</p>
              <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">{result.gains}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1">问题诊断</p>
              <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">{result.diagnosis}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1">改进建议</p>
              <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-wrap">{result.suggestions}</p>
            </div>
            {result.todos.length > 0 && (
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-1.5">明天可执行清单</p>
                <ul className="space-y-2">
                  {result.todos.map((todo, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-zinc-300">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-semibold text-emerald-400">
                        {i + 1}
                      </span>
                      <span>{todo}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        <section className="mt-12">
          <div className="mb-3 flex items-center gap-2">
            <History size={16} className="text-zinc-500" />
            <h2 className="text-sm font-semibold text-zinc-400">历史记录</h2>
            <span className="text-xs text-zinc-600">（{sortedHistory.length}）</span>
          </div>

          {sortedHistory.length === 0 ? (
            <p className="rounded-xl border border-dashed border-zinc-800 px-4 py-8 text-center text-sm text-zinc-600">
              还没有记录，填写上面的内容并生成你的第一份复盘吧。
            </p>
          ) : (
            <div className="space-y-2.5">
              {sortedHistory.map((entry) => (
                <HistoryItem
                  key={entry.id}
                  entry={entry}
                  expanded={expandedId === entry.id}
                  onToggle={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                  onDelete={() => handleDelete(entry.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <SettingsPanel
        open={settingsOpen}
        config={config}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveConfig}
      />
    </div>
  );
}
