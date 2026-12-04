import { apiClient } from './api/client';
import type { ApiResponse } from '../types/api';
import type { Product } from '../types/product';
import type { Category } from '../types/category';
import type { Brand } from '../types/brand';

export interface AdminDashboardSummary {
  totalProducts: number;
  inStockProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  inactiveProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalUsers: number;
  totalRevenue: number;
}

export const adminService = {
  async getDashboardSummary(): Promise<AdminDashboardSummary> {
    const res = await apiClient.get<ApiResponse<AdminDashboardSummary>>('/admin/dashboard/summary');
    return res.data.data;
  },

  async createProduct(payload: Record<string, unknown>): Promise<Product> {
    const res = await apiClient.post<ApiResponse<Product>>('/products', payload);
    return res.data.data;
  },

  async updateProduct(id: string, payload: Record<string, unknown>): Promise<Product> {
    const res = await apiClient.put<ApiResponse<Product>>(`/products/${id}`, payload);
    return res.data.data;
  },

  async deleteProduct(id: string): Promise<void> {
    await apiClient.delete(`/products/${id}`);
  },

  async updateProductStatus(id: string, status: string): Promise<Product> {
    const res = await apiClient.patch<ApiResponse<Product>>(`/products/${id}/status`, { status });
    return res.data.data;
  },

  async createCategory(payload: Record<string, unknown>): Promise<Category> {
    const res = await apiClient.post<ApiResponse<Category>>('/categories', payload);
    return res.data.data;
  },

  async updateCategory(id: string, payload: Record<string, unknown>): Promise<Category> {
    const res = await apiClient.put<ApiResponse<Category>>(`/categories/${id}`, payload);
    return res.data.data;
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete(`/categories/${id}`);
  },

  async createBrand(payload: Record<string, unknown>): Promise<Brand> {
    const res = await apiClient.post<ApiResponse<Brand>>('/brands', payload);
    return res.data.data;
  },

  async updateBrand(id: string, payload: Record<string, unknown>): Promise<Brand> {
    const res = await apiClient.put<ApiResponse<Brand>>(`/brands/${id}`, payload);
    return res.data.data;
  },

  async deleteBrand(id: string): Promise<void> {
    await apiClient.delete(`/brands/${id}`);
  },
};
