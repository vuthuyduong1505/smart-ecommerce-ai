package com.ecommerce.backend.dto.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class UpdateUserRoleRequest {

    @NotBlank(message = "Role không được để trống")
    @Pattern(regexp = "^(ROLE_CUSTOMER|ROLE_ADMIN)$", message = "Role chỉ nhận: ROLE_CUSTOMER hoặc ROLE_ADMIN")
    private String role;

    public UpdateUserRoleRequest() {}

    public UpdateUserRoleRequest(String role) {
        this.role = role;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
