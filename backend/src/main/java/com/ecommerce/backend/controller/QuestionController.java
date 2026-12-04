package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.ApiResponse;
import com.ecommerce.backend.dto.PageResponse;
import com.ecommerce.backend.model.ProductQuestion;
import com.ecommerce.backend.security.CustomUserDetails;
import com.ecommerce.backend.service.QuestionService;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/products/{productId}/questions")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductQuestion>>> getQuestions(
            @PathVariable String productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                questionService.getProductQuestions(productId, PageRequest.of(page, size))));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ProductQuestion>> askQuestion(
            @PathVariable String productId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        ProductQuestion created = questionService.askQuestion(userDetails.getId(), productId, body.get("content"));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đã gửi câu hỏi thành công.", created));
    }
}
