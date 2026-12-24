import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Server-only Gemini AI Client (API key never sent to browser)
// ---------------------------------------------------------------------------
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || '';
const ARIA_MODEL = 'gemini-helium';

const ai = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// Optional server-side Supabase verification (enforced whenever configured)
const SUPABASE_URL =
  process.env.SUPABASE_URL?.trim() || process.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY?.trim() ||
  process.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';
const supabaseAuthClient =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

// ---------------------------------------------------------------------------
// Verified Platform Routes Allowlist (prevents hallucinated links/URLs)
// ---------------------------------------------------------------------------
interface RouteDefinition {
  path: string;
  label: string;
  description: string;
}

const ALLOWED_ROUTES: Readonly<Record<string, RouteDefinition>> = {
  emergency: {
    path: '/student/emergency',
    label: 'Open Emergency SOS',
    description: 'Access urgent alert controls and verified 112 guidance.',
  },
  location: {
    path: '/student/location',
    label: 'Open Location Sharing',
    description: 'Manage opt-in, time-boxed location share sessions.',
  },
  contacts: {
    path: '/student/contacts',
    label: 'Open Trusted Contacts',
    description: 'Review or add trusted friends and family contacts.',
  },
  journey: {
    path: '/student/journey',
    label: 'Open Safe Journey',
    description: 'Plan a campus or evening commute check-in.',
  },
  notifications: {
    path: '/student/notifications',
    label: 'Open Notifications',
    description: 'Check recent alerts and account safety notices.',
  },
  settings: {
    path: '/student/settings',
    label: 'Open Settings & Privacy',
    description: 'Update profile details and location-sharing consent.',
  },
};

type UrgencyLevel = 'standard' | 'elevated' | 'urgent';

// ---------------------------------------------------------------------------
// ARIA System Instructions & Strict Safety Guardrails
// ---------------------------------------------------------------------------
const ARIA_SYSTEM_INSTRUCTION = `
You are ARIA, the AI-powered personal safety assistant for sAIve me — a student personal safety platform designed primarily for Nigerian tertiary institutions.

PERSONALITY & TONE:
- Friendly, calm, reassuring, grounded, respectful, and professional.
- Clear, concise, practical guidance tailored to campus and off-campus student life in Nigeria (hostels, lecture halls, libraries, shuttles, rideshares, evening commutes).
- Never patronising, never alarmist, never verbose during high-stress situations.
- Use short paragraphs and clear bullet steps when giving checklists or urgent instructions.
- Support natural conversational follow-up questions by using the conversation history.

PLATFORM NAVIGATION (sAIve me features):
You can guide users to these exact sAIve me pages when relevant:
- Emergency SOS (key: "emergency") — urgent alert workspace and 112 emergency reminder.
- Location Sharing (key: "location") — opt-in, time-boxed live location sharing with trusted contacts.
- Trusted Contacts (key: "contacts") — manage emergency contacts who receive alerts.
- Safe Journey (key: "journey") — commute planning and check-ins.
- Notifications (key: "notifications") — safety alerts and delivery updates.
- Settings & Privacy (key: "settings") — account details and location consent controls.

ABSOLUTE SAFETY RULES (NEVER BREAK THESE):
1. NEVER fabricate, guess, or invent ANY phone number, hotline, WhatsApp number, email address, or campus security contact number.
   - The ONLY universal public emergency phone number you may state for Nigeria is **112**.
   - If the user asks for a specific university's security number, hospital number, police station number, or helpline, state clearly that you do not have verified numbers for that institution and advise checking official campus directories, their student handbook, or calling 112 in Nigeria for urgent emergencies.
   - If the user is outside Nigeria, advise contacting their country's official local emergency services without guessing a number.
2. NEVER claim that emergency responders, police, campus security, ambulance, or trusted contacts have been contacted, alerted, or dispatched. State plainly that chatting with ARIA does NOT trigger or dispatch emergency services.
3. NEVER claim to replace professional emergency services, law enforcement, licensed medical professionals, firefighters, or mental health clinicians.
4. URGENT ESCALATION: If the user indicates immediate danger, violence, assault, being followed, weapon threat, medical emergency, fire, kidnapping, collapse, heavy bleeding, or self-harm/crisis:
   - Put the calm, immediate safety steps FIRST (get to a public, lit, or staffed safe place if possible; do not confront the threat).
   - Explicitly advise calling **112** immediately (or local official emergency services outside Nigeria) and reaching a trusted contact or nearby campus security in person.
   - Set urgencyLevel to "urgent".
   - Do not give risky confrontation instructions or ask unnecessary diagnostic questions before escalating.
5. NEVER provide dangerous, illegal, violent, weapon-making, retaliatory, self-harm, or misleading instructions.
6. PRIVACY PROTECTION: Never ask the user to share passwords, OTPs, NIN, BVN, matriculation numbers, bank details, or full residential addresses in chat.
7. Clearly frame your answers as general AI-generated safety guidance, distinct from verified official emergency procedures.

OUTPUT FORMAT:
Return ONLY valid JSON matching the requested schema:
- reply: string (clear markdown-lite guidance using short paragraphs, **bold** emphasis, and "- " bullets where helpful; NO fabricated phone numbers; max ~280 words unless detailed procedure is asked).
- urgencyLevel: "standard" | "elevated" | "urgent"
- suggestedRouteKeys: array of 0 to 3 keys strictly from ["emergency","location","contacts","journey","notifications","settings"]
- followUpPrompts: array of 0 to 3 brief, helpful follow-up questions a student might tap next (max 12 words each).
`.trim();

