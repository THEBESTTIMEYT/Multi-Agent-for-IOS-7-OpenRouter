import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface MessageContentProps {
  content: string;
  isUser: boolean;
  isBlueUserBubble: boolean;
  copyLabel: string;
  copiedLabel: string;
}

interface ContentBlock {
  type: 'text' | 'code';
  content: string;
  lang?: string;
}

function splitCodeFences(raw: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const regex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      const textChunk = raw.slice(lastIndex, match.index);
      if (textChunk.trim()) {
        blocks.push({ type: 'text', content: textChunk });
      }
    }
    blocks.push({
      type: 'code',
      lang: (match[1] || 'code').trim(),
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    const rest = raw.slice(lastIndex);
    if (rest.length > 0) {
      blocks.push({ type: 'text', content: rest });
    }
  }

  if (blocks.length === 0) {
    blocks.push({ type: 'text', content: raw });
  }

  return blocks;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function renderInlineFormatting(line: string, isBlueUserBubble: boolean): React.ReactNode[] {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className={`px-1.5 py-0.5 rounded text-[0.875em] font-mono ${
            isBlueUserBubble
              ? 'bg-black/20 text-white'
              : 'bg-slate-900/8 dark:bg-white/10 text-slate-900 dark:text-slate-100'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (isSafeHttpUrl(href)) {
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline underline-offset-2 ${
              isBlueUserBubble
                ? 'text-white hover:text-sky-100'
                : 'text-sky-700 dark:text-sky-400 hover:text-sky-800'
            }`}
          >
            {label}
          </a>
        );
      }
      return <span key={idx}>{label}</span>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlock({
  code,
  lang,
  copyLabel,
  copiedLabel,
}: {
  code: string;
  lang: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in sandbox fallback
    }
  };

  return (
    <div
      dir="ltr"
      className="my-2.5 rounded-lg overflow-hidden border border-slate-700/80 bg-[#151921] text-slate-100 shadow-sm"
    >
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#1e2430] border-b border-slate-700/70 text-xs text-slate-300">
        <span className="font-mono lowercase">{lang || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-slate-200 hover:bg-slate-700/60 transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? copiedLabel : copyLabel}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[13px] leading-relaxed font-mono text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export const MessageContent: React.FC<MessageContentProps> = ({
  content,
  isUser,
  isBlueUserBubble,
  copyLabel,
  copiedLabel,
}) => {
  if (isUser) {
    return <div className="whitespace-pre-wrap break-words leading-relaxed">{content}</div>;
  }

  const blocks = splitCodeFences(content);

  return (
    <div className="space-y-2 leading-relaxed break-words">
      {blocks.map((block, blockIdx) => {
        if (block.type === 'code') {
          return (
            <CodeBlock
              key={blockIdx}
              code={block.content}
              lang={block.lang || 'code'}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          );
        }

        const lines = block.content.split('\n');
        return (
          <div key={blockIdx} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) {
                return <div key={lineIdx} className="h-1" />;
              }
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lineIdx} className="text-[15px] font-bold pt-1">
                    {renderInlineFormatting(trimmed.slice(4), isBlueUserBubble)}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lineIdx} className="text-base font-bold pt-1">
                    {renderInlineFormatting(trimmed.slice(3), isBlueUserBubble)}
                  </h3>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h2 key={lineIdx} className="text-[17px] font-bold pt-1">
                    {renderInlineFormatting(trimmed.slice(2), isBlueUserBubble)}
                  </h2>
                );
              }
              if (/^[-*]\s+/.test(trimmed)) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 ps-1">
                    <span aria-hidden="true" className="select-none opacity-65">
                      •
                    </span>
                    <span className="flex-1">
                      {renderInlineFormatting(trimmed.replace(/^[-*]\s+/, ''), isBlueUserBubble)}
                    </span>
                  </div>
                );
              }
              const orderedMatch = /^(\d+)\.\s+(.*)$/.exec(trimmed);
              if (orderedMatch) {
                return (
                  <div key={lineIdx} className="flex items-start gap-2 ps-1">
                    <span className="tabular-nums font-semibold opacity-75 shrink-0">
                      {orderedMatch[1]}.
                    </span>
                    <span className="flex-1">
                      {renderInlineFormatting(orderedMatch[2], isBlueUserBubble)}
                    </span>
                  </div>
                );
              }
              return (
                <p key={lineIdx}>
                  {renderInlineFormatting(line, isBlueUserBubble)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
