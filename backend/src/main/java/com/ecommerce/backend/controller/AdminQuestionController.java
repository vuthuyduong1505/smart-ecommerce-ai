package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.ApiResponse;
import com.ecommerce.backend.dto.PageResponse;
import com.ecommerce.backend.model.ProductQuestion;
import com.ecommerce.backend.security.CustomUserDetails;
import com.ecommerce.backend.service.QuestionService;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/questions")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminQuestionController {

    private final QuestionService questionService;

    public AdminQuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductQuestion>>> getAllQuestions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                questionService.getAdminQuestions(PageRequest.of(page, size))));
    }

    @PostMapping("/{id}/answer")
    public ResponseEntity<ApiResponse<ProductQuestion>> answerQuestion(
            @PathVariable String id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        ProductQuestion updated = questionService.answerQuestion(userDetails.getId(), id, body.get("content"));
        return ResponseEntity.ok(ApiResponse.success("Đã trả lời câu hỏi thành công.", updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable String id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.ok(ApiResponse.success("Đã xóa câu hỏi.", null));
    }
}
