import { apiClient } from './api/client';
import type { Product } from '../types/product';

export interface AiChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiSuggestedProduct {
  id: string;
  slug: string;
  name: string;
  brandName?: string;
  salePrice: number;
  thumbnailUrl?: string;
}

export interface AiChatResponse {
  reply: string;
  suggestedProducts: AiSuggestedProduct[];
}

export const aiService = {
  async chat(message: string, history: AiChatTurn[] = []): Promise<AiChatResponse> {
    const res = await apiClient.post<AiChatResponse>('/ai/chat', { message, history }, { timeout: 30000 });
    return res.data;
  },

  async smartSearch(query: string, limit = 12): Promise<{ products: Product[]; total: number }> {
    const res = await apiClient.post<{ products: Product[]; total: number }>('/ai/search', { query, limit });
    return res.data;
  },

  async getRecommendations(limit = 5): Promise<{ products: Product[]; strategy: string }> {
    const res = await apiClient.get<{ products: Product[]; strategy: string }>(`/ai/recommendations?limit=${limit}`);
    return res.data;
  },
};
