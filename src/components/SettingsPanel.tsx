import { useEffect, useState } from 'react';
import { X, Settings } from 'lucide-react';
import type { AiConfig } from '../types';

interface Props {
  open: boolean;
  config: AiConfig;
  onClose: () => void;
  onSave: (config: AiConfig) => void;
}

export default function SettingsPanel({ open, config, onClose, onSave }: Props) {
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [model, setModel] = useState(config.model);

  useEffect(() => {
    if (open) {
      setBaseUrl(config.baseUrl);
      setApiKey(config.apiKey);
      setModel(config.model);
    }
  }, [open, config]);

  if (!open) return null;

  const handleSave = () => {
    onSave({
      baseUrl: baseUrl.trim() || 'https://api.deepseek.com/v1',
      apiKey: apiKey.trim(),
      model: model.trim() || 'deepseek-chat',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-md bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <Settings size={18} className="text-emerald-400" />
            AI 配置
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-zinc-400">API Base URL</span>
            <input
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://api.deepseek.com/v1"
              className="mt-1.5 w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 transition-colors"
            />
            <span className="mt-1 block text-xs text-zinc-600">支持所有 OpenAI 兼容接口</span>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-zinc-400">API Key</span>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              autoComplete="off"
              className="mt-1.5 w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 transition-colors"
            />
            <span className="mt-1 block text-xs text-zinc-600">仅保存在本浏览器，不会上传</span>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-zinc-400">模型名称</span>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="deepseek-chat"
              className="mt-1.5 w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-emerald-500 transition-colors"
            />
          </label>
        </div>

        <button
          onClick={handleSave}
          className="mt-6 w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 active:scale-[0.98] transition-all"
        >
          保存
        </button>
      </div>
    </div>
  );
}
