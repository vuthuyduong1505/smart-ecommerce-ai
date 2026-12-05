import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService';
import type { CartResponse } from '../types/cart';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartResponse | null;
  cartCount: number;
  loading: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number, variantSku?: string, variantLabel?: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  removeItems: (productIds: string[]) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId: string, quantity = 1, variantSku?: string, variantLabel?: string) => {
    setLoading(true);
    try {
      const updatedCart = await cartService.addToCart({ productId, quantity, variantSku, variantLabel });
      setCart(updatedCart);
      showToast('Đã thêm sản phẩm vào giỏ hàng');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    setLoading(true);
    try {
      const updatedCart = await cartService.updateCartItem(productId, { quantity });
      setCart(updatedCart);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (productId: string) => {
    setLoading(true);
    try {
      const updatedCart = await cartService.removeCartItem(productId);
      setCart(updatedCart);
      showToast('Đã xóa sản phẩm khỏi giỏ hàng');
    } finally {
      setLoading(false);
    }
  };

  const removeItems = async (productIds: string[]) => {
    setLoading(true);
    try {
      const updatedCart = await cartService.removeCartItems(productIds);
      setCart(updatedCart);
      showToast('Đã xóa các sản phẩm đã chọn khỏi giỏ hàng');
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      const updatedCart = await cartService.clearCart();
      setCart(updatedCart);
      showToast('Đã xóa toàn bộ giỏ hàng');
    } finally {
      setLoading(false);
    }
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const cartCount = cart ? cart.totalQuantity : 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        loading,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        removeItems,
        clearCart,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#0D3B2E] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 border border-emerald-800 text-xs font-semibold whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#DCE8D8] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
