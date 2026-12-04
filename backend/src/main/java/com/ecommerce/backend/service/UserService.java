package com.ecommerce.backend.service;

import com.ecommerce.backend.dto.user.AddressRequest;
import com.ecommerce.backend.dto.user.ChangePasswordRequest;
import com.ecommerce.backend.dto.user.UpdateProfileRequest;
import com.ecommerce.backend.dto.user.UserResponse;
import com.ecommerce.backend.exception.BadRequestException;
import com.ecommerce.backend.exception.ResourceNotFoundException;
import com.ecommerce.backend.model.Address;
import com.ecommerce.backend.model.User;
import com.ecommerce.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponse getUserById(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));
        return UserResponse.fromEntity(user);
    }

    public UserResponse updateProfile(String userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));

        user.setFullName(request.getFullName().trim());
        if (request.getPhoneNumber() != null && !request.getPhoneNumber().isBlank()) {
            user.setPhoneNumber(request.getPhoneNumber().trim());
        }
        user.setUpdatedAt(Instant.now());

        User updatedUser = userRepository.save(user);
        return UserResponse.fromEntity(updatedUser);
    }

    public void changePassword(String userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Mật khẩu hiện tại không chính xác.");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BadRequestException("Mật khẩu mới và xác nhận mật khẩu không trùng khớp.");
        }

        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new BadRequestException("Mật khẩu mới không được trùng với mật khẩu hiện tại.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setUpdatedAt(Instant.now());
        userRepository.save(user);
    }

    public List<Address> getAddresses(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));
        return user.getAddresses();
    }

    public List<Address> addAddress(String userId, AddressRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));

        List<Address> addresses = user.getAddresses();
        boolean makeDefault = Boolean.TRUE.equals(req.getIsDefault()) || addresses.isEmpty();
        if (makeDefault) {
            addresses.forEach(a -> a.setIsDefault(false));
        }

        Address newAddr = new Address(
                UUID.randomUUID().toString(),
                req.getReceiverName().trim(),
                req.getPhoneNumber().trim(),
                req.getStreet().trim(),
                req.getWard() != null ? req.getWard().trim() : "",
                req.getDistrict() != null ? req.getDistrict().trim() : "",
                req.getProvince().trim(),
                makeDefault
        );
        addresses.add(newAddr);
        user.setUpdatedAt(Instant.now());
        return userRepository.save(user).getAddresses();
    }

    public List<Address> updateAddress(String userId, String addressId, AddressRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));

        List<Address> addresses = user.getAddresses();
        Address target = addresses.stream()
                .filter(a -> addressId.equals(a.getId()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ với ID: " + addressId));

        if (Boolean.TRUE.equals(req.getIsDefault())) {
            addresses.forEach(a -> a.setIsDefault(false));
            target.setIsDefault(true);
        }

        target.setReceiverName(req.getReceiverName().trim());
        target.setPhoneNumber(req.getPhoneNumber().trim());
        target.setStreet(req.getStreet().trim());
        target.setWard(req.getWard() != null ? req.getWard().trim() : "");
        target.setDistrict(req.getDistrict() != null ? req.getDistrict().trim() : "");
        target.setProvince(req.getProvince().trim());

        user.setUpdatedAt(Instant.now());
        return userRepository.save(user).getAddresses();
    }

    public List<Address> deleteAddress(String userId, String addressId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));

        List<Address> addresses = user.getAddresses();
        boolean removed = addresses.removeIf(a -> addressId.equals(a.getId()));
        if (!removed) {
            throw new ResourceNotFoundException("Không tìm thấy địa chỉ với ID: " + addressId);
        }
        if (!addresses.isEmpty() && addresses.stream().noneMatch(a -> Boolean.TRUE.equals(a.getIsDefault()))) {
            addresses.get(0).setIsDefault(true);
        }

        user.setUpdatedAt(Instant.now());
        return userRepository.save(user).getAddresses();
    }

    public List<Address> setDefaultAddress(String userId, String addressId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng không tồn tại với ID: " + userId));

        List<Address> addresses = user.getAddresses();
        boolean found = false;
        for (Address a : addresses) {
            if (addressId.equals(a.getId())) {
                a.setIsDefault(true);
                found = true;
            } else {
                a.setIsDefault(false);
            }
        }
        if (!found) {
            throw new ResourceNotFoundException("Không tìm thấy địa chỉ với ID: " + addressId);
        }

        user.setUpdatedAt(Instant.now());
        return userRepository.save(user).getAddresses();
    }
}
