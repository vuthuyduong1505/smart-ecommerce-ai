import { apiClient } from './api/client';
import type { ApiResponse } from '../types/api';
import type { Product } from '../types/product';

export interface WishlistItemDto {
  product: Product;
  addedAt: string;
}

export interface WishlistResponse {
  items: WishlistItemDto[];
  totalItems: number;
}

export const wishlistService = {
  async getWishlist(): Promise<WishlistResponse> {
    const res = await apiClient.get<ApiResponse<WishlistResponse>>('/wishlist');
    return res.data.data;
  },

  async addItem(productId: string): Promise<WishlistResponse> {
    const res = await apiClient.post<ApiResponse<WishlistResponse>>(`/wishlist/items/${productId}`);
    return res.data.data;
  },

  async removeItem(productId: string): Promise<WishlistResponse> {
    const res = await apiClient.delete<ApiResponse<WishlistResponse>>(`/wishlist/items/${productId}`);
    return res.data.data;
  },

  async removeItems(productIds: string[]): Promise<WishlistResponse> {
    const res = await apiClient.delete<ApiResponse<WishlistResponse>>('/wishlist/items', { data: productIds });
    return res.data.data;
  },

  async moveToCart(productIds: string[]): Promise<WishlistResponse> {
    const res = await apiClient.post<ApiResponse<WishlistResponse>>('/wishlist/move-to-cart', productIds);
    return res.data.data;
  },
};
