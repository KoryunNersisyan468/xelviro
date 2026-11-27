import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { POST as aiGeneratePost } from '@/app/api/ai/generate/route';
import { POST as contactPost } from '@/app/api/contact/route';
import { AIProviderError, getAIProvider } from '@/lib/ai/provider';

describe('API Validation & Error Handling', () => {
  it('rejects malformed or undersized AI prompts with HTTP 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'localhost:3000', origin: 'http://localhost:3000' },
      body: JSON.stringify({
        moduleSlug: 'ai-writing-assistant',
        prompt: 'ab',
        tone: 'professional',
        length: 'short',
        outputLanguage: 'en',
      }),
    });
    const res = await aiGeneratePost(req);
    expect(res.status).toBe(400);
    const data = (await res.json()) as { error?: string };
    expect(data.error).toBeTruthy();
  });

  it('rejects unknown AI module slugs with HTTP 404', async () => {
    const req = new NextRequest('http://localhost:3000/api/ai/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'localhost:3000', origin: 'http://localhost:3000' },
      body: JSON.stringify({
        moduleSlug: 'nonexistent-module',
        prompt: 'Draft a clear summary of modern TypeScript tooling.',
        tone: 'professional',
        length: 'short',
        outputLanguage: 'en',
      }),
    });
    const res = await aiGeneratePost(req);
    expect(res.status).toBe(404);
  });

  it('throws structured MISSING_KEY error when GEMINI_API_KEY is absent', async () => {
    const prev = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = '';
    try {
      const provider = getAIProvider();
      expect(provider.isConfigured()).toBe(false);
      await expect(
        provider.generate({
          systemInstruction: 'Be concise.',
          userPrompt: 'Hello world test prompt.',
        })
      ).rejects.toMatchObject({
        status: 503,
        code: 'MISSING_KEY',
      } satisfies Partial<AIProviderError>);
    } finally {
      process.env.GEMINI_API_KEY = prev;
    }
  });

  it('rejects cross-origin requests on contact endpoint with HTTP 403', async () => {
    const req = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'localhost:3000', origin: 'https://evil.example' },
      body: JSON.stringify({
        name: 'Tester',
        email: 'tester@example.com',
        subject: 'Hello',
        message: 'Testing origin validation.',
      }),
    });
    const res = await contactPost(req);
    expect(res.status).toBe(403);
  });

  it('validates contact form payload before writing store', async () => {
    const req = new NextRequest('http://localhost:3000/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', host: 'localhost:3000', origin: 'http://localhost:3000' },
      body: JSON.stringify({
        name: 'A',
        email: 'not-an-email',
        subject: 'x',
        message: 'short',
      }),
    });
    const res = await contactPost(req);
    expect(res.status).toBe(400);
  });
});
