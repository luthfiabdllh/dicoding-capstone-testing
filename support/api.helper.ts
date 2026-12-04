import { APIRequestContext, expect } from '@playwright/test';
import { env } from './env';

export interface BackendHealth {
  success: boolean;
  data: {
    status: string;
    integrations?: Record<string, { status: string }>;
  };
}

export interface AiHealth {
  status: string;
  version: string;
  chatbot_enabled?: boolean;
  sentiment_ready?: boolean;
  sentiment_model_version?: string | null;
}

export class ApiHelper {
  constructor(private readonly request: APIRequestContext) {}

  async checkBackendHealth(): Promise<BackendHealth> {
    const res = await this.request.get(`${env.apiBaseUrl}/api/v1/health`);
    expect(res.ok(), `Backend health gagal: HTTP ${res.status()}`).toBeTruthy();
    return (await res.json()) as BackendHealth;
  }

  async checkAiHealth(): Promise<AiHealth> {
    const res = await this.request.get(`${env.aiBaseUrl}/health`);
    expect(res.ok(), `AI health gagal: HTTP ${res.status()}`).toBeTruthy();
    return (await res.json()) as AiHealth;
  }

  async callSentimentWithoutValidToken(token?: string) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token !== undefined) headers['X-Service-Token'] = token;
    return this.request.post(`${env.aiBaseUrl}/v1/internal/sentiment/predict`, {
      headers,
      data: { text: 'Makanannya enak banget!' },
    });
  }

  async submitPublicReviewApi(
    orderToken: string,
    payload: { rating: number; tags?: string[]; comment?: string },
  ) {
    return this.request.post(
      `${env.tenantBaseUrl}/api/v1/public/orders/${encodeURIComponent(orderToken)}/review`,
      { data: payload },
    );
  }
}
