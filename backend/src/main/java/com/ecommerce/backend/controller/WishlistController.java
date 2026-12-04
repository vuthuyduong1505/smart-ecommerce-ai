package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.ApiResponse;
import com.ecommerce.backend.dto.wishlist.WishlistResponse;
import com.ecommerce.backend.security.CustomUserDetails;
import com.ecommerce.backend.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<WishlistResponse>> getWishlist(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success(wishlistService.getWishlist(userDetails.getId())));
    }

    @PostMapping("/items/{productId}")
    public ResponseEntity<ApiResponse<WishlistResponse>> addItem(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String productId
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã thêm vào danh sách yêu thích",
                wishlistService.addItem(userDetails.getId(), productId)));
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<ApiResponse<WishlistResponse>> removeItem(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String productId
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã xóa khỏi danh sách yêu thích",
                wishlistService.removeItem(userDetails.getId(), productId)));
    }

    @DeleteMapping("/items")
    public ResponseEntity<ApiResponse<WishlistResponse>> removeItems(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody List<String> productIds
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã xóa các sản phẩm đã chọn khỏi danh sách yêu thích",
                wishlistService.removeItems(userDetails.getId(), productIds)));
    }

    @PostMapping("/move-to-cart")
    public ResponseEntity<ApiResponse<WishlistResponse>> moveToCart(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody List<String> productIds
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã chuyển sản phẩm vào giỏ hàng",
                wishlistService.moveToCart(userDetails.getId(), productIds)));
    }
}