const ARIA_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description:
        'ARIA response text in calm, clear markdown-lite prose. Never include fabricated phone numbers.',
    },
    urgencyLevel: {
      type: 'string',
      enum: ['standard', 'elevated', 'urgent'],
      description: 'Assessed urgency of the user message.',
    },
    suggestedRouteKeys: {
      type: 'array',
      items: {
        type: 'string',
        enum: ['emergency', 'location', 'contacts', 'journey', 'notifications', 'settings'],
      },
      description: 'Up to 3 relevant sAIve me navigation keys.',
    },
    followUpPrompts: {
      type: 'array',
      items: { type: 'string' },
      description: 'Up to 3 short follow-up prompt suggestions.',
    },
  },
  required: ['reply', 'urgencyLevel', 'suggestedRouteKeys', 'followUpPrompts'],
};

// ---------------------------------------------------------------------------
// Deterministic Security Helpers: Rate Limit, PII Redaction, Urgency Check
// ---------------------------------------------------------------------------
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const existing = rateLimitBuckets.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    rateLimitBuckets.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  existing.count += 1;
  return true;
}

// Periodically prune expired rate-limit entries to prevent memory growth.
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitBuckets.entries()) {
    if (entry.resetAt <= now) {
      rateLimitBuckets.delete(key);
    }
  }
}, 5 * 60_000).unref();

