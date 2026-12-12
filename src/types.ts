export type LanguageCode = 'ar' | 'en';
export type BubbleTheme = 'green' | 'blue';

export interface OpenRouterModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  contextLength: number;
  promptPricePerMillion: number;
  completionPricePerMillion: number;
  isFree: boolean;
  isPopular: boolean;
  modality: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  model?: string;
  error?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  model: string;
  messages: ChatMessage[];
  updatedAt: number;
  createdAt: number;
}

export interface AppSettings {
  language: LanguageCode;
  darkMode: boolean;
  bubbleTheme: BubbleTheme;
  streamResponses: boolean;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  defaultModel: string;
}

export interface ServerStatus {
  configured: boolean;
  provider: string;
}
