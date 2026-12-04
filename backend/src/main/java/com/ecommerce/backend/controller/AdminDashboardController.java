package com.ecommerce.backend.controller;

import com.ecommerce.backend.dto.ApiResponse;
import com.ecommerce.backend.dto.admin.AdminDashboardResponse;
import com.ecommerce.backend.model.Order;
import com.ecommerce.backend.model.OrderStatus;
import com.ecommerce.backend.model.Product;
import com.ecommerce.backend.repository.OrderRepository;
import com.ecommerce.backend.repository.ProductRepository;
import com.ecommerce.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminDashboardController {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public AdminDashboardController(ProductRepository productRepository,
                                    OrderRepository orderRepository,
                                    UserRepository userRepository) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getSummary() {
        List<Product> products = productRepository.findAll();
        long totalProducts = products.size();
        long inStock = 0;
        long lowStock = 0;
        long outOfStock = 0;
        long inactive = 0;

        for (Product p : products) {
            if (!"ACTIVE".equalsIgnoreCase(p.getStatus())) {
                inactive++;
                continue;
            }
            int avail = p.getInventory() != null ? p.getInventory().getAvailableStock() : 0;
            if (avail <= 0) {
                outOfStock++;
            } else if (avail <= 5) {
                lowStock++;
                inStock++;
            } else {
                inStock++;
            }
        }

        List<Order> orders = orderRepository.findAll();
        long pendingOrders = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.PENDING || o.getOrderStatus() == OrderStatus.CONFIRMED)
                .count();
        BigDecimal totalRevenue = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.DELIVERED)
                .map(o -> o.getGrandTotal() != null ? o.getGrandTotal() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        AdminDashboardResponse resp = new AdminDashboardResponse();
        resp.setTotalProducts(totalProducts);
        resp.setInStockProducts(inStock);
        resp.setLowStockProducts(lowStock);
        resp.setOutOfStockProducts(outOfStock);
        resp.setInactiveProducts(inactive);
        resp.setTotalOrders(orders.size());
        resp.setPendingOrders(pendingOrders);
        resp.setTotalUsers(userRepository.count());
        resp.setTotalRevenue(totalRevenue);

        return ResponseEntity.ok(ApiResponse.success(resp));
    }
}