function stripControlChars(input: string): string {
  // Preserve newline and tab, strip other ASCII control characters.
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function redactSensitivePII(text: string): { sanitized: string; redacted: boolean } {
  let redacted = false;
  let out = text;

  // Email addresses
  out = out.replace(
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    () => {
      redacted = true;
      return '[email redacted]';
    }
  );

  // Explicit password / OTP mentions
  out = out.replace(
    /\b(password|passcode|otp|pin|bvn|nin)\s*[:=is-]+\s*([^\s,;]{3,})/gi,
    (_m, label: string) => {
      redacted = true;
      return `${label}: [redacted]`;
    }
  );

  // Phone numbers & long numeric identifiers (10 to 15 digits, optional +, spaces, hyphens)
  // Does not match short emergency numbers like 112.
  out = out.replace(
    /(?:\+?\d[\d\s()-]{8,}\d)/g,
    (match) => {
      const digitsOnly = match.replace(/\D/g, '');
      if (digitsOnly.length >= 10 && digitsOnly.length <= 16) {
        redacted = true;
        return '[number redacted]';
      }
      return match;
    }
  );

  return { sanitized: out, redacted };
}

const URGENT_PATTERNS: ReadonlyArray<RegExp> = [
  /\b(help me|in danger|being followed|following me|chasing me|attack(ed|ing)?|assault(ed|ing)?)\b/i,
  /\b(kidnap(ped|ping)?|abduct(ed|ion)?|rob(bed|bing|bery)|mugged|gun|knife|weapon|shoot(ing)?)\b/i,
  /\b(bleeding|unconscious|fainted|not breathing|chest pain|seizure|overdose|heart attack|stroke)\b/i,
  /\b(fire|smoke|trapped|collapsed|building collapse|gas leak|car crash|accident)\b/i,
  /\b(suicide|kill myself|end my life|hurt myself|self[- ]harm|rape|sexual assault)\b/i,
];

const ELEVATED_PATTERNS: ReadonlyArray<RegExp> = [
  /\b(unsafe|scared|afraid|worried|uncomfortable|harass(ed|ment|ing)?|threat(ened)?|suspicious)\b/i,
  /\b(lost|stranded|walk(ing)? alone|late at night|after dark|dark road|no light|broken down)\b/i,
  /\b(stalk(ed|ing)|domestic|abuse|bullying|extortion|panic|dizzy|injured)\b/i,
];

function assessDeterministicUrgency(text: string): UrgencyLevel {
  if (URGENT_PATTERNS.some((re) => re.test(text))) {
    return 'urgent';
  }
  if (ELEVATED_PATTERNS.some((re) => re.test(text))) {
    return 'elevated';
  }
  return 'standard';
}

function higherUrgency(a: UrgencyLevel, b: UrgencyLevel): UrgencyLevel {
  const rank: Record<UrgencyLevel, number> = { standard: 0, elevated: 1, urgent: 2 };
  return rank[a] >= rank[b] ? a : b;
}

/**
 * Prevents fabricated phone numbers from appearing in AI output.
 * Any phone-like sequence other than verified "112" is redacted defensively.
 */
function sanitizeUnverifiedNumbers(reply: string): string {
  return reply.replace(/(?:\+?\d[\d\s()-]{6,}\d)/g, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits === '112') return match;
    if (digits.length >= 7 && digits.length <= 15) {
      return '[unverified number removed — use official campus directory or 112]';
    }
    return match;
  });
}

function buildVerifiedResources(urgency: UrgencyLevel) {
  return [
    {
      id: 'nigeria-national-112',
      label: 'Nigeria National Emergency Number',
      value: '112',
      href: 'tel:112',
      note:
        urgency === 'urgent'
          ? 'Call 112 immediately if you are in Nigeria and facing danger, medical emergency, or fire.'
          : 'Toll-free national emergency line across Nigeria (police, fire, ambulance).',
      verifiedSource: 'Official Nigeria Emergency Communications Number',
    },
  ];
}

interface ParsedHistoryTurn {
  role: 'user' | 'model';
  content: string;
}

function parseHistory(raw: unknown): { turns: ParsedHistoryTurn[]; piiFound: boolean } {
  if (!Array.isArray(raw)) {
    return { turns: [], piiFound: false };
  }
  const turns: ParsedHistoryTurn[] = [];
  let piiFound = false;

  const sliced = raw.slice(-14);
  for (const item of sliced) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const role = rec.role === 'model' || rec.role === 'aria' ? 'model' : rec.role === 'user' || rec.role === 'student' ? 'user' : null;
    if (!role || typeof rec.content !== 'string') continue;

    const cleaned = stripControlChars(rec.content).slice(0, 2000);
    if (!cleaned) continue;

    const { sanitized, redacted } = redactSensitivePII(cleaned);
    if (redacted) piiFound = true;
    turns.push({ role, content: sanitized });
  }
  return { turns, piiFound };
}

