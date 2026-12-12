import type { LanguageCode } from './types';

export interface Dictionary {
  appTitle: string;
  newChat: string;
  chatsHeading: string;
  searchChats: string;
  noChatsFound: string;
  noMessagesYet: string;
  messagesCount: (n: number) => string;
  settings: string;
  legacyMode: string;
  exportChats: string;
  clearChat: string;
  confirmClearChat: string;
  cancel: string;
  confirm: string;
  back: string;
  chooseModel: string;
  messagePlaceholder: string;
  send: string;
  stop: string;
  copy: string;
  copied: string;
  regenerate: string;
  thinking: string;
  openRouterReady: string;
  openRouterMissingTitle: string;
  openRouterMissingBody: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  starterPrompts: Array<{ title: string; prompt: string }>;
  modelsTitle: string;
  searchModels: string;
  refreshModels: string;
  filterAll: string;
  filterPopular: string;
  filterFree: string;
  loadingModels: string;
  modelsError: string;
  retry: string;
  noModelsMatch: string;
  freeLabel: string;
  contextLabel: (k: string) => string;
  settingsTitle: string;
  done: string;
  sectionAppearance: string;
  languageLabel: string;
  darkModeLabel: string;
  bubbleStyleLabel: string;
  bubbleGreen: string;
  bubbleBlue: string;
  sectionOpenRouter: string;
  streamingLabel: string;
  temperatureLabel: string;
  maxTokensLabel: string;
  systemPromptLabel: string;
  systemPromptPlaceholder: string;
  presetDefault: string;
  presetConcise: string;
  presetCoder: string;
  sectionData: string;
  openLegacySafari: string;
  downloadIosProject: string;
  exportJson: string;
  clearAllHistory: string;
  confirmClearAll: string;
  untitledChat: string;
  deleteChat: string;
}

