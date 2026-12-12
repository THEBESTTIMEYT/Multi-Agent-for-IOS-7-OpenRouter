import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  RotateCcw,
  Send,
  Square,
  Trash2,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import type {
  AppSettings,
  Conversation,
  OpenRouterModel,
  ServerStatus,
} from '../types';
import type { Dictionary } from '../i18n';
import { MessageContent } from './MessageContent';

interface ChatStageProps {
  conversation: Conversation;
  models: OpenRouterModel[];
  serverStatus: ServerStatus | null;
  settings: AppSettings;
  isStreaming: boolean;
  onBackToChats: () => void;
  onOpenModelPicker: () => void;
  onOpenSettings: () => void;
  onSendMessage: (text: string) => void;
  onStopStreaming: () => void;
  onRegenerateLast: () => void;
  onClearMessages: () => void;
  t: Dictionary;
  isRtl: boolean;
}

export const ChatStage: React.FC<ChatStageProps> = ({
  conversation,
  models,
  serverStatus,
  settings,
  isStreaming,
  onBackToChats,
  onOpenModelPicker,
  onOpenSettings,
  onSendMessage,
  onStopStreaming,
  onRegenerateLast,
  onClearMessages,
  t,
  isRtl,
}) => {
  const [draft, setDraft] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeModelObj = models.find((m) => m.id === conversation.model);
  const activeModelDisplay = activeModelObj?.name || conversation.model;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.messages.length, isStreaming]);

  useEffect(() => {
    setConfirmClear(false);
  }, [conversation.id]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isStreaming) return;
    setDraft('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard fallback
    }
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <main className="flex-1 flex flex-col h-full min-w-0 ios6-linen">
      {/* Classic 3-Zone iOS 6 Top Navigation Bar */}
      <header className="ios6-navbar flex items-center justify-between gap-3 px-3 sm:px-5 h-14 shrink-0">
        {/* Zone 1: Mobile Back + Title */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToChats}
            className="md:hidden ios6-navbar-btn inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRtl ? (
              <ChevronRight className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronLeft className="w-4 h-4 shrink-0" />
            )}
            <span>{t.back}</span>
          </button>

          <h1 className="hidden md:block text-[15px] font-bold text-white truncate max-w-[200px] lg:max-w-[260px] drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]">
            {conversation.title || t.untitledChat}
          </h1>
        </div>

        {/* Zone 2: Center OpenRouter Model Selector Button */}
        <button
          type="button"
          onClick={onOpenModelPicker}
          className="ios6-navbar-btn inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] max-w-[220px] sm:max-w-[320px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          title={conversation.model}
        >
          <span className="truncate">{activeModelDisplay}</span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-90" />
        </button>

        {/* Zone 3: Clear Chat / Settings Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          {conversation.messages.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearMessages();
                    setConfirmClear(false);
                  }}
                  className="px-2.5 py-2 min-h-[40px] rounded-md bg-rose-600 hover:bg-rose-700 border border-rose-800 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.confirm}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="ios6-navbar-btn px-2.5 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="ios6-navbar-btn inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{t.clearChat}</span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.settings}
              className="ios6-navbar-btn inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.settings}</span>
            </button>
          )}
        </div>
      </header>

      {/* Server Configuration Alert (if OPENROUTER_API_KEY is missing on server) */}
      {serverStatus && !serverStatus.configured && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-300 dark:border-amber-800 px-4 py-3 text-amber-950 dark:text-amber-100 shrink-0">
          <div className="max-w-3xl mx-auto flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm space-y-0.5">
              <p className="font-semibold">{t.openRouterMissingTitle}</p>
              <p className="opacity-90 leading-relaxed">{t.openRouterMissingBody}</p>
            </div>
          </div>
        </div>
      )}

      {/* Scrollable Chat Viewport */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-5">
        {conversation.messages.length === 0 ? (
          <div className="max-w-2xl mx-auto py-6 sm:py-10 flex flex-col items-center text-center">
            <img
              src="/src/assets/images/app_icon_legacy_ios_1797044119365.jpg"
              alt="ChatGPT for Legacy iOS"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-[18px] shadow-lg border border-black/20 mb-5 object-cover"
            />
            <h2
              className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {t.welcomeTitle}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300 max-w-lg leading-relaxed">
              {t.welcomeSubtitle}
            </p>
            <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <span className="font-mono" dir="ltr">
                {conversation.model}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.openRouterReady}</span>
            </div>

            <div className="mt-7 w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
              {t.starterPrompts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSendMessage(item.prompt)}
                  className="p-4 rounded-xl bg-white/90 dark:bg-[#1d222c] hover:bg-white dark:hover:bg-[#242b37] border border-[#b8c2d0] dark:border-[#2d3544] shadow-xs text-start transition-colors cursor-pointer flex flex-col gap-1.5"
                >
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {item.prompt}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-4">
            {conversation.messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLastAssistant =
                !isUser && idx === conversation.messages.length - 1;
              const isBlueBubble = isUser && settings.bubbleTheme === 'blue';

              const bubbleClass = isUser
                ? isBlueBubble
                  ? 'ios6-bubble-user-blue text-white'
                  : 'ios6-bubble-user-green text-slate-950 dark:text-white'
                : msg.error
                ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100'
                : 'ios6-bubble-assistant text-slate-900 dark:text-slate-100';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-[18px] px-4 py-2.5 text-[15px] ${bubbleClass}`}
                  >
                    {msg.content === '' && isStreaming && isLastAssistant ? (
                      <div className="py-1 text-sm opacity-75">
                        {t.thinking}
                      </div>
                    ) : (
                      <MessageContent
                        content={msg.content}
                        isUser={isUser}
                        isBlueUserBubble={isBlueBubble}
                        copyLabel={t.copy}
                        copiedLabel={t.copied}
                      />
                    )}
                  </div>

                  {/* Clean unboxed metadata row */}
                  <div className="mt-1 px-1.5 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                    {!isUser && msg.model && (
                      <>
                        <span className="font-mono" dir="ltr">
                          {msg.model.split('/').pop() || msg.model}
                        </span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span className="tabular-nums">{formatTime(msg.createdAt)}</span>

                    {!isUser && msg.content && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedId === msg.id ? t.copied : t.copy}</span>
                        </button>
                      </>
                    )}

                    {isLastAssistant && !isStreaming && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={onRegenerateLast}
                          className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{t.regenerate}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>
        )}
      </div>

      {/* Classic iOS 6 Rubberized Bottom Composer Bar */}
      <form
        onSubmit={handleSubmit}
        className="ios6-composer-bar px-3 sm:px-5 py-2.5 shrink-0"
      >
        <div className="max-w-3xl mx-auto flex items-end gap-2.5">
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={t.messagePlaceholder}
            className="flex-1 min-h-[42px] max-h-[140px] resize-none rounded-[20px] px-4 py-2.5 text-[15px] leading-snug bg-white dark:bg-[#12161d] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-[#96a1b0] dark:border-[#2d3544] ios6-recessed-input focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={onStopStreaming}
              className="px-4 min-h-[42px] rounded-[20px] bg-rose-600 hover:bg-rose-700 border border-rose-800 text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{t.stop}</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              className="ios6-send-btn px-4 min-h-[42px] rounded-[20px] text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>{t.send}</span>
            </button>
          )}
        </div>
      </form>
    </main>
  );
};
