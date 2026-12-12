import React, { useMemo, useState } from 'react';
import { Check, RefreshCw, Search, X, AlertCircle } from 'lucide-react';
import type { OpenRouterModel } from '../types';
import type { Dictionary } from '../i18n';

interface ModelPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  models: OpenRouterModel[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  t: Dictionary;
  isRtl: boolean;
}

type ModelFilter = 'all' | 'popular' | 'free';

function formatContext(len: number): string {
  if (len >= 1_000_000) return `${(len / 1_000_000).toFixed(1)}M`;
  if (len >= 1000) return `${Math.round(len / 1000)}K`;
  return `${len}`;
}

export const ModelPickerModal: React.FC<ModelPickerModalProps> = ({
  isOpen,
  onClose,
  models,
  loading,
  error,
  onRefresh,
  selectedModelId,
  onSelectModel,
  t,
  isRtl,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ModelFilter>('all');

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return models.filter((m) => {
      if (filter === 'popular' && !m.isPopular) return false;
      if (filter === 'free' && !m.isFree) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.provider.toLowerCase().includes(q)
      );
    });
  }, [models, search, filter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.modelsTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] flex flex-col rounded-xl overflow-hidden border border-[#223552] dark:border-[#343c4a] bg-[#eef1f6] dark:bg-[#171b23] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Classic iOS 6 Sheet Navbar */}
        <div className="ios6-navbar flex items-center justify-between gap-3 px-4 h-14 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="ios6-navbar-btn inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{t.refreshModels}</span>
          </button>

          <h2 className="text-base font-bold text-white truncate drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]">
            {t.modelsTitle}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="ios6-navbar-btn inline-flex items-center justify-center px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.done}
          </button>
        </div>

        {/* Search & Segmented Control */}
        <div className="p-3.5 space-y-2.5 bg-[#dce2ec] dark:bg-[#1c212b] border-b border-[#b8c1ce] dark:border-[#2a313e] shrink-0">
          <div className="relative flex items-center">
            <Search
              className={`w-4 h-4 text-slate-500 pointer-events-none absolute ${
                isRtl ? 'right-3' : 'left-3'
              }`}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchModels}
              className={`w-full h-11 rounded-lg bg-white dark:bg-[#12161d] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border border-[#a5b0c0] dark:border-[#2f3644] ios6-recessed-input focus:outline-none focus:ring-2 focus:ring-sky-500/50 ${
                isRtl ? 'pr-9 pl-9' : 'pl-9 pr-9'
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className={`absolute ${
                  isRtl ? 'left-2' : 'right-2'
                } w-7 h-7 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#c5cddb] dark:bg-[#12161d] border border-[#aeb7c6] dark:border-[#2a313e]">
            {(
              [
                { key: 'all', label: t.filterAll },
                { key: 'popular', label: t.filterPopular },
                { key: 'free', label: t.filterFree },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#2a3240] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Models List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#d4dbe6] dark:divide-[#252b36] bg-white dark:bg-[#151921]">
          {loading && models.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.loadingModels}
            </div>
          ) : error && models.length === 0 ? (
            <div className="p-8 text-center space-y-3">
              <AlertCircle className="w-7 h-7 text-rose-600 dark:text-rose-400 mx-auto" />
              <p className="text-sm text-slate-700 dark:text-slate-300">{error || t.modelsError}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="ios6-send-btn px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer"
              >
                {t.retry}
              </button>
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.noModelsMatch}
            </div>
          ) : (
            filteredModels.slice(0, 150).map((model) => {
              const isSelected = model.id === selectedModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => {
                    onSelectModel(model.id);
                    onClose();
                  }}
                  className={`w-full text-start px-4 py-3.5 min-h-[64px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-50 dark:bg-sky-950/40'
                      : 'hover:bg-slate-50 dark:hover:bg-[#1c222d]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {model.name}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono text-[11px] truncate max-w-[260px]" dir="ltr">
                        {model.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {t.contextLabel(formatContext(model.contextLength))}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-medium text-slate-700 dark:text-slate-300">
                        {model.isFree
                          ? t.freeLabel
                          : `$${model.promptPricePerMillion}/1M`}
                      </span>
                    </div>
                  </div>

                  {isSelected && (
                    <span className="w-7 h-7 rounded-full bg-[#2466cc] text-white flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
