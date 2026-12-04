package com.ecommerce.backend.repository;

import com.ecommerce.backend.model.ProductQuestion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProductQuestionRepository extends MongoRepository<ProductQuestion, String> {
    Page<ProductQuestion> findByProductIdAndStatusOrderByCreatedAtDesc(String productId, String status, Pageable pageable);
    Page<ProductQuestion> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
    long countByProductIdAndStatus(String productId, String status);
}
