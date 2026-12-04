package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.ApiResponse;
import com.ecommerce.backend.dto.PageResponse;
import com.ecommerce.backend.dto.order.OrderResponse;
import com.ecommerce.backend.dto.user.AddressRequest;
import com.ecommerce.backend.dto.user.ChangePasswordRequest;
import com.ecommerce.backend.dto.user.UpdateProfileRequest;
import com.ecommerce.backend.dto.user.UserOverviewResponse;
import com.ecommerce.backend.dto.user.UserResponse;
import com.ecommerce.backend.model.Address;
import com.ecommerce.backend.security.CustomUserDetails;
import com.ecommerce.backend.service.NotificationService;
import com.ecommerce.backend.service.OrderService;
import com.ecommerce.backend.service.UserService;
import com.ecommerce.backend.service.WishlistService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users/me")
public class UserController {

    private final UserService userService;
    private final OrderService orderService;
    private final WishlistService wishlistService;
    private final NotificationService notificationService;

    public UserController(UserService userService,
                          OrderService orderService,
                          WishlistService wishlistService,
                          NotificationService notificationService) {
        this.userService = userService;
        this.orderService = orderService;
        this.wishlistService = wishlistService;
        this.notificationService = notificationService;
    }

    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<UserOverviewResponse>> getOverview(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        String userId = userDetails.getId();
        UserResponse user = userService.getUserById(userId);
        PageResponse<OrderResponse> orders = orderService.getMyOrders(userId, PageRequest.of(0, 3));
        List<Address> addresses = userService.getAddresses(userId);

        UserOverviewResponse overview = new UserOverviewResponse();
        overview.setUser(user);
        overview.setTotalOrders(orders.getTotalElements());
        overview.setRecentOrders(orders.getContent());
        overview.setWishlistCount(wishlistService.getWishlistCount(userId));
        overview.setAddressCount(addresses.size());
        overview.setUnreadNotificationCount(notificationService.getUnreadCount(userId));
        overview.setDefaultAddress(addresses.stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsDefault()))
                .findFirst()
                .orElse(addresses.isEmpty() ? null : addresses.get(0)));

        return ResponseEntity.ok(ApiResponse.success(overview));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UserResponse response = userService.getUserById(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        UserResponse response = userService.updateProfile(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin cá nhân thành công", response));
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        userService.changePassword(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Đổi mật khẩu thành công", null));
    }

    @GetMapping("/addresses")
    public ResponseEntity<ApiResponse<List<Address>>> getAddresses(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.success(userService.getAddresses(userDetails.getId())));
    }

    @PostMapping("/addresses")
    public ResponseEntity<ApiResponse<List<Address>>> addAddress(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody AddressRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Thêm địa chỉ thành công",
                userService.addAddress(userDetails.getId(), request)));
    }

    @PutMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse<List<Address>>> updateAddress(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String addressId,
            @Valid @RequestBody AddressRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật địa chỉ thành công",
                userService.updateAddress(userDetails.getId(), addressId, request)));
    }

    @DeleteMapping("/addresses/{addressId}")
    public ResponseEntity<ApiResponse<List<Address>>> deleteAddress(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String addressId
    ) {
        return ResponseEntity.ok(ApiResponse.success("Xóa địa chỉ thành công",
                userService.deleteAddress(userDetails.getId(), addressId)));
    }

    @PatchMapping("/addresses/{addressId}/default")
    public ResponseEntity<ApiResponse<List<Address>>> setDefaultAddress(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String addressId
    ) {
        return ResponseEntity.ok(ApiResponse.success("Đã đặt làm địa chỉ mặc định",
                userService.setDefaultAddress(userDetails.getId(), addressId)));
    }
}
