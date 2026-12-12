import React, { useState } from 'react';
import { ExternalLink, Download, Trash2 } from 'lucide-react';
import type { AppSettings, BubbleTheme, LanguageCode } from '../types';
import type { Dictionary } from '../i18n';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportChats: () => void;
  onClearAllChats: () => void;
  t: Dictionary;
}

function Ios6Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      dir="ltr"
      className={`relative w-16 h-8 rounded-full border transition-colors shrink-0 cursor-pointer ${
        checked
          ? 'bg-gradient-to-b from-[#3d8ef7] to-[#236cd4] border-[#184f9e]'
          : 'bg-gradient-to-b from-[#d1d5db] to-[#e5e7eb] dark:from-[#2c3340] dark:to-[#1f242e] border-[#9ca3af] dark:border-[#3e4656]'
      }`}
    >
      <span
        className={`absolute inset-y-0 flex items-center text-[10px] font-bold tracking-wider uppercase select-none ${
          checked ? 'left-2.5 text-white' : 'right-2 text-slate-600 dark:text-slate-300'
        }`}
      >
        {checked ? 'ON' : 'OFF'}
      </span>
      <span
        className={`block w-7 h-7 rounded-full bg-gradient-to-b from-white to-[#e5e7eb] border border-black/20 shadow-sm transform transition-transform ${
          checked ? 'translate-x-[34px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onExportChats,
  onClearAllChats,
  t,
}) => {
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  if (!isOpen) return null;

  const applyPreset = (preset: 'default' | 'concise' | 'coder') => {
    if (preset === 'default') {
      onUpdateSettings({
        systemPrompt:
          settings.language === 'ar'
            ? 'أنت مساعد ذكي ودود ودقيق. أجب بوضوح واختصار مفيد.'
            : 'You are a helpful, accurate, and clear assistant.',
      });
    } else if (preset === 'concise') {
      onUpdateSettings({
        systemPrompt:
          settings.language === 'ar'
            ? 'أجب بإيجاز شديد ومباشر يناسب شاشات الهواتف الكلاسيكية دون حشو.'
            : 'Reply concisely and directly without filler, optimized for compact screens.',
      });
    } else {
      onUpdateSettings({
        systemPrompt:
          settings.language === 'ar'
            ? 'أنت مهندس برمجيات خبير. قدّم حلولاً برمجية نظيفة وآمنة مع أمثلة واضحة.'
            : 'You are a senior software engineer. Provide clean, well-structured code and clear technical explanations.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-xl overflow-hidden border border-[#223552] dark:border-[#343c4a] ios6-linen shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Classic iOS 6 Sheet Navbar */}
        <div className="ios6-navbar flex items-center justify-between px-4 h-14 shrink-0">
          <div className="w-14" />
          <h2 className="text-base font-bold text-white drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="ios6-navbar-btn px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.done}
          </button>
        </div>

        {/* Grouped UITableView Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-6">
          {/* Section 1: Appearance & Language */}
          <section className="space-y-2">
            <h3 className="px-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.sectionAppearance}
            </h3>
            <div className="rounded-xl overflow-hidden border border-[#bcc5d3] dark:border-[#2c3340] bg-white dark:bg-[#1b2029] divide-y divide-[#e2e7ef] dark:divide-[#282f3b] shadow-xs">
              <div className="flex items-center justify-between gap-4 px-4 py-3 min-h-[54px]">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.languageLabel}
                </span>
                <div className="inline-flex p-1 rounded-lg bg-[#e4e8ef] dark:bg-[#12161d] border border-[#c6ced9] dark:border-[#2c3340]">
                  {(['ar', 'en'] as LanguageCode[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onUpdateSettings({ language: lang })}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.language === lang
                          ? 'bg-white dark:bg-[#2a3240] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {lang === 'ar' ? 'العربية' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3 min-h-[54px]">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.darkModeLabel}
                </span>
                <Ios6Switch
                  checked={settings.darkMode}
                  onChange={(darkMode) => onUpdateSettings({ darkMode })}
                  label={t.darkModeLabel}
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3 min-h-[54px]">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.bubbleStyleLabel}
                </span>
                <div className="inline-flex p-1 rounded-lg bg-[#e4e8ef] dark:bg-[#12161d] border border-[#c6ced9] dark:border-[#2c3340]">
                  {(
                    [
                      { key: 'green', label: t.bubbleGreen },
                      { key: 'blue', label: t.bubbleBlue },
                    ] as Array<{ key: BubbleTheme; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onUpdateSettings({ bubbleTheme: opt.key })}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.bubbleTheme === opt.key
                          ? 'bg-white dark:bg-[#2a3240] text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: OpenRouter Parameters */}
          <section className="space-y-2">
            <h3 className="px-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.sectionOpenRouter}
            </h3>
            <div className="rounded-xl overflow-hidden border border-[#bcc5d3] dark:border-[#2c3340] bg-white dark:bg-[#1b2029] divide-y divide-[#e2e7ef] dark:divide-[#282f3b] shadow-xs">
              <div className="flex items-center justify-between gap-4 px-4 py-3 min-h-[54px]">
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {t.streamingLabel}
                </span>
                <Ios6Switch
                  checked={settings.streamResponses}
                  onChange={(streamResponses) => onUpdateSettings({ streamResponses })}
                  label={t.streamingLabel}
                />
              </div>

              <div className="px-4 py-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {t.temperatureLabel}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {settings.temperature.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.1}
                  value={settings.temperature}
                  onChange={(e) =>
                    onUpdateSettings({ temperature: parseFloat(e.target.value) })
                  }
                  className="w-full accent-[#236cd4] cursor-pointer"
                />
              </div>

              <div className="px-4 py-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {t.maxTokensLabel}
                  </span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {settings.maxTokens}
                  </span>
                </div>
                <input
                  type="range"
                  min={256}
                  max={8192}
                  step={256}
                  value={settings.maxTokens}
                  onChange={(e) =>
                    onUpdateSettings({ maxTokens: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-[#236cd4] cursor-pointer"
                />
              </div>

              <div className="px-4 py-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {t.systemPromptLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { key: 'default', label: t.presetDefault },
                        { key: 'concise', label: t.presetConcise },
                        { key: 'coder', label: t.presetCoder },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => applyPreset(p.key)}
                        className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-[#252c38] hover:bg-slate-200 dark:hover:bg-[#2e3645] text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={settings.systemPrompt}
                  onChange={(e) => onUpdateSettings({ systemPrompt: e.target.value })}
                  placeholder={t.systemPromptPlaceholder}
                  className="w-full rounded-lg p-2.5 text-sm bg-[#f7f9fc] dark:bg-[#12161d] text-slate-900 dark:text-slate-100 border border-[#c5cedb] dark:border-[#2c3340] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </div>
            </div>
          </section>

          {/* Section 3: Legacy Safari & Data */}
          <section className="space-y-2">
            <h3 className="px-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t.sectionData}
            </h3>
            <div className="rounded-xl overflow-hidden border border-[#bcc5d3] dark:border-[#2c3340] bg-white dark:bg-[#1b2029] divide-y divide-[#e2e7ef] dark:divide-[#282f3b] shadow-xs">
              <a
                href="/legacy"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] text-sm font-medium text-sky-700 dark:text-sky-400 hover:bg-slate-50 dark:hover:bg-[#222834] transition-colors"
              >
                <span>{t.openLegacySafari}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>

              <a
                href="/api/download-ios-project"
                download="ChatGPT-Legacy-iPad2-iOS9-OpenRouter-GitHub.zip"
                className="flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:bg-slate-50 dark:hover:bg-[#222834] transition-colors"
              >
                <span>{t.downloadIosProject}</span>
                <Download className="w-4 h-4 shrink-0" />
              </a>

              <button
                type="button"
                onClick={onExportChats}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#222834] transition-colors cursor-pointer"
              >
                <span>{t.exportJson}</span>
                <Download className="w-4 h-4 text-slate-500 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!confirmClearAll) {
                    setConfirmClearAll(true);
                    return;
                  }
                  onClearAllChats();
                  setConfirmClearAll(false);
                }}
                onBlur={() => setConfirmClearAll(false)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 min-h-[54px] text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              >
                <span>{confirmClearAll ? t.confirmClearAll : t.clearAllHistory}</span>
                <Trash2 className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
