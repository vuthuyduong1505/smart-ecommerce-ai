package com.ecommerce.backend.controller;

import com.ecommerce.backend.model.Cart;
import com.ecommerce.backend.model.Wishlist;
import com.ecommerce.backend.repository.CartRepository;
import com.ecommerce.backend.repository.WishlistRepository;
import com.ecommerce.backend.security.CustomUserDetails;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
public class AiProxyController {

    private final CartRepository cartRepository;
    private final WishlistRepository wishlistRepository;
    private final RestTemplate restTemplate;

    @Value("${ai.service.url:http://localhost:8000}")
    private String aiServiceUrl;

    @Value("${ai.service.internal-key:smartlap-internal-ai-secret-2026}")
    private String internalApiKey;

    public AiProxyController(CartRepository cartRepository, WishlistRepository wishlistRepository) {
        this.cartRepository = cartRepository;
        this.wishlistRepository = wishlistRepository;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(20000);
        this.restTemplate = new RestTemplate(factory);
    }

    private String extractUserId(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        Object principal = authentication.getPrincipal();
        if (principal instanceof CustomUserDetails details) {
            return details.getId();
        }
        return null;
    }

    private HttpHeaders buildInternalHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Internal-Api-Key", internalApiKey);
        return headers;
    }

    @PostMapping("/chat")
    public ResponseEntity<?> chat(@RequestBody Map<String, Object> body, Authentication authentication) {
        String userId = extractUserId(authentication);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Vui lòng đăng nhập để sử dụng trợ lý AI."));
        }
        Map<String, Object> payload = new HashMap<>(body);
        payload.put("userId", userId);
        try {
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    aiServiceUrl + "/internal/ai/advisor/chat",
                    new HttpEntity<>(payload, buildInternalHeaders()),
                    Map.class
            );
            return ResponseEntity.ok(res.getBody());
        } catch (Exception ex) {
            return ResponseEntity.ok(Map.of(
                    "reply", "Trợ lý AI hiện đang tạm bận, bạn vui lòng thử lại sau ít phút nhé.",
                    "suggestedProducts", Collections.emptyList()
            ));
        }
    }

    @PostMapping("/search")
    public ResponseEntity<?> smartSearch(@RequestBody Map<String, Object> body, Authentication authentication) {
        String userId = extractUserId(authentication);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Vui lòng đăng nhập để sử dụng tìm kiếm AI."));
        }
        try {
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    aiServiceUrl + "/internal/ai/search",
                    new HttpEntity<>(body, buildInternalHeaders()),
                    Map.class
            );
            return ResponseEntity.ok(res.getBody());
        } catch (Exception ex) {
            return ResponseEntity.ok(Map.of("products", Collections.emptyList(), "total", 0));
        }
    }

    @GetMapping("/recommendations")
    public ResponseEntity<?> recommendations(
            @RequestParam(defaultValue = "5") int limit,
            Authentication authentication
    ) {
        String userId = extractUserId(authentication);
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Vui lòng đăng nhập để xem gợi ý AI."));
        }

        List<String> cartProductIds = cartRepository.findByUserId(userId)
                .map(Cart::getItems)
                .orElse(Collections.emptyList())
                .stream()
                .map(item -> item.getProductId())
                .toList();

        List<String> wishlistProductIds = wishlistRepository.findByUserId(userId)
                .map(Wishlist::getItems)
                .orElse(Collections.emptyList())
                .stream()
                .map(item -> item.getProductId())
                .toList();

        Map<String, Object> payload = Map.of(
                "userId", userId,
                "cartProductIds", cartProductIds,
                "wishlistProductIds", wishlistProductIds,
                "limit", limit
        );

        try {
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    aiServiceUrl + "/internal/ai/recommendations",
                    new HttpEntity<>(payload, buildInternalHeaders()),
                    Map.class
            );
            return ResponseEntity.ok(res.getBody());
        } catch (Exception ex) {
            return ResponseEntity.ok(Map.of("products", Collections.emptyList(), "strategy", "fallback"));
        }
    }
}
