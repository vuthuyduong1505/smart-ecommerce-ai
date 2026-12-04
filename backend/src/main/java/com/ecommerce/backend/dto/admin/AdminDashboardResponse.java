package com.ecommerce.backend.dto.admin;

import java.math.BigDecimal;

public class AdminDashboardResponse {

    private long totalProducts;
    private long inStockProducts;
    private long lowStockProducts;
    private long outOfStockProducts;
    private long inactiveProducts;
    private long totalOrders;
    private long pendingOrders;
    private long totalUsers;
    private BigDecimal totalRevenue = BigDecimal.ZERO;

    public AdminDashboardResponse() {}

    public long getTotalProducts() { return totalProducts; }
    public void setTotalProducts(long totalProducts) { this.totalProducts = totalProducts; }
    public long getInStockProducts() { return inStockProducts; }
    public void setInStockProducts(long inStockProducts) { this.inStockProducts = inStockProducts; }
    public long getLowStockProducts() { return lowStockProducts; }
    public void setLowStockProducts(long lowStockProducts) { this.lowStockProducts = lowStockProducts; }
    public long getOutOfStockProducts() { return outOfStockProducts; }
    public void setOutOfStockProducts(long outOfStockProducts) { this.outOfStockProducts = outOfStockProducts; }
    public long getInactiveProducts() { return inactiveProducts; }
    public void setInactiveProducts(long inactiveProducts) { this.inactiveProducts = inactiveProducts; }
    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }
    public long getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(long pendingOrders) { this.pendingOrders = pendingOrders; }
    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
}
