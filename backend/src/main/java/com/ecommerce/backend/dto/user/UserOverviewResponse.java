package com.ecommerce.backend.dto.user;

import com.ecommerce.backend.dto.order.OrderResponse;
import com.ecommerce.backend.model.Address;

import java.util.List;

public class UserOverviewResponse {

    private UserResponse user;
    private long totalOrders;
    private long wishlistCount;
    private long addressCount;
    private long unreadNotificationCount;
    private Address defaultAddress;
    private List<OrderResponse> recentOrders;

    public UserOverviewResponse() {}

    public UserResponse getUser() { return user; }
    public void setUser(UserResponse user) { this.user = user; }
    public long getTotalOrders() { return totalOrders; }
    public void setTotalOrders(long totalOrders) { this.totalOrders = totalOrders; }
    public long getWishlistCount() { return wishlistCount; }
    public void setWishlistCount(long wishlistCount) { this.wishlistCount = wishlistCount; }
    public long getAddressCount() { return addressCount; }
    public void setAddressCount(long addressCount) { this.addressCount = addressCount; }
    public long getUnreadNotificationCount() { return unreadNotificationCount; }
    public void setUnreadNotificationCount(long unreadNotificationCount) { this.unreadNotificationCount = unreadNotificationCount; }
    public Address getDefaultAddress() { return defaultAddress; }
    public void setDefaultAddress(Address defaultAddress) { this.defaultAddress = defaultAddress; }
    public List<OrderResponse> getRecentOrders() { return recentOrders; }
    public void setRecentOrders(List<OrderResponse> recentOrders) { this.recentOrders = recentOrders; }
}
