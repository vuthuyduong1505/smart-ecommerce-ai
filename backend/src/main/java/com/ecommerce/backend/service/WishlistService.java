package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.cart.AddToCartRequest;
import com.ecommerce.backend.dto.product.ProductResponse;
import com.ecommerce.backend.dto.wishlist.WishlistResponse;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.model.Product;
import com.ecommerce.backend.model.Wishlist;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.repository.WishlistRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;

    public WishlistService(WishlistRepository wishlistRepository,
                           ProductRepository productRepository,
                           CartService cartService) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.cartService = cartService;
    }

    public WishlistResponse getWishlist(String userId) {
        Wishlist wishlist = getOrCreateWishlist(userId);
        return enrichWishlist(wishlist);
    }

    public WishlistResponse addItem(String userId, String productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Sản phẩm không tồn tại: " + productId));

        Wishlist wishlist = getOrCreateWishlist(userId);
        boolean exists = wishlist.getItems().stream()
                .anyMatch(item -> item.getProductId().equals(product.getId()));
        if (!exists) {
            wishlist.getItems().add(0, new Wishlist.WishlistItem(product.getId()));
            wishlist.setUpdatedAt(Instant.now());
            wishlist = wishlistRepository.save(wishlist);
        }
        return enrichWishlist(wishlist);
    }

    public WishlistResponse removeItem(String userId, String productId) {
        Wishlist wishlist = getOrCreateWishlist(userId);
        boolean removed = wishlist.getItems().removeIf(item -> item.getProductId().equals(productId));
        if (removed) {
            wishlist.setUpdatedAt(Instant.now());
            wishlist = wishlistRepository.save(wishlist);
        }
        return enrichWishlist(wishlist);
    }

    public WishlistResponse removeItems(String userId, List<String> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return getWishlist(userId);
        }
        Wishlist wishlist = getOrCreateWishlist(userId);
        boolean removed = wishlist.getItems().removeIf(item -> productIds.contains(item.getProductId()));
        if (removed) {
            wishlist.setUpdatedAt(Instant.now());
            wishlist = wishlistRepository.save(wishlist);
        }
        return enrichWishlist(wishlist);
    }

    public WishlistResponse moveToCart(String userId, List<String> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return getWishlist(userId);
        }
        Wishlist wishlist = getOrCreateWishlist(userId);
        List<String> movedIds = new ArrayList<>();
        for (String productId : productIds) {
            try {
                cartService.addToCart(userId, new AddToCartRequest(productId, 1));
                movedIds.add(productId);
            } catch (Exception ignored) {
                // Giữ lại trong wishlist nếu hết hàng hoặc đạt giới hạn giỏ hàng
            }
        }
        if (!movedIds.isEmpty()) {
            wishlist.getItems().removeIf(item -> movedIds.contains(item.getProductId()));
            wishlist.setUpdatedAt(Instant.now());
            wishlist = wishlistRepository.save(wishlist);
        }
        return enrichWishlist(wishlist);
    }

    public long getWishlistCount(String userId) {
        return wishlistRepository.findByUserId(userId)
                .map(w -> (long) w.getItems().size())
                .orElse(0L);
    }

    private Wishlist getOrCreateWishlist(String userId) {
        return wishlistRepository.findByUserId(userId)
                .orElseGet(() -> wishlistRepository.save(new Wishlist(userId)));
    }

    private WishlistResponse enrichWishlist(Wishlist wishlist) {
        WishlistResponse response = new WishlistResponse();
        List<WishlistResponse.WishlistItemDto> dtos = new ArrayList<>();
        for (Wishlist.WishlistItem item : wishlist.getItems()) {
            Optional<Product> productOpt = productRepository.findById(item.getProductId());
            if (productOpt.isPresent()) {
                dtos.add(new WishlistResponse.WishlistItemDto(
                        ProductResponse.from(productOpt.get()),
                        item.getAddedAt()
                ));
            }
        }
        response.setItems(dtos);
        return response;
    }
}
