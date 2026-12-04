package com.ecommerce.backend.service;

import com.ecommerce.backend.exception.BadRequestException;
import com.ecommerce.backend.model.Product;
import com.ecommerce.backend.model.ProductQuestion;
import com.ecommerce.backend.model.User;
import com.ecommerce.backend.repository.ProductQuestionRepository;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuestionServiceTest {

    @Mock
    private ProductQuestionRepository questionRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private QuestionService questionService;

    @Test
    @DisplayName("askQuestion - Nội dung quá ngắn -> ném BadRequestException")
    void askQuestion_tooShort_throws() {
        assertThrows(BadRequestException.class, () -> questionService.askQuestion("u1", "p1", "Hi"));
    }

    @Test
    @DisplayName("askQuestion & answerQuestion - Tạo câu hỏi và Admin trả lời thành công")
    void askAndAnswer_success() {
        Product product = new Product();
        product.setId("p1");
        product.setName("Dell XPS");
        product.setSlug("dell-xps");

        User customer = new User();
        customer.setId("u1");
        customer.setFullName("Customer");

        User admin = new User();
        admin.setId("a1");
        admin.setFullName("Admin");

        when(productRepository.findById("p1")).thenReturn(Optional.of(product));
        when(userRepository.findById("u1")).thenReturn(Optional.of(customer));
        when(questionRepository.save(any(ProductQuestion.class))).thenAnswer(i -> {
            ProductQuestion q = i.getArgument(0);
            if (q.getId() == null) q.setId("q1");
            return q;
        });

        ProductQuestion created = questionService.askQuestion("u1", "p1", "Máy này nâng cấp RAM được không?");
        assertEquals("q1", created.getId());
        assertEquals("ACTIVE", created.getStatus());

        when(questionRepository.findById("q1")).thenReturn(Optional.of(created));
        when(userRepository.findById("a1")).thenReturn(Optional.of(admin));

        ProductQuestion answered = questionService.answerQuestion("a1", "q1", "Hỗ trợ nâng cấp tối đa 64GB RAM ạ.");
        assertEquals(1, answered.getAnswers().size());
        assertTrue(answered.getAnswers().get(0).getIsAdmin());
    }
}
