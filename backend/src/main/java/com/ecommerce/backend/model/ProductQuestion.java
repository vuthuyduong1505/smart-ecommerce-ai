package com.ecommerce.backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "product_questions")
public class ProductQuestion {

    @Id
    private String id;

    @Indexed
    private String productId;
    private String productName;
    private String productSlug;

    private String userId;
    private String userFullName;

    private String content;
    private List<Answer> answers = new ArrayList<>();

    private String status = "ACTIVE"; // "ACTIVE", "DELETED"
    private Instant createdAt;
    private Instant updatedAt;

    public ProductQuestion() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    public static class Answer {
        private String id;
        private String userId;
        private String userFullName;
        private Boolean isAdmin;
        private String content;
        private Instant createdAt;

        public Answer() {
            this.createdAt = Instant.now();
        }

        public Answer(String id, String userId, String userFullName, Boolean isAdmin, String content) {
            this.id = id;
            this.userId = userId;
            this.userFullName = userFullName;
            this.isAdmin = isAdmin;
            this.content = content;
            this.createdAt = Instant.now();
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getUserId() { return userId; }
        public void setUserId(String userId) { this.userId = userId; }
        public String getUserFullName() { return userFullName; }
        public void setUserFullName(String userFullName) { this.userFullName = userFullName; }
        public Boolean getIsAdmin() { return isAdmin; }
        public void setIsAdmin(Boolean isAdmin) { this.isAdmin = isAdmin; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
        public Instant getCreatedAt() { return createdAt; }
        public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public String getProductSlug() { return productSlug; }
    public void setProductSlug(String productSlug) { this.productSlug = productSlug; }
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    public String getUserFullName() { return userFullName; }
    public void setUserFullName(String userFullName) { this.userFullName = userFullName; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public List<Answer> getAnswers() { return answers; }
    public void setAnswers(List<Answer> answers) { this.answers = answers != null ? answers : new ArrayList<>(); }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
