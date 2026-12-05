import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService, type WishlistResponse } from '../services/wishlistService';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlist: WishlistResponse | null;
  wishlistCount: number;
  loading: boolean;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<boolean>;
  removeItems: (productIds: string[]) => Promise<void>;
  moveToCart: (productIds: string[]) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist(null);
      return;
    }
    try {
      setLoading(true);
      const data = await wishlistService.getWishlist();
      setWishlist(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isInWishlist = useCallback(
    (productId: string) => {
      if (!wishlist) return false;
      return wishlist.items.some((it) => it.product.id === productId);
    },
    [wishlist]
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    if (!isAuthenticated) return false;
    if (isInWishlist(productId)) {
      const updated = await wishlistService.removeItem(productId);
      setWishlist(updated);
      showToast('Đã xóa sản phẩm khỏi danh sách yêu thích');
      return false;
    } else {
      const updated = await wishlistService.addItem(productId);
      setWishlist(updated);
      showToast('Đã thêm sản phẩm vào danh sách yêu thích');
      return true;
    }
  };

  const removeItems = async (productIds: string[]) => {
    const updated = await wishlistService.removeItems(productIds);
    setWishlist(updated);
    showToast('Đã xóa các sản phẩm đã chọn khỏi yêu thích');
  };

  const moveToCart = async (productIds: string[]) => {
    const updated = await wishlistService.moveToCart(productIds);
    setWishlist(updated);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist?.totalItems || 0,
        loading,
        isInWishlist,
        toggleWishlist,
        removeItems,
        moveToCart,
        refreshWishlist,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#0D3B2E] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 border border-emerald-800 text-xs font-semibold whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-[#DCE8D8] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </WishlistContext.Provider>
  );
};

export const useWishlist = (): WishlistContextType => {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
};
