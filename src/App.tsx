/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COPY } from './i18n';
import type {
  AppSettings,
  ChatMessage,
  Conversation,
  OpenRouterModel,
  ServerStatus,
} from './types';
import { Sidebar } from './components/Sidebar';
import { ChatStage } from './components/ChatStage';
import { ModelPickerModal } from './components/ModelPickerModal';
import { SettingsModal } from './components/SettingsModal';

const STORAGE_KEYS = {
  conversations: 'legacy_ios_or_conversations_v1',
  activeId: 'legacy_ios_or_active_id_v1',
  settings: 'legacy_ios_or_settings_v1',
};

const DEFAULT_MODEL = 'openai/gpt-4o-mini';

const DEFAULT_SETTINGS: AppSettings = {
  language: 'ar',
  darkMode: false,
  bubbleTheme: 'green',
  streamResponses: true,
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: '',
  defaultModel: DEFAULT_MODEL,
};

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function createEmptyConversation(model: string, title: string): Conversation {
  const now = Date.now();
  return {
    id: createId(),
    title,
    model,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      language: parsed.language === 'en' ? 'en' : 'ar',
      bubbleTheme: parsed.bubbleTheme === 'blue' ? 'blue' : 'green',
      temperature:
        typeof parsed.temperature === 'number' && Number.isFinite(parsed.temperature)
          ? Math.min(1.5, Math.max(0, parsed.temperature))
          : DEFAULT_SETTINGS.temperature,
      maxTokens:
        typeof parsed.maxTokens === 'number' && Number.isFinite(parsed.maxTokens)
          ? Math.min(8192, Math.max(256, parsed.maxTokens))
          : DEFAULT_SETTINGS.maxTokens,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadConversations(defaultModel: string, fallbackTitle: string): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.conversations);
    if (!raw) return [createEmptyConversation(defaultModel, fallbackTitle)];
    const parsed = JSON.parse(raw) as Conversation[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createEmptyConversation(defaultModel, fallbackTitle)];
    }
    return parsed;
  } catch {
    return [createEmptyConversation(defaultModel, fallbackTitle)];
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const t = COPY[settings.language];
  const isRtl = settings.language === 'ar';

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations(loadSettings().defaultModel, COPY[loadSettings().language].untitledChat)
  );

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.activeId);
      return saved || '';
    } catch {
      return '';
    }
  });

  const [mobileView, setMobileView] = useState<'list' | 'chat'>('chat');
  const [modelsOpen, setModelsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);
  const [models, setModels] = useState<OpenRouterModel[]>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const activeConversation = useMemo(() => {
    const found = conversations.find((c) => c.id === activeId);
    return found || conversations[0];
  }, [conversations, activeId]);

  useEffect(() => {
    if (activeConversation && activeConversation.id !== activeId) {
      setActiveId(activeConversation.id);
    }
  }, [activeConversation, activeId]);

  // Sync HTML dir, lang, and .dark class
  useEffect(() => {
    const root = document.documentElement;
    root.dir = isRtl ? 'rtl' : 'ltr';
    root.lang = settings.language;
    root.classList.toggle('dark', settings.darkMode);
  }, [isRtl, settings.language, settings.darkMode]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(conversations));
    } catch {
      // Ignore storage quota errors
    }
  }, [conversations]);

  useEffect(() => {
    try {
      if (activeId) localStorage.setItem(STORAGE_KEYS.activeId, activeId);
    } catch {
      // Ignore
    }
  }, [activeId]);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = (await res.json()) as ServerStatus;
        setServerStatus(data);
      }
    } catch {
      // Keep null if unreachable
    }
  }, []);

  const fetchModels = useCallback(async (force = false) => {
    setModelsLoading(true);
    setModelsError(null);
    try {
      const res = await fetch(force ? '/api/models?refresh=1' : '/api/models');
      const data = (await res.json()) as {
        models?: OpenRouterModel[];
        message?: string;
      };
      if (!res.ok) {
        throw new Error(data.message || 'Failed to load OpenRouter models');
      }
      setModels(Array.isArray(data.models) ? data.models : []);
    } catch (err) {
      setModelsError(err instanceof Error ? err.message : 'Failed to load models');
    } finally {
      setModelsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    fetchModels(false);
  }, [fetchStatus, fetchModels]);

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleNewChat = () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    const fresh = createEmptyConversation(settings.defaultModel, t.untitledChat);
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setMobileView('chat');
  };

  const handleSelectChat = (id: string) => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    setActiveId(id);
    setMobileView('chat');
  };

  const handleDeleteChat = (id: string) => {
    setConversations((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyConversation(settings.defaultModel, t.untitledChat);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleSelectModel = (modelId: string) => {
    setSettings((prev) => ({ ...prev, defaultModel: modelId }));
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConversation.id ? { ...c, model: modelId } : c))
    );
  };

  const handleClearMessages = () => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversation.id
          ? { ...c, messages: [], title: t.untitledChat, updatedAt: Date.now() }
          : c
      )
    );
  };

  const handleClearAllChats = () => {
    if (isStreaming) {
      abortRef.current?.abort();
      setIsStreaming(false);
    }
    const fresh = createEmptyConversation(settings.defaultModel, t.untitledChat);
    setConversations([fresh]);
    setActiveId(fresh.id);
    setSettingsOpen(false);
  };

  const handleExportChats = () => {
    const payload = {
      app: 'ChatGPT for Legacy iOS (OpenRouter Edition)',
      exportedAt: new Date().toISOString(),
      conversations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legacy-ios-openrouter-chats-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const runOpenRouterCompletion = async (
    chatId: string,
    model: string,
    historyMessages: ChatMessage[],
    assistantMessageId: string
  ) => {
    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    const apiMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
    if (settings.systemPrompt.trim()) {
      apiMessages.push({ role: 'system', content: settings.systemPrompt.trim() });
    }
    for (const msg of historyMessages) {
      if (!msg.error && msg.content.trim()) {
        apiMessages.push({ role: msg.role, content: msg.content });
      }
    }

    const updateAssistantBubble = (content: string, isError = false) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== chatId) return c;
          return {
            ...c,
            updatedAt: Date.now(),
            messages: c.messages.map((m) =>
              m.id === assistantMessageId
                ? { ...m, content, error: isError, model }
                : m
            ),
          };
        })
      );
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: apiMessages,
          temperature: settings.temperature,
          max_tokens: settings.maxTokens,
          stream: settings.streamResponses,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMsg = `OpenRouter error (${response.status})`;
        try {
          const errJson = (await response.json()) as { message?: string; error?: string };
          errorMsg = errJson.message || errJson.error || errorMsg;
          if (errJson.error === 'OPENROUTER_API_KEY_MISSING') {
            setServerStatus({ configured: false, provider: 'OpenRouter' });
          }
        } catch {
          // fallback
        }
        updateAssistantBubble(errorMsg, true);
        return;
      }

      if (!settings.streamResponses) {
        const json = (await response.json()) as { content?: string; model?: string };
        updateAssistantBubble(json.content || '', false);
        return;
      }

      if (!response.body) {
        throw new Error('Empty response stream from OpenRouter proxy.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line || line.startsWith(':')) continue;
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (payload === '[DONE]') continue;

          try {
            const parsed = JSON.parse(payload) as {
              choices?: Array<{ delta?: { content?: string }; message?: { content?: string } }>;
              error?: { message?: string };
            };
            if (parsed.error?.message) {
              updateAssistantBubble(parsed.error.message, true);
              return;
            }
            const delta =
              parsed.choices?.[0]?.delta?.content ??
              parsed.choices?.[0]?.message?.content ??
              '';
            if (delta) {
              accumulated += delta;
              updateAssistantBubble(accumulated, false);
            }
          } catch {
            // Ignore partial JSON lines
          }
        }
      }

      if (!accumulated.trim()) {
        updateAssistantBubble('(Empty response from model)', false);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      const message = err instanceof Error ? err.message : 'Connection failed';
      updateAssistantBubble(message, true);
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleSendMessage = (text: string) => {
    const chat = activeConversation;
    const now = Date.now();

    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content: text,
      createdAt: now,
    };

    const assistantMessage: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      createdAt: now + 1,
      model: chat.model,
    };

    const shouldUpdateTitle = chat.messages.length === 0;
    const newTitle = shouldUpdateTitle
      ? text.slice(0, 42) + (text.length > 42 ? '…' : '')
      : chat.title;

    const updatedHistory = [...chat.messages, userMessage];

    setConversations((prev) =>
      prev.map((c) =>
        c.id === chat.id
          ? {
              ...c,
              title: newTitle,
              updatedAt: now,
              messages: [...updatedHistory, assistantMessage],
            }
          : c
      )
    );

    void runOpenRouterCompletion(
      chat.id,
      chat.model,
      updatedHistory,
      assistantMessage.id
    );
  };

  const handleRegenerateLast = () => {
    if (isStreaming) return;
    const chat = activeConversation;
    const msgs = [...chat.messages];
    if (msgs.length === 0) return;

    if (msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
    }
    if (msgs.length === 0) return;

    const assistantMessage: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      model: chat.model,
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === chat.id
          ? { ...c, updatedAt: Date.now(), messages: [...msgs, assistantMessage] }
          : c
      )
    );

    void runOpenRouterCompletion(chat.id, chat.model, msgs, assistantMessage.id);
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#dbe1ea] dark:bg-[#10141b] text-slate-900 dark:text-slate-100">
      {/* Desktop Split-View Sidebar / Mobile List View */}
      <div
        className={`${
          mobileView === 'list' ? 'flex' : 'hidden'
        } md:flex w-full md:w-[310px] lg:w-[330px] shrink-0 h-full`}
      >
        <Sidebar
          conversations={conversations}
          activeId={activeConversation.id}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          onOpenSettings={() => setSettingsOpen(true)}
          onExportChats={handleExportChats}
          t={t}
          isRtl={isRtl}
        />
      </div>

      {/* Desktop Main Chat Stage / Mobile Active Chat View */}
      <div
        className={`${
          mobileView === 'chat' ? 'flex' : 'hidden'
        } md:flex flex-1 min-w-0 h-full`}
      >
        <ChatStage
          conversation={activeConversation}
          models={models}
          serverStatus={serverStatus}
          settings={settings}
          isStreaming={isStreaming}
          onBackToChats={() => setMobileView('list')}
          onOpenModelPicker={() => setModelsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onSendMessage={handleSendMessage}
          onStopStreaming={handleStopStreaming}
          onRegenerateLast={handleRegenerateLast}
          onClearMessages={handleClearMessages}
          t={t}
          isRtl={isRtl}
        />
      </div>

      {/* OpenRouter Model Catalog Modal */}
      <ModelPickerModal
        isOpen={modelsOpen}
        onClose={() => setModelsOpen(false)}
        models={models}
        loading={modelsLoading}
        error={modelsError}
        onRefresh={() => fetchModels(true)}
        selectedModelId={activeConversation.model}
        onSelectModel={handleSelectModel}
        t={t}
        isRtl={isRtl}
      />

      {/* Classic iOS 6 Grouped Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onExportChats={handleExportChats}
        onClearAllChats={handleClearAllChats}
        t={t}
      />
    </div>
  );
}
