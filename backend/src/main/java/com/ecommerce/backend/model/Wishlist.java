package com.ecommerce.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "wishlists")
public class Wishlist {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private List<WishlistItem> items = new ArrayList<>();

    private Instant updatedAt;

    public Wishlist() {
        this.updatedAt = Instant.now();
    }

    public Wishlist(String userId) {
        this.userId = userId;
        this.updatedAt = Instant.now();
    }

    public static class WishlistItem {
        private String productId;
        private Instant addedAt;

        public WishlistItem() {
            this.addedAt = Instant.now();
        }

        public WishlistItem(String productId) {
            this.productId = productId;
            this.addedAt = Instant.now();
        }

        public String getProductId() {
            return productId;
        }

        public void setProductId(String productId) {
            this.productId = productId;
        }

        public Instant getAddedAt() {
            return addedAt;
        }

        public void setAddedAt(Instant addedAt) {
            this.addedAt = addedAt;
        }
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public List<WishlistItem> getItems() {
        return items;
    }

    public void setItems(List<WishlistItem> items) {
        this.items = items != null ? items : new ArrayList<>();
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
