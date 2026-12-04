package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.cart.AddToCartRequest;
import com.ecommerce.backend.dto.cart.CartResponse;
import com.ecommerce.backend.dto.wishlist.WishlistResponse;
import com.ecommerce.backend.exception.BadRequestException;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.model.Inventory;
import com.ecommerce.backend.model.Product;
import com.ecommerce.backend.model.Wishlist;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.repository.WishlistRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WishlistServiceTest {

    @Mock
    private WishlistRepository wishlistRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CartService cartService;

    @InjectMocks
    private WishlistService wishlistService;

    private Product prod1;
    private Product prod2;
    private Wishlist wishlist;

    @BeforeEach
    void setUp() {
        prod1 = new Product();
        prod1.setId("p1");
        prod1.setSku("SKU-1");
        prod1.setName("Laptop 1");
        prod1.setSalePrice(new BigDecimal("20000000"));
        prod1.setInventory(new Inventory(5, 0));

        prod2 = new Product();
        prod2.setId("p2");
        prod2.setSku("SKU-2");
        prod2.setName("Laptop 2");
        prod2.setSalePrice(new BigDecimal("30000000"));
        prod2.setInventory(new Inventory(0, 0));

        wishlist = new Wishlist("u1");
    }

    @Test
    @DisplayName("addItem - Thêm sản phẩm mới vào wishlist thành công")
    void addItem_newProduct_addsToWishlist() {
        when(productRepository.findById("p1")).thenReturn(Optional.of(prod1));
        when(wishlistRepository.findByUserId("u1")).thenReturn(Optional.of(wishlist));
        when(wishlistRepository.save(any(Wishlist.class))).thenAnswer(i -> i.getArgument(0));

        WishlistResponse resp = wishlistService.addItem("u1", "p1");

        assertEquals(1, resp.getTotalItems());
        assertEquals("p1", resp.getItems().get(0).getProduct().getId());
    }

    @Test
    @DisplayName("addItem - Sản phẩm không tồn tại -> ném ResourceNotFoundException")
    void addItem_missingProduct_throws() {
        when(productRepository.findById("bad")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> wishlistService.addItem("u1", "bad"));
    }

    @Test
    @DisplayName("removeItems - Xóa hàng loạt khỏi wishlist")
    void removeItems_bulkRemoves() {
        wishlist.getItems().add(new Wishlist.WishlistItem("p1"));
        wishlist.getItems().add(new Wishlist.WishlistItem("p2"));
        when(wishlistRepository.findByUserId("u1")).thenReturn(Optional.of(wishlist));
        when(wishlistRepository.save(any(Wishlist.class))).thenAnswer(i -> i.getArgument(0));
        when(productRepository.findById("p2")).thenReturn(Optional.of(prod2));

        WishlistResponse resp = wishlistService.removeItems("u1", List.of("p1"));
        assertEquals(1, resp.getTotalItems());
        assertEquals("p2", resp.getItems().get(0).getProduct().getId());
    }

    @Test
    @DisplayName("moveToCart - Chuyển sản phẩm còn hàng sang giỏ hàng và giữ lại sản phẩm lỗi/hết hàng")
    void moveToCart_partialSuccess() {
        wishlist.getItems().add(new Wishlist.WishlistItem("p1"));
        wishlist.getItems().add(new Wishlist.WishlistItem("p2"));
        when(wishlistRepository.findByUserId("u1")).thenReturn(Optional.of(wishlist));
        when(wishlistRepository.save(any(Wishlist.class))).thenAnswer(i -> i.getArgument(0));
        when(cartService.addToCart(eq("u1"), argThat(r -> "p1".equals(r.getProductId()))))
                .thenReturn(new CartResponse());
        when(cartService.addToCart(eq("u1"), argThat(r -> "p2".equals(r.getProductId()))))
                .thenThrow(new BadRequestException("Hết hàng"));
        when(productRepository.findById("p2")).thenReturn(Optional.of(prod2));

        WishlistResponse resp = wishlistService.moveToCart("u1", List.of("p1", "p2"));

        assertEquals(1, resp.getTotalItems());
        assertEquals("p2", resp.getItems().get(0).getProduct().getId());
    }
}
