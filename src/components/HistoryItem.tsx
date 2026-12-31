import { CheckCircle2, ChevronDown, Trash2 } from 'lucide-react';
import type { ReviewEntry } from '../types';

interface Props {
  entry: ReviewEntry;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
}

function formatDate(ts: number) {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function HistoryItem({ entry, expanded, onToggle, onDelete }: Props) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 overflow-hidden transition-colors hover:border-zinc-700">
      <button onClick={onToggle} className="w-full flex items-center gap-3 px-4 py-3 text-left">
        <ChevronDown
          size={16}
          className={`shrink-0 text-zinc-500 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-zinc-200 truncate">
            {entry.learned || '（未填写学习内容）'}
          </p>
          <p className="text-xs text-zinc-500 mt-0.5">{formatDate(entry.createdAt)}</p>
        </div>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              onDelete();
            }
          }}
          className="shrink-0 p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label="删除"
        >
          <Trash2 size={15} />
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1 space-y-4 border-t border-zinc-800/80">
          <div className="grid gap-3 pt-3 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1">今天学了什么</p>
              <p className="text-sm text-zinc-300 whitespace-pre-wrap">{entry.learned || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1">遇到什么困难/卡点</p>
              <p className="text-sm text-zinc-300 whitespace-pre-wrap">{entry.difficulties || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-500 mb-1">明天计划</p>
              <p className="text-sm text-zinc-300 whitespace-pre-wrap">{entry.plan || '—'}</p>
            </div>
          </div>

          {entry.result ? (
            <div className="space-y-3 rounded-lg bg-zinc-800/50 p-4">
              <div>
                <p className="text-xs font-semibold text-emerald-400 mb-1">今日收获</p>
                <p className="text-sm text-zinc-300 whitespace-pre-wrap">{entry.result.gains}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-400 mb-1">问题诊断</p>
                <p className="text-sm text-zinc-300 whitespace-pre-wrap">{entry.result.diagnosis}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-400 mb-1">改进建议</p>
                <p className="text-sm text-zinc-300 whitespace-pre-wrap">{entry.result.suggestions}</p>
              </div>
              {entry.result.todos.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-emerald-400 mb-1.5">明天可执行清单</p>
                  <ul className="space-y-1.5">
                    {entry.result.todos.map((todo, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                        <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-500/70" />
                        <span>{todo}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-lg bg-zinc-800/50 p-4 text-sm text-amber-400/90">
              {entry.error || '该记录没有生成复盘结果。'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
