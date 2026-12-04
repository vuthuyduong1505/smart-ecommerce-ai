package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.PageResponse;
import com.ecommerce.backend.exception.BadRequestException;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.model.Product;
import com.ecommerce.backend.model.ProductQuestion;
import com.ecommerce.backend.model.User;
import com.ecommerce.backend.repository.ProductQuestionRepository;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
public class QuestionService {

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public QuestionService(ProductQuestionRepository questionRepository,
                           ProductRepository productRepository,
                           UserRepository userRepository) {
        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public PageResponse<ProductQuestion> getProductQuestions(String productId, Pageable pageable) {
        Page<ProductQuestion> page = questionRepository.findByProductIdAndStatusOrderByCreatedAtDesc(
                productId, "ACTIVE", pageable);
        return PageResponse.from(page);
    }

    public ProductQuestion askQuestion(String userId, String productId, String content) {
        if (content == null || content.trim().length() < 5) {
            throw new BadRequestException("Nội dung câu hỏi phải có tối thiểu 5 ký tự.");
        }
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Sản phẩm không tồn tại: " + productId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại"));

        ProductQuestion q = new ProductQuestion();
        q.setProductId(product.getId());
        q.setProductName(product.getName());
        q.setProductSlug(product.getSlug());
        q.setUserId(user.getId());
        q.setUserFullName(user.getFullName());
        q.setContent(content.trim());
        q.setStatus("ACTIVE");
        q.setCreatedAt(Instant.now());
        q.setUpdatedAt(Instant.now());
        return questionRepository.save(q);
    }

    public PageResponse<ProductQuestion> getAdminQuestions(Pageable pageable) {
        Page<ProductQuestion> page = questionRepository.findByStatusOrderByCreatedAtDesc("ACTIVE", pageable);
        return PageResponse.from(page);
    }

    public ProductQuestion answerQuestion(String adminId, String questionId, String content) {
        if (content == null || content.trim().length() < 2) {
            throw new BadRequestException("Nội dung trả lời không được để trống.");
        }
        ProductQuestion q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Câu hỏi không tồn tại: " + questionId));
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Quản trị viên không tồn tại"));

        ProductQuestion.Answer answer = new ProductQuestion.Answer(
                UUID.randomUUID().toString(),
                admin.getId(),
                admin.getFullName() + " (Quản trị viên)",
                true,
                content.trim()
        );
        q.getAnswers().add(answer);
        q.setUpdatedAt(Instant.now());
        return questionRepository.save(q);
    }

    public void deleteQuestion(String questionId) {
        ProductQuestion q = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Câu hỏi không tồn tại: " + questionId));
        q.setStatus("DELETED");
        q.setUpdatedAt(Instant.now());
        questionRepository.save(q);
    }
}