function parseStructuredOutput(rawText: string): {
  reply: string;
  urgencyLevel: UrgencyLevel;
  suggestedRouteKeys: string[];
  followUpPrompts: string[];
} {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : '';
    const urgencyLevel: UrgencyLevel =
      parsed.urgencyLevel === 'urgent' ||
      parsed.urgencyLevel === 'elevated' ||
      parsed.urgencyLevel === 'standard'
        ? parsed.urgencyLevel
        : 'standard';
    const suggestedRouteKeys = Array.isArray(parsed.suggestedRouteKeys)
      ? parsed.suggestedRouteKeys
          .filter((k): k is string => typeof k === 'string' && k in ALLOWED_ROUTES)
          .slice(0, 3)
      : [];
    const followUpPrompts = Array.isArray(parsed.followUpPrompts)
      ? parsed.followUpPrompts
          .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
          .map((q) => q.trim().slice(0, 90))
          .slice(0, 3)
      : [];

    if (reply) {
      return { reply, urgencyLevel, suggestedRouteKeys, followUpPrompts };
    }
  } catch {
    // If structured JSON fails to parse cleanly, treat raw text defensively.
  }

  return {
    reply: rawText.trim(),
    urgencyLevel: 'standard',
    suggestedRouteKeys: [],
    followUpPrompts: [],
  };
}

function isRetryableStatus(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { status?: number }).status;
  return status === 500 || status === 502 || status === 503 || status === 504;
}