export const COPY: Record<LanguageCode, Dictionary> = {
  ar: {
    appTitle: 'ChatGPT · Legacy iOS',
    newChat: 'محادثة جديدة',
    chatsHeading: 'المحادثات',
    searchChats: 'ابحث في المحادثات...',
    noChatsFound: 'لا توجد محادثات مطابقة للبحث.',
    noMessagesYet: 'محادثة فارغة',
    messagesCount: (n: number) => `${n} رسالة`,
    settings: 'الإعدادات',
    legacyMode: 'نسخة سفاري الكلاسيكية',
    exportChats: 'تصدير JSON',
    clearChat: 'مسح',
    confirmClearChat: 'مسح الرسائل؟',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    back: 'رجوع',
    chooseModel: 'نموذج OpenRouter',
    messagePlaceholder: 'اكتب رسالتك عبر OpenRouter...',
    send: 'إرسال',
    stop: 'إيقاف',
    copy: 'نسخ',
    copied: 'تم النسخ',
    regenerate: 'إعادة التوليد',
    thinking: 'جاري الكتابة عبر OpenRouter...',
    openRouterReady: 'متصل بخدمة OpenRouter',
    openRouterMissingTitle: 'مفتاح OpenRouter غير مهيأ على الخادم',
    openRouterMissingBody:
      'لإرسال الرسائل، أضف المتغير OPENROUTER_API_KEY في لوحة Secrets داخل AI Studio أو في ملف البيئة على الخادم. تصفح النماذج متاح فوراً.',
    welcomeTitle: 'ChatGPT لنظام iOS الكلاسيكي',
    welcomeSubtitle:
      'واجهة مستوحاة من iOS 6 الكلاسيكي، مُعاد بناؤها بالكامل لتعمل 100% عبر نماذج OpenRouter فقط.',
    starterPrompts: [
      {
        title: 'مقارنة نماذج OpenRouter',
        prompt: 'ما الفرق العملي بين نماذج Claude و GPT-4o و DeepSeek المتاحة على OpenRouter للمهام البرمجية؟',
      },
      {
        title: 'تاريخ واجهات iOS 6',
        prompt: 'لماذا أحب المستخدمون التصميم الواقعي (Skeuomorphism) في iOS 6 وما أبرز عناصره البصرية؟',
      },
      {
        title: 'كتابة كود TypeScript',
        prompt: 'اكتب دالة TypeScript أنيقة لمعالجة إعادة المحاولة (Retry with exponential backoff) لطلبات fetch.',
      },
      {
        title: 'تلخيص وترتيب أفكار',
        prompt: 'ساعدني في تنظيم خطة أسبوعية متوازنة لتعلم تطوير تطبيقات الويب الحديثة.',
      },
    ],
    modelsTitle: 'نماذج OpenRouter',
    searchModels: 'ابحث باسم النموذج أو المزود (مثل claude، gpt، llama)...',
    refreshModels: 'تحديث',
    filterAll: 'الكل',
    filterPopular: 'الشائعة',
    filterFree: 'المجانية',
    loadingModels: 'جاري جلب كتالوج OpenRouter...',
    modelsError: 'تعذر تحميل قائمة النماذج من OpenRouter.',
    retry: 'إعادة المحاولة',
    noModelsMatch: 'لا توجد نماذج مطابقة لبحثك.',
    freeLabel: 'مجاني',
    contextLabel: (k: string) => `${k} سياق`,
    settingsTitle: 'الإعدادات',
    done: 'تم',
    sectionAppearance: 'المظهر واللغة',
    languageLabel: 'اللغة',
    darkModeLabel: 'الوضع الداكن الكلاسيكي',
    bubbleStyleLabel: 'لون فقاعات الرسائل',
    bubbleGreen: 'أخضر iOS',
    bubbleBlue: 'أزرق iMessage',
    sectionOpenRouter: 'إعدادات OpenRouter',
    streamingLabel: 'البث الفوري للردود',
    temperatureLabel: 'درجة الإبداع (Temperature)',
    maxTokensLabel: 'الحد الأقصى للرموز (Max Tokens)',
    systemPromptLabel: 'تعليمات النظام (System Prompt)',
    systemPromptPlaceholder: 'أضف تعليمات توجيهية لنماذج OpenRouter...',
    presetDefault: 'افتراضي',
    presetConcise: 'مختصر',
    presetCoder: 'برمجي',
    sectionData: 'وضع الأجهزة القديمة والبيانات',
    openLegacySafari: 'فتح واجهة Safari iOS 4-6 (/legacy)',
    downloadIosProject: 'تنزيل مشروع GitHub لبناء IPA للآيباد 2 (بدون ماك)',
    exportJson: 'تصدير جميع المحادثات',
    clearAllHistory: 'حذف جميع المحادثات',
    confirmClearAll: 'اضغط مجدداً لتأكيد الحذف',
    untitledChat: 'محادثة جديدة',
    deleteChat: 'حذف',
  },
  en: {
    appTitle: 'ChatGPT · Legacy iOS',
    newChat: 'New Chat',
    chatsHeading: 'Conversations',
    searchChats: 'Search conversations...',
    noChatsFound: 'No matching conversations found.',
    noMessagesYet: 'Empty conversation',
    messagesCount: (n: number) => `${n} ${n === 1 ? 'message' : 'messages'}`,
    settings: 'Settings',
    legacyMode: 'Classic Safari Mode',
    exportChats: 'Export JSON',
    clearChat: 'Clear',
    confirmClearChat: 'Clear messages?',
    cancel: 'Cancel',
    confirm: 'Confirm',
    back: 'Chats',
    chooseModel: 'OpenRouter Model',
    messagePlaceholder: 'Message via OpenRouter...',
    send: 'Send',
    stop: 'Stop',
    copy: 'Copy',
    copied: 'Copied',
    regenerate: 'Regenerate',
    thinking: 'Streaming from OpenRouter...',
    openRouterReady: 'Connected to OpenRouter',
    openRouterMissingTitle: 'OpenRouter API key not configured',
    openRouterMissingBody:
      'Add OPENROUTER_API_KEY in AI Studio Secrets (or server environment) to send prompts. You can browse live OpenRouter models right now.',
    welcomeTitle: 'ChatGPT for Legacy iOS',
    welcomeSubtitle:
      'Rebuilt from the ground up with classic iOS 6 tactile craftsmanship, powered 100% by OpenRouter.',
    starterPrompts: [
      {
        title: 'Compare OpenRouter models',
        prompt: 'Compare Claude, GPT-4o, and DeepSeek on OpenRouter for daily coding and reasoning tasks.',
      },
      {
        title: 'iOS 6 design craft',
        prompt: 'What made classic iOS 6 skeuomorphic interfaces feel so tactile and memorable?',
      },
      {
        title: 'TypeScript retry helper',
        prompt: 'Write a clean TypeScript fetch helper with exponential backoff retry and AbortSignal support.',
      },
      {
        title: 'Weekly study plan',
        prompt: 'Create a focused 5-day study plan for mastering modern full-stack TypeScript.',
      },
    ],
    modelsTitle: 'OpenRouter Models',
    searchModels: 'Search by model name or provider (e.g. claude, gpt, llama)...',
    refreshModels: 'Refresh',
    filterAll: 'All',
    filterPopular: 'Popular',
    filterFree: 'Free',
    loadingModels: 'Fetching OpenRouter catalog...',
    modelsError: 'Could not load models from OpenRouter.',
    retry: 'Retry',
    noModelsMatch: 'No models match your filter.',
    freeLabel: 'Free',
    contextLabel: (k: string) => `${k} ctx`,
    settingsTitle: 'Settings',
    done: 'Done',
    sectionAppearance: 'Appearance & Language',
    languageLabel: 'Language',
    darkModeLabel: 'Classic Dark Mode',
    bubbleStyleLabel: 'Message Bubble Tint',
    bubbleGreen: 'iOS Green',
    bubbleBlue: 'iMessage Blue',
    sectionOpenRouter: 'OpenRouter Parameters',
    streamingLabel: 'Stream Responses',
    temperatureLabel: 'Temperature',
    maxTokensLabel: 'Max Tokens',
    systemPromptLabel: 'System Prompt',
    systemPromptPlaceholder: 'Optional instructions sent to OpenRouter...',
    presetDefault: 'Default',
    presetConcise: 'Concise',
    presetCoder: 'Developer',
    sectionData: 'Legacy Safari & Data',
    openLegacySafari: 'Open iOS 4-6 Safari Edition (/legacy)',
    downloadIosProject: 'Download GitHub IPA Builder Project (iPad 2, No Mac)',
    exportJson: 'Export All Chats',
    clearAllHistory: 'Delete All Conversations',
    confirmClearAll: 'Tap again to confirm delete',
    untitledChat: 'New Conversation',
    deleteChat: 'Delete',
  },
};
