import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';

interface OpenRouterRawModel {
  id: string;
  name?: string;
  description?: string;
  context_length?: number;
  pricing?: {
    prompt?: string;
    completion?: string;
  };
  architecture?: {
    modality?: string;
  };
}

export interface NormalizedOpenRouterModel {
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

interface ChatMessageInput {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const POPULAR_MODEL_IDS = new Set([
  'openai/gpt-4o-mini',
  'openai/gpt-4o',
  'anthropic/claude-3.7-sonnet',
  'anthropic/claude-3.5-sonnet',
  'google/gemini-2.0-flash-001',
  'deepseek/deepseek-chat',
  'deepseek/deepseek-r1',
  'meta-llama/llama-3.3-70b-instruct',
  'meta-llama/llama-3.3-70b-instruct:free',
  'qwen/qwen-2.5-72b-instruct',
  'mistralai/mistral-large-2411',
]);

let cachedModels: NormalizedOpenRouterModel[] | null = null;
let cachedModelsAt = 0;
const MODELS_CACHE_TTL_MS = 5 * 60 * 1000;

function getOpenRouterApiKey(): string {
  return (process.env.OPENROUTER_API_KEY || '').trim();
}

function getAppReferer(): string {
  const raw = (process.env.APP_URL || '').trim();
  if (raw && (raw.startsWith('http://') || raw.startsWith('https://'))) {
    return raw;
  }
  return `http://localhost:${PORT}`;
}

function parsePricePerMillion(rawPrice?: string): number {
  if (!rawPrice) return 0;
  const num = Number(rawPrice);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Number((num * 1_000_000).toFixed(4));
}

function normalizeModel(raw: OpenRouterRawModel): NormalizedOpenRouterModel {
  const id = String(raw.id || '');
  const slashIdx = id.indexOf('/');
  const provider = slashIdx > 0 ? id.slice(0, slashIdx) : 'openrouter';
  const promptPricePerMillion = parsePricePerMillion(raw.pricing?.prompt);
  const completionPricePerMillion = parsePricePerMillion(raw.pricing?.completion);
  const isFree =
    id.endsWith(':free') ||
    (promptPricePerMillion === 0 && completionPricePerMillion === 0);

  return {
    id,
    name: (raw.name || id).trim(),
    provider,
    description: (raw.description || '').trim().slice(0, 260),
    contextLength: Number.isFinite(raw.context_length) ? Number(raw.context_length) : 8192,
    promptPricePerMillion,
    completionPricePerMillion,
    isFree,
    isPopular: POPULAR_MODEL_IDS.has(id),
    modality: raw.architecture?.modality || 'text->text',
  };
}

function buildLegacySafariHtml(): string {
  return `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<title>ChatGPT for Legacy iOS</title>
<style type="text/css">
  * { box-sizing: border-box; -webkit-tap-highlight-color: rgba(0,0,0,0); }
  html, body {
    margin: 0;
    padding: 0;
    background-color: #dbe2ed;
    font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
    font-size: 15px;
    color: #111827;
    height: 100%;
  }
  .navbar {
    background-color: #4b678e;
    background-image: -webkit-gradient(linear, left top, left bottom, from(#7089ab), color-stop(0.5, #4b678e), to(#37537a));
    border-top: 1px solid #96acc9;
    border-bottom: 1px solid #243854;
    padding: 8px 10px;
    color: #ffffff;
    overflow: hidden;
  }
  .navbar-title {
    font-size: 17px;
    font-weight: bold;
    text-shadow: 0 -1px 0 rgba(0,0,0,0.45);
    display: inline-block;
    line-height: 30px;
  }
  .nav-btn {
    float: right;
    background-color: #3a567c;
    background-image: -webkit-gradient(linear, left top, left bottom, from(#5c79a1), to(#334d72));
    border: 1px solid #22354f;
    -webkit-border-radius: 5px;
    border-radius: 5px;
    color: #ffffff;
    font-size: 13px;
    font-weight: bold;
    padding: 6px 10px;
    text-decoration: none;
    cursor: pointer;
    text-shadow: 0 -1px 0 rgba(0,0,0,0.4);
  }
  .toolbar {
    background-color: #e4e8ef;
    border-bottom: 1px solid #b8c1ce;
    padding: 8px 10px;
  }
  .model-select {
    width: 100%;
    height: 34px;
    font-size: 14px;
    border: 1px solid #9aa5b5;
    -webkit-border-radius: 6px;
    border-radius: 6px;
    background-color: #ffffff;
    color: #111827;
    padding: 4px 8px;
  }
  .chat-box {
    padding: 12px 10px 80px 10px;
  }
  .msg-row {
    margin-bottom: 12px;
    overflow: hidden;
  }
  .bubble {
    display: inline-block;
    max-width: 86%;
    padding: 9px 13px;
    -webkit-border-radius: 14px;
    border-radius: 14px;
    line-height: 1.45;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-size: 15px;
  }
  .bubble-user {
    float: right;
    background-color: #9be04a;
    background-image: -webkit-gradient(linear, left top, left bottom, from(#c5f08b), to(#8bd43b));
    border: 1px solid #6cab28;
    color: #0f172a;
  }
  .bubble-assistant {
    float: left;
    background-color: #ffffff;
    background-image: -webkit-gradient(linear, left top, left bottom, from(#ffffff), to(#eef1f5));
    border: 1px solid #b8c1ce;
    color: #111827;
  }
  .bubble-meta {
    font-size: 11px;
    color: #4b5563;
    margin-top: 3px;
    clear: both;
  }
  .composer {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #c8cfd9;
    background-image: -webkit-gradient(linear, left top, left bottom, from(#e2e6ed), to(#b6bfcc));
    border-top: 1px solid #8c96a6;
    padding: 8px;
  }
  .composer-table {
    width: 100%;
    border-collapse: collapse;
  }
  .composer-input {
    width: 100%;
    height: 36px;
    padding: 6px 10px;
    font-size: 15px;
    border: 1px solid #8a94a4;
    -webkit-border-radius: 16px;
    border-radius: 16px;
    background-color: #ffffff;
    color: #111827;
  }
  .send-btn {
    background-color: #2f7ae5;
    background-image: -webkit-gradient(linear, left top, left bottom, from(#5ba5f7), to(#2166cc));
    border: 1px solid #194f9e;
    -webkit-border-radius: 15px;
    border-radius: 15px;
    color: #ffffff;
    font-size: 14px;
    font-weight: bold;
    padding: 7px 14px;
    margin-left: 6px;
    cursor: pointer;
  }
  .status-banner {
    background-color: #fef3c7;
    border-bottom: 1px solid #f59e0b;
    color: #78350f;
    padding: 8px 10px;
    font-size: 13px;
    display: none;
  }
</style>
</head>
<body>
  <div class="navbar">
    <span class="navbar-title">ChatGPT · Legacy iOS</span>
    <a class="nav-btn" href="/">Modern UI</a>
    <button type="button" class="nav-btn" style="margin-right:6px;" onclick="clearChat()">Clear</button>
  </div>
  <div id="statusBanner" class="status-banner"></div>
  <div class="toolbar">
    <select id="modelSelect" class="model-select">
      <option value="openai/gpt-4o-mini">openai/gpt-4o-mini</option>
      <option value="anthropic/claude-3.5-sonnet">anthropic/claude-3.5-sonnet</option>
      <option value="google/gemini-2.0-flash-001">google/gemini-2.0-flash-001</option>
      <option value="deepseek/deepseek-chat">deepseek/deepseek-chat</option>
      <option value="meta-llama/llama-3.3-70b-instruct:free">meta-llama/llama-3.3-70b-instruct:free</option>
    </select>
  </div>
  <div id="chatBox" class="chat-box">
    <div class="msg-row">
      <div class="bubble bubble-assistant">Welcome to ChatGPT for Legacy iOS (OpenRouter Edition). Ready for iOS 4, 5, and 6 Safari.</div>
    </div>
  </div>
  <form class="composer" onsubmit="return sendMessage();">
    <table class="composer-table">
      <tr>
        <td><input id="promptInput" class="composer-input" type="text" placeholder="Message via OpenRouter..." autocomplete="off"></td>
        <td style="width:1%;"><button id="sendBtn" class="send-btn" type="submit">Send</button></td>
      </tr>
    </table>
  </form>
  <script type="text/javascript">
    var historyList = [];
    var isBusy = false;

    function loadStatusAndModels() {
      var xhrS = new XMLHttpRequest();
      xhrS.open('GET', '/api/status', true);
      xhrS.onreadystatechange = function() {
        if (xhrS.readyState === 4 && xhrS.status === 200) {
          try {
            var st = JSON.parse(xhrS.responseText);
            if (!st.configured) {
              var banner = document.getElementById('statusBanner');
              banner.style.display = 'block';
              banner.innerText = 'OPENROUTER_API_KEY is not configured on the server.';
            }
          } catch (e) {}
        }
      };
      xhrS.send(null);

      var xhrM = new XMLHttpRequest();
      xhrM.open('GET', '/api/models', true);
      xhrM.onreadystatechange = function() {
        if (xhrM.readyState === 4 && xhrM.status === 200) {
          try {
            var data = JSON.parse(xhrM.responseText);
            var models = data.models || [];
            if (models.length > 0) {
              var sel = document.getElementById('modelSelect');
              sel.options.length = 0;
              var limit = models.length > 80 ? 80 : models.length;
              for (var i = 0; i < limit; i++) {
                var opt = document.createElement('option');
                opt.value = models[i].id;
                opt.text = models[i].name + (models[i].isFree ? ' (Free)' : '');
                sel.appendChild(opt);
              }
            }
          } catch (e) {}
        }
      };
      xhrM.send(null);
    }

    function appendBubble(role, text) {
      var chatBox = document.getElementById('chatBox');
      var row = document.createElement('div');
      row.className = 'msg-row';
      var bubble = document.createElement('div');
      bubble.className = 'bubble ' + (role === 'user' ? 'bubble-user' : 'bubble-assistant');
      bubble.appendChild(document.createTextNode(text));
      row.appendChild(bubble);
      chatBox.appendChild(row);
      window.scrollTo(0, document.body.scrollHeight);
      return bubble;
    }

    function clearChat() {
      historyList = [];
      var chatBox = document.getElementById('chatBox');
      chatBox.innerHTML = '';
      appendBubble('assistant', 'Conversation cleared.');
    }

    function sendMessage() {
      if (isBusy) return false;
      var input = document.getElementById('promptInput');
      var text = input.value.replace(/^\\s+|\\s+$/g, '');
      if (!text) return false;

      var sel = document.getElementById('modelSelect');
      var model = sel.value || 'openai/gpt-4o-mini';

      input.value = '';
      appendBubble('user', text);
      historyList.push({ role: 'user', content: text });

      var waitingBubble = appendBubble('assistant', 'Thinking...');
      isBusy = true;
      document.getElementById('sendBtn').disabled = true;

      var xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/chat', true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.onreadystatechange = function() {
        if (xhr.readyState === 4) {
          isBusy = false;
          document.getElementById('sendBtn').disabled = false;
          try {
            var res = JSON.parse(xhr.responseText);
            if (xhr.status >= 200 && xhr.status < 300 && res.content) {
              waitingBubble.firstChild.nodeValue = res.content;
              historyList.push({ role: 'assistant', content: res.content });
            } else {
              waitingBubble.firstChild.nodeValue = 'Error: ' + (res.message || res.error || 'Request failed');
            }
          } catch (e) {
            waitingBubble.firstChild.nodeValue = 'Error parsing server response.';
          }
          window.scrollTo(0, document.body.scrollHeight);
        }
      };
      xhr.send(JSON.stringify({
        model: model,
        messages: historyList,
        stream: false
      }));
      return false;
    }

    loadStatusAndModels();
  </script>
</body>
</html>`;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/status', (_req: Request, res: Response) => {
    const apiKey = getOpenRouterApiKey();
    res.json({
      configured: apiKey.length > 0,
      provider: 'OpenRouter',
    });
  });

