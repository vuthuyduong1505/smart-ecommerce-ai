package com.ecommerce.backend.dto.wishlist;

import com.ecommerce.backend.dto.product.ProductResponse;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class WishlistResponse {

    private List<WishlistItemDto> items = new ArrayList<>();
    private int totalItems;

    public WishlistResponse() {}

    public static class WishlistItemDto {
        private ProductResponse product;
        private Instant addedAt;

        public WishlistItemDto() {}

        public WishlistItemDto(ProductResponse product, Instant addedAt) {
            this.product = product;
            this.addedAt = addedAt;
        }

        public ProductResponse getProduct() { return product; }
        public void setProduct(ProductResponse product) { this.product = product; }
        public Instant getAddedAt() { return addedAt; }
        public void setAddedAt(Instant addedAt) { this.addedAt = addedAt; }
    }

    public List<WishlistItemDto> getItems() { return items; }
    public void setItems(List<WishlistItemDto> items) {
        this.items = items != null ? items : new ArrayList<>();
        this.totalItems = this.items.size();
    }
    public int getTotalItems() { return totalItems; }
    public void setTotalItems(int totalItems) { this.totalItems = totalItems; }
}
