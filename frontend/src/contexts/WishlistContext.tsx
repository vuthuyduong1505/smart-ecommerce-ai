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

  const toggleWishlist = async (productId: string): Promise<boolean> => {
    if (!isAuthenticated) return false;
    if (isInWishlist(productId)) {
      const updated = await wishlistService.removeItem(productId);
      setWishlist(updated);
      return false;
    } else {
      const updated = await wishlistService.addItem(productId);
      setWishlist(updated);
      return true;
    }
  };

  const removeItems = async (productIds: string[]) => {
    const updated = await wishlistService.removeItems(productIds);
    setWishlist(updated);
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
