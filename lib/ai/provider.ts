import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface AIGenerationInput {
  systemInstruction: string;
  userPrompt: string;
  model?: string;
}

export interface AIGenerationResult {
  text: string;
  provider: string;
  model: string;
}

export interface AIProvider {
  readonly id: string;
  isConfigured(): boolean;
  generate(input: AIGenerationInput): Promise<AIGenerationResult>;
}

export class AIProviderError extends Error {
  readonly status: number;
  readonly code: 'MISSING_KEY' | 'RATE_LIMITED' | 'INVALID_KEY' | 'MODEL_UNAVAILABLE' | 'UPSTREAM_ERROR';

  constructor(
    message: string,
    status: number,
    code: 'MISSING_KEY' | 'RATE_LIMITED' | 'INVALID_KEY' | 'MODEL_UNAVAILABLE' | 'UPSTREAM_ERROR'
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

class GeminiServerProvider implements AIProvider {
  readonly id = 'gemini';
  private readonly defaultModel = 'gemini-4-hydrogen';

  isConfigured(): boolean {
    const key = process.env.GEMINI_API_KEY;
    return Boolean(key && key !== 'MY_GEMINI_API_KEY' && key.trim().length > 8);
  }

  async generate(input: AIGenerationInput): Promise<AIGenerationResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length <= 8) {
      throw new AIProviderError(
        'Server Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets or server environment.',
        503,
        'MISSING_KEY'
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const model = input.model ?? this.defaultModel;

    try {
      const response = await ai.models.generateContent({
        model,
        contents: input.userPrompt,
        config: {
          systemInstruction: input.systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new AIProviderError('The AI model returned an empty response.', 502, 'UPSTREAM_ERROR');
      }

      return {
        text,
        provider: this.id,
        model,
      };
    } catch (err: unknown) {
      if (err instanceof AIProviderError) throw err;
      const message = err instanceof Error ? err.message : String(err);
      const lower = message.toLowerCase();

      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        throw new AIProviderError(
          'AI provider quota or rate limit reached. Please wait a moment and try again.',
          429,
          'RATE_LIMITED'
        );
      }
      if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
        throw new AIProviderError(
          'Gemini API key was rejected by the upstream service. Verify GEMINI_API_KEY in Settings > Secrets.',
          502,
          'INVALID_KEY'
        );
      }
      if (lower.includes('404') || lower.includes('not_found')) {
        throw new AIProviderError('Requested AI model is currently unavailable.', 503, 'MODEL_UNAVAILABLE');
      }

      throw new AIProviderError('Upstream AI provider failed to complete the request.', 502, 'UPSTREAM_ERROR');
    }
  }
}

export function getAIProvider(): AIProvider {
  return new GeminiServerProvider();
}