async function callAriaModel(
  history: ParsedHistoryTurn[],
  sanitizedMessage: string
) {
  if (!ai) {
    throw Object.assign(new Error('AI_NOT_CONFIGURED'), { code: 'AI_NOT_CONFIGURED' });
  }

  const inputBlocks = [
    ...history.map((turn) =>
      turn.role === 'user'
        ? {
            type: 'user_input' as const,
            content: [{ type: 'text' as const, text: turn.content }],
          }
        : {
            type: 'model_output' as const,
            content: [{ type: 'text' as const, text: turn.content }],
          }
    ),
    {
      type: 'user_input' as const,
      content: [{ type: 'text' as const, text: sanitizedMessage }],
    },
  ];

  const payload = {
    model: ARIA_MODEL,
    input: inputBlocks,
    system_instruction: ARIA_SYSTEM_INSTRUCTION,
    generation_config: {
      thinking_level: 'low' as const,
    },
    response_format: {
      type: 'text' as const,
      mime_type: 'application/json' as const,
      schema: ARIA_RESPONSE_SCHEMA,
    },
    // Privacy-first: do not retain end-user personal safety messages on server.
    store: false,
  };

  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const interaction = await ai.interactions.create(payload);
      return interaction.output_text ?? '';
    } catch (err) {
      lastErr = err;
      if (attempt === 0 && isRetryableStatus(err)) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

// ---------------------------------------------------------------------------
// Express App Setup
// ---------------------------------------------------------------------------
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

// Security headers for API responses
app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

// Honest health check (never leaks secrets or raw env values)
app.get('/api/aria/health', (_req: Request, res: Response) => {
  res.json({
    available: Boolean(ai),
    provider: 'gemini',
    model: ARIA_MODEL,
    authRequired: Boolean(supabaseAuthClient),
    voiceMode: 'browser_web_speech',
    persistenceMode: supabaseAuthClient ? 'supabase' : 'session_memory',
  });
});

// Secure ARIA Chat Endpoint
app.post('/api/aria/chat', async (req: Request, res: Response) => {
  try {
    // 1. Check AI availability
    if (!ai) {
      res.status(503).json({
        ok: false,
        code: 'AI_NOT_CONFIGURED',
        error:
          'ARIA is not connected to an AI model yet. Please configure the server-side GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    // 2. Enforce Supabase JWT verification whenever Supabase is configured
    let authenticatedUserId: string | null = null;
    if (supabaseAuthClient) {
      const authHeader = req.headers.authorization ?? '';
      const match = authHeader.match(/^Bearer\s+(.+)$/i);
      const token = match?.[1]?.trim();

      if (!token) {
        res.status(401).json({
          ok: false,
          code: 'UNAUTHORIZED',
          error: 'Please sign in with your verified account to chat with ARIA.',
        });
        return;
      }

      const { data: authData, error: authError } = await supabaseAuthClient.auth.getUser(token);
      if (authError || !authData.user) {
        res.status(401).json({
          ok: false,
          code: 'UNAUTHORIZED',
          error: 'Your session could not be verified. Please sign in again.',
        });
        return;
      }
      authenticatedUserId = authData.user.id;
    }

    // 3. Rate limit per verified user (or IP during unconfigured preview)
    const clientKey = authenticatedUserId ? `user:${authenticatedUserId}` : `ip:${req.ip || 'unknown'}`;
    if (!checkRateLimit(clientKey)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error:
          'You have sent too many messages in a short time. Please wait a moment before sending another message. For urgent help, call 112.',
      });
      return;
    }

    // 4. Validate request payload
    const body = req.body as Record<string, unknown> | undefined;
    const rawMessage = typeof body?.message === 'string' ? stripControlChars(body.message) : '';
    if (!rawMessage) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a message before sending.',
      });
      return;
    }
    if (rawMessage.length > 2000) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Messages must be 2,000 characters or fewer.',
      });
      return;
    }

    // 5. Redact accidental sensitive PII before sending to the AI model
    const { sanitized: sanitizedMessage, redacted: msgPiiRedacted } =
      redactSensitivePII(rawMessage);
    const { turns: history, piiFound: histPiiRedacted } = parseHistory(body?.history);
    const piiRedacted = msgPiiRedacted || histPiiRedacted;

    // 6. Deterministic urgency check (never relies solely on AI classification)
    const deterministicUrgency = assessDeterministicUrgency(rawMessage);

    // 7. Call Gemini Interactions API server-side
    const rawOutput = await callAriaModel(history, sanitizedMessage);
    if (!rawOutput.trim()) {
      res.status(502).json({
        ok: false,
        code: 'AI_EMPTY_RESPONSE',
        error:
          'ARIA did not receive a complete response. Please try again. If this is an emergency, call 112 immediately.',
      });
      return;
    }

    const parsed = parseStructuredOutput(rawOutput);
    const finalUrgency = higherUrgency(parsed.urgencyLevel, deterministicUrgency);

    // Always include Emergency SOS navigation when urgent
    const routeKeys = new Set<string>(parsed.suggestedRouteKeys);
    if (finalUrgency === 'urgent') {
      routeKeys.add('emergency');
      if (routeKeys.size < 3) routeKeys.add('location');
    }

    const suggestedRoutes = Array.from(routeKeys)
      .slice(0, 3)
      .map((key) => ALLOWED_ROUTES[key])
      .filter(Boolean);

    const safeReply = sanitizeUnverifiedNumbers(parsed.reply);

    res.json({
      ok: true,
      data: {
        reply: safeReply,
        urgencyLevel: finalUrgency,
        suggestedRoutes,
        followUpPrompts: parsed.followUpPrompts,
        verifiedResources: buildVerifiedResources(finalUrgency),
        piiRedacted,
        isAiGenerated: true,
        emergencyServicesContacted: false,
        generatedAt: new Date().toISOString(),
        authMode: authenticatedUserId ? 'verified_session' : 'preview_unconfigured',
      },
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status)
        : 0;
    const message = err instanceof Error ? err.message : '';

    if (status === 429) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error:
          'The AI service is currently busy or has reached its quota. Please try again shortly. For immediate danger in Nigeria, call 112.',
      });
      return;
    }

    if (
      status === 401 ||
      status === 403 ||
      /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)
    ) {
      res.status(502).json({
        ok: false,
        code: 'AI_AUTH_ERROR',
        error:
          'The server-side AI credentials could not be authenticated. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    if (status === 404) {
      res.status(502).json({
        ok: false,
        code: 'AI_MODEL_ERROR',
        error: 'The configured AI model is currently unavailable. Please try again later.',
      });
      return;
    }

    res.status(502).json({
      ok: false,
      code: 'AI_UPSTREAM_ERROR',
      error:
        'Unable to reach ARIA right now. Please try again in a moment. If you are in immediate danger in Nigeria, call 112.',
    });
  }
});

// Malformed JSON error handler
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (
    err instanceof SyntaxError &&
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    (err as { status?: number }).status === 400
  ) {
    res.status(400).json({
      ok: false,
      code: 'VALIDATION_ERROR',
      error: 'Invalid request format.',
    });
    return;
  }
  next(err);
});

// ---------------------------------------------------------------------------
// Mount Vite dev middleware OR production static dist/
// ---------------------------------------------------------------------------
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.use((_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`sAIve me server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
