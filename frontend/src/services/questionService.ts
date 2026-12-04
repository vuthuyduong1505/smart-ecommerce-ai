import { apiClient } from './api/client';
import type { ApiResponse, PageResponse } from '../types/api';

export interface QuestionAnswer {
  id: string;
  userId: string;
  userFullName: string;
  isAdmin: boolean;
  content: string;
  createdAt: string;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  userId: string;
  userFullName: string;
  content: string;
  answers: QuestionAnswer[];
  status: string;
  createdAt: string;
}

export const questionService = {
  async getProductQuestions(productId: string, page = 0, size = 10): Promise<PageResponse<ProductQuestion>> {
    const res = await apiClient.get<ApiResponse<PageResponse<ProductQuestion>>>(
      `/products/${productId}/questions`,
      { params: { page, size } }
    );
    return res.data.data;
  },

  async askQuestion(productId: string, content: string): Promise<ProductQuestion> {
    const res = await apiClient.post<ApiResponse<ProductQuestion>>(
      `/products/${productId}/questions`,
      { content }
    );
    return res.data.data;
  },

  async getAdminQuestions(page = 0, size = 15): Promise<PageResponse<ProductQuestion>> {
    const res = await apiClient.get<ApiResponse<PageResponse<ProductQuestion>>>('/admin/questions', {
      params: { page, size },
    });
    return res.data.data;
  },

  async answerQuestion(questionId: string, content: string): Promise<ProductQuestion> {
    const res = await apiClient.post<ApiResponse<ProductQuestion>>(
      `/admin/questions/${questionId}/answer`,
      { content }
    );
    return res.data.data;
  },

  async deleteQuestion(questionId: string): Promise<void> {
    await apiClient.delete(`/admin/questions/${questionId}`);
  },
};