  app.get('/api/models', async (req: Request, res: Response) => {
    const forceRefresh = req.query.refresh === '1';
    const now = Date.now();
    if (!forceRefresh && cachedModels && now - cachedModelsAt < MODELS_CACHE_TTL_MS) {
      res.json({ models: cachedModels, cached: true });
      return;
    }

    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'HTTP-Referer': getAppReferer(),
        'X-Title': 'ChatGPT for Legacy iOS',
      };
      const apiKey = getOpenRouterApiKey();
      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }

      const upstream = await fetch(`${OPENROUTER_BASE_URL}/models`, {
        method: 'GET',
        headers,
      });

      if (!upstream.ok) {
        const errText = await upstream.text();
        res.status(upstream.status).json({
          error: 'OPENROUTER_MODELS_FAILED',
          message: `OpenRouter models endpoint returned ${upstream.status}: ${errText.slice(0, 200)}`,
        });
        return;
      }

      const json = (await upstream.json()) as { data?: OpenRouterRawModel[] };
      const rawList = Array.isArray(json.data) ? json.data : [];

      const normalized = rawList
        .filter((m) => m && typeof m.id === 'string' && m.id.length > 0)
        .map(normalizeModel)
        .sort((a, b) => {
          if (a.isPopular !== b.isPopular) return a.isPopular ? -1 : 1;
          if (a.isFree !== b.isFree) return a.isFree ? -1 : 1;
          return a.name.localeCompare(b.name);
        });

