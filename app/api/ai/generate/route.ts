import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { getAIModuleBySlug } from '@/lib/ai/modules';
import { AIProviderError, getAIProvider } from '@/lib/ai/provider';
import { getCurrentStoredUser } from '@/lib/server/auth';
import { checkRateLimit, getClientIp, isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore, readStore } from '@/lib/server/store';

import { LOCALES } from '@/lib/i18n/config';

const aiRequestSchema = z.object({
  moduleSlug: z.string().trim().min(1).max(80),
  prompt: z.string().trim().min(3).max(12000),
  tone: z.enum(['professional', 'concise', 'technical', 'friendly', 'academic', 'persuasive']).default('professional'),
  length: z.enum(['short', 'medium', 'detailed']).default('medium'),
  outputLanguage: z.enum(LOCALES).default('en'),
  context: z.string().trim().max(2000).optional(),
});

const LANGUAGE_LABELS = {
  en: 'English',
  ru: 'Russian',
  hy: 'Armenian',
  es: 'Spanish',
  'zh-CN': 'Simplified Chinese',
  hi: 'Hindi',
  ar: 'Arabic',
  fr: 'French',
  de: 'German',
  pt: 'Portuguese',
  ja: 'Japanese',
  ko: 'Korean',
  it: 'Italian',
} as const;

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const store = await readStore();
  if (store.platformConfig.maintenanceMode) {
    return NextResponse.json({ error: 'AI Studio is temporarily in maintenance mode.' }, { status: 503 });
  }

  const user = await getCurrentStoredUser();
  const ip = getClientIp(request);
  const rateLimitKey = user ? `ai:user:${user.id}` : `ai:ip:${ip}`;
  const limit = store.platformConfig.aiRateLimitPerMinute || 15;
  const rl = checkRateLimit(rateLimitKey, limit, 60_000);

  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: 'Rate limit reached. Please wait before submitting another AI request.',
        remaining: 0,
        limit: rl.limit,
        resetInSeconds: rl.resetInSeconds,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = aiRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed. Prompt must be between 3 and 12,000 characters.' },
      { status: 400 }
    );
  }

  if (parsed.data.prompt.length > store.platformConfig.aiMaxInputChars) {
    return NextResponse.json(
      { error: `Prompt exceeds maximum allowed ${store.platformConfig.aiMaxInputChars} characters.` },
      { status: 413 }
    );
  }

  const aiModule = getAIModuleBySlug(parsed.data.moduleSlug);
  if (!aiModule) {
    return NextResponse.json({ error: 'Unknown AI module.' }, { status: 404 });
  }

  const provider = getAIProvider();
  const targetLang = LANGUAGE_LABELS[parsed.data.outputLanguage];

  const systemInstruction = `${aiModule.systemPrompt}
Always respond in ${targetLang}.
Requested tone: ${parsed.data.tone}.
Requested length: ${parsed.data.length}.
Do not invent fabricated statistics or citations.`;

  const combinedUserPrompt = parsed.data.context
    ? `Context / Constraints:\n${parsed.data.context}\n\nPrimary Input:\n${parsed.data.prompt}`
    : parsed.data.prompt;

  try {
    const result = await provider.generate({
      systemInstruction,
      userPrompt: combinedUserPrompt,
    });

    await mutateStore((s) => {
      s.aiLogs.push({
        id: crypto.randomUUID(),
        userId: user?.id ?? null,
        moduleSlug: aiModule.slug,
        provider: result.provider,
        model: result.model,
        locale: parsed.data.outputLanguage,
        promptChars: parsed.data.prompt.length,
        status: 'success',
        createdAt: new Date().toISOString(),
      });
      if (user) {
        s.usageHistory.push({
          id: crypto.randomUUID(),
          userId: user.id,
          kind: 'ai',
          slug: aiModule.slug,
          locale: parsed.data.outputLanguage,
          createdAt: new Date().toISOString(),
        });
      }
      if (s.aiLogs.length > 5000) {
        s.aiLogs = s.aiLogs.slice(-4000);
      }
    });

    return NextResponse.json({
      output: result.text,
      provider: result.provider,
      model: result.model,
      remaining: rl.remaining,
      limit: rl.limit,
    });
  } catch (err: unknown) {
    const status = err instanceof AIProviderError ? err.status : 500;
    const code = err instanceof AIProviderError ? err.code : 'UPSTREAM_ERROR';
    const message = err instanceof Error ? err.message : 'AI request failed.';

    await mutateStore((s) => {
      s.aiLogs.push({
        id: crypto.randomUUID(),
        userId: user?.id ?? null,
        moduleSlug: aiModule.slug,
        provider: provider.id,
        model: 'gemini-4-hydrogen',
        locale: parsed.data.outputLanguage,
        promptChars: parsed.data.prompt.length,
        status: 'error',
        errorCode: code,
        createdAt: new Date().toISOString(),
      });
      s.errorLogs.push({
        id: crypto.randomUUID(),
        source: `ai:${aiModule.slug}`,
        message: `${code}: ${message}`,
        createdAt: new Date().toISOString(),
      });
      if (s.errorLogs.length > 500) {
        s.errorLogs = s.errorLogs.slice(-300);
      }
    });

    return NextResponse.json(
      {
        error: message,
        code,
        remaining: rl.remaining,
        limit: rl.limit,
      },
      { status }
    );
  }
}
