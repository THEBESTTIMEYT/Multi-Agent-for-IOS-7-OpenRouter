import React, { useState } from 'react';
import {
  Plus,
  Search,
  Settings,
  Trash2,
  Download,
  ExternalLink,
  X,
  MessageSquare,
} from 'lucide-react';
import type { Conversation } from '../types';
import type { Dictionary } from '../i18n';

interface SidebarProps {
  conversations: Conversation[];
  activeId: string;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onOpenSettings: () => void;
  onExportChats: () => void;
  t: Dictionary;
  isRtl: boolean;
}

function formatRelativeTime(ts: number, isRtl: boolean): string {
  const date = new Date(ts);
  return date.toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onOpenSettings,
  onExportChats,
  t,
  isRtl,
}) => {
  const [query, setQuery] = useState('');

  const filtered = conversations.filter((conv) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      conv.title.toLowerCase().includes(q) ||
      conv.model.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  return (
    <aside className="flex flex-col h-full w-full ios6-sidebar-surface border-e border-[#b5becb] dark:border-[#242a35] select-none">
      {/* Classic iOS 6 Top Nav Bar */}
      <div className="ios6-navbar flex items-center justify-between gap-3 px-3.5 h-14 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/src/assets/images/app_icon_legacy_ios_1797044119365.jpg"
            alt="ChatGPT for Legacy iOS"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-[7px] shadow-sm border border-black/30 shrink-0 object-cover"
          />
          <span className="text-[15px] font-bold text-white tracking-tight truncate drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]">
            {t.chatsHeading}
          </span>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="ios6-navbar-btn inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>{t.newChat}</span>
        </button>
      </div>

      {/* Classic Recessed Search Bar */}
      <div className="px-3 py-2.5 border-b border-[#c6ced9] dark:border-[#252b36] bg-[#d6dce6] dark:bg-[#191e27] shrink-0">
        <div className="relative flex items-center">
          <Search
            className={`w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none absolute ${
              isRtl ? 'right-3' : 'left-3'
            }`}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchChats}
            className={`w-full h-10 rounded-full bg-white dark:bg-[#12161d] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-[#a9b3c2] dark:border-[#2c3340] ios6-recessed-input focus:outline-none focus:ring-2 focus:ring-sky-500/50 ${
              isRtl ? 'pr-9 pl-8' : 'pl-9 pr-8'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className={`absolute ${
                isRtl ? 'left-2' : 'right-2'
              } w-6 h-6 flex items-center justify-center rounded-full text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* UITableView Conversation Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#d0d7e2] dark:divide-[#232934]">
        {filtered.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            <MessageSquare className="w-7 h-7 mx-auto mb-2 opacity-40" />
            <p>{t.noChatsFound}</p>
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = conv.id === activeId;
            const modelShort = conv.model.includes('/')
              ? conv.model.split('/').pop() || conv.model
              : conv.model;

            return (
              <div
                key={conv.id}
                className={`group flex items-center justify-between gap-2 px-3.5 py-3 min-h-[60px] transition-colors ${
                  isActive
                    ? 'bg-gradient-to-b from-[#4486ea] to-[#2466cc] text-white'
                    : 'bg-white/75 dark:bg-[#1a1f28]/80 hover:bg-white dark:hover:bg-[#212733] text-slate-900 dark:text-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectChat(conv.id)}
                  className="flex-1 min-w-0 text-start cursor-pointer py-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">
                      {conv.title || t.untitledChat}
                    </span>
                    <span
                      className={`text-[11px] tabular-nums shrink-0 ${
                        isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {formatRelativeTime(conv.updatedAt, isRtl)}
                    </span>
                  </div>
                  <div
                    className={`mt-1 flex items-center gap-1.5 text-xs truncate ${
                      isActive ? 'text-sky-100/90' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="font-mono truncate">{modelShort}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">
                      {t.messagesCount(conv.messages.length)}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(conv.id);
                  }}
                  title={t.deleteChat}
                  aria-label={t.deleteChat}
                  className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md transition-opacity cursor-pointer shrink-0 ${
                    isActive
                      ? 'text-white/85 hover:text-white hover:bg-black/15'
                      : 'text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Classic Toolbar */}
      <div className="ios6-composer-bar px-2.5 py-2 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-lg bg-white/80 dark:bg-[#252b36] hover:bg-white dark:hover:bg-[#2d3543] border border-[#9ea8b8] dark:border-[#363e4d] text-xs font-semibold text-slate-800 dark:text-slate-100 shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>{t.settings}</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onExportChats}
            title={t.exportChats}
            aria-label={t.exportChats}
            className="min-w-[42px] min-h-[42px] px-2.5 flex items-center justify-center rounded-lg bg-white/80 dark:bg-[#252b36] hover:bg-white dark:hover:bg-[#2d3543] border border-[#9ea8b8] dark:border-[#363e4d] text-slate-700 dark:text-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          <a
            href="/legacy"
            target="_blank"
            rel="noopener noreferrer"
            title={t.legacyMode}
            aria-label={t.legacyMode}
            className="min-w-[42px] min-h-[42px] px-2.5 inline-flex items-center gap-1.5 justify-center rounded-lg bg-white/80 dark:bg-[#252b36] hover:bg-white dark:hover:bg-[#2d3543] border border-[#9ea8b8] dark:border-[#363e4d] text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span>iOS 6</span>
          </a>
        </div>
      </div>
    </aside>
  );
};