      cachedModels = normalized;
      cachedModelsAt = now;
      res.json({ models: normalized, cached: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Network error';
      res.status(502).json({
        error: 'OPENROUTER_UNREACHABLE',
        message: `Unable to reach OpenRouter models catalog: ${message}`,
      });
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = getOpenRouterApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'OPENROUTER_API_KEY_MISSING',
        message:
          'OPENROUTER_API_KEY is not configured on the server. Add OPENROUTER_API_KEY in AI Studio Secrets.',
      });
      return;
    }

    const body = req.body as {
      model?: unknown;
      messages?: unknown;
      temperature?: unknown;
      max_tokens?: unknown;
      stream?: unknown;
    };

    if (typeof body.model !== 'string' || !/^[a-zA-Z0-9._:/-]{1,128}$/.test(body.model)) {
      res.status(400).json({
        error: 'INVALID_MODEL',
        message: 'A valid OpenRouter model identifier is required.',
      });
      return;
    }

    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 60) {
      res.status(400).json({
        error: 'INVALID_MESSAGES',
        message: 'Messages must be a non-empty array (1 to 60 turns).',
      });
      return;
    }

    const sanitizedMessages: ChatMessageInput[] = [];
    for (const item of body.messages) {
      if (
        !item ||
        typeof item !== 'object' ||
        (item.role !== 'system' && item.role !== 'user' && item.role !== 'assistant') ||
        typeof item.content !== 'string'
      ) {
        res.status(400).json({
          error: 'INVALID_MESSAGE_ITEM',
          message: 'Each message must include a valid role and string content.',
        });
        return;
      }
      if (item.content.length > 100_000) {
        res.status(400).json({
          error: 'MESSAGE_TOO_LARGE',
          message: 'Message content exceeds maximum allowed length.',
        });
        return;
      }
      sanitizedMessages.push({
        role: item.role,
        content: item.content,
      });
    }

    const stream = body.stream !== false;
    const temperature =
      typeof body.temperature === 'number' && Number.isFinite(body.temperature)
        ? Math.min(2, Math.max(0, body.temperature))
        : 0.7;
    const maxTokens =
      typeof body.max_tokens === 'number' && Number.isFinite(body.max_tokens)
        ? Math.min(16384, Math.max(64, Math.round(body.max_tokens)))
        : 2048;

    const controller = new AbortController();
    res.on('close', () => {
      if (!res.writableFinished) {
        controller.abort();
      }
    });

    try {
      const upstream = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': getAppReferer(),
          'X-Title': 'ChatGPT for Legacy iOS',
        },
        body: JSON.stringify({
          model: body.model,
          messages: sanitizedMessages,
          temperature,
          max_tokens: maxTokens,
          stream,
        }),
        signal: controller.signal,
      });

      if (!upstream.ok) {
        const rawErr = await upstream.text();
        let parsedMsg = rawErr.slice(0, 300);
        try {
          const errJson = JSON.parse(rawErr) as { error?: { message?: string } };
          if (errJson?.error?.message) {
            parsedMsg = errJson.error.message;
          }
        } catch {
          // keep raw snippet
        }
        res.status(upstream.status).json({
          error: 'OPENROUTER_CHAT_ERROR',
          message: parsedMsg || `OpenRouter returned status ${upstream.status}`,
        });
        return;
      }

      if (!stream) {
        const json = (await upstream.json()) as {
          choices?: Array<{ message?: { content?: string; reasoning?: string } }>;
          model?: string;
          usage?: unknown;
          error?: { message?: string; code?: number };
        };
        if (json.error?.message) {
          res.status(json.error.code && json.error.code >= 400 ? json.error.code : 502).json({
            error: 'OPENROUTER_CHAT_ERROR',
            message: json.error.message,
          });
          return;
        }
        const msg = json.choices?.[0]?.message;
        const content = msg?.content || msg?.reasoning || '';
        res.json({
          content,
          model: json.model || body.model,
          usage: json.usage || null,
        });
        return;
      }

      if (!upstream.body) {
        res.status(502).json({
          error: 'EMPTY_STREAM',
          message: 'OpenRouter returned an empty response stream.',
        });
        return;
      }

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          res.write(chunk);
        }
      }

      const trailing = decoder.decode();
      if (trailing) {
        res.write(trailing);
      }
      res.end();
    } catch (error) {
      if (controller.signal.aborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      const message = error instanceof Error ? error.message : 'Upstream connection failed';
      if (!res.headersSent) {
        res.status(502).json({
          error: 'OPENROUTER_STREAM_ERROR',
          message,
        });
      } else if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: { message } })}\n\n`);
        res.end();
      }
    }
  });

  app.get('/legacy', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(buildLegacySafariHtml());
  });

  app.get('/api/download-ios-project', (_req: Request, res: Response) => {
    const projectRoot = path.resolve(__dirname, 'ios-legacy-ipa');
    if (!fs.existsSync(projectRoot)) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'iOS project directory not found.' });
      return;
    }

    const collectFiles = (dir: string, relBase = ''): Array<{ relPath: string; data: Buffer }> => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      const out: Array<{ relPath: string; data: Buffer }> = [];
      for (const entry of entries) {
        const fullPath = path.resolve(dir, entry.name);
        if (!fullPath.startsWith(projectRoot + path.sep)) continue;
        const relPath = relBase ? `${relBase}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          out.push(...collectFiles(fullPath, relPath));
        } else if (entry.isFile()) {
          out.push({ relPath, data: fs.readFileSync(fullPath) });
        }
      }
      return out;
    };

    const crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      crcTable[n] = c >>> 0;
    }
    const crc32 = (buf: Buffer): number => {
      let c = 0xffffffff;
      for (let i = 0; i < buf.length; i++) {
        c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
      }
      return (c ^ 0xffffffff) >>> 0;
    };

    const files = collectFiles(projectRoot);
    const localParts: Buffer[] = [];
    const centralParts: Buffer[] = [];
    let offset = 0;

    for (const file of files) {
      const nameBuf = Buffer.from(file.relPath, 'utf8');
      const raw = file.data;
      const compressed = zlib.deflateRawSync(raw);
      const crc = crc32(raw);

      const localHeader = Buffer.alloc(30);
      localHeader.writeUInt32LE(0x04034b50, 0);
      localHeader.writeUInt16LE(20, 4);
      localHeader.writeUInt16LE(0x0800, 6);
      localHeader.writeUInt16LE(8, 8);
      localHeader.writeUInt16LE(0, 10);
      localHeader.writeUInt16LE(0, 12);
      localHeader.writeUInt32LE(crc, 14);
      localHeader.writeUInt32LE(compressed.length, 18);
      localHeader.writeUInt32LE(raw.length, 22);
      localHeader.writeUInt16LE(nameBuf.length, 26);
      localHeader.writeUInt16LE(0, 28);

      localParts.push(localHeader, nameBuf, compressed);

      const centralHeader = Buffer.alloc(46);
      centralHeader.writeUInt32LE(0x02014b50, 0);
      centralHeader.writeUInt16LE(20, 4);
      centralHeader.writeUInt16LE(20, 6);
      centralHeader.writeUInt16LE(0x0800, 8);
      centralHeader.writeUInt16LE(8, 10);
      centralHeader.writeUInt16LE(0, 12);
      centralHeader.writeUInt16LE(0, 14);
      centralHeader.writeUInt32LE(crc, 16);
      centralHeader.writeUInt32LE(compressed.length, 20);
      centralHeader.writeUInt32LE(raw.length, 24);
      centralHeader.writeUInt16LE(nameBuf.length, 28);
      centralHeader.writeUInt16LE(0, 30);
      centralHeader.writeUInt16LE(0, 32);
      centralHeader.writeUInt16LE(0, 34);
      centralHeader.writeUInt16LE(0, 36);
      centralHeader.writeUInt32LE(0, 38);
      centralHeader.writeUInt32LE(offset, 42);

      centralParts.push(centralHeader, nameBuf);
      offset += localHeader.length + nameBuf.length + compressed.length;
    }

    const centralDir = Buffer.concat(centralParts);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(0, 4);
    eocd.writeUInt16LE(0, 6);
    eocd.writeUInt16LE(files.length, 8);
    eocd.writeUInt16LE(files.length, 10);
    eocd.writeUInt32LE(centralDir.length, 12);
    eocd.writeUInt32LE(offset, 16);
    eocd.writeUInt16LE(0, 20);

    const zipBuffer = Buffer.concat([...localParts, centralDir, eocd]);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="ChatGPT-Legacy-iPad2-iOS9-OpenRouter-GitHub.zip"'
    );
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.send(zipBuffer);
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.resolve(distDir, 'index.html');
  const isProduction = process.env.NODE_ENV === 'production' && fs.existsSync(distIndex);

  if (isProduction) {
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(distIndex);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ChatGPT for Legacy iOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
