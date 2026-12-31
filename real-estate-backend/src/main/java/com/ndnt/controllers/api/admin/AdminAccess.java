package com.ndnt.controllers.api.admin;

import com.ndnt.services.interfaces.customer.AssignmentInteractionService;
import com.ndnt.services.interfaces.property.AssignmentPropertyService;
import com.ndnt.services.interfaces.user.UserService;
import com.ndnt.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;

import java.util.List;

/** Phạm vi dữ liệu trong khu quản trị: quản trị viên thấy tất cả, nhân viên chỉ thấy phần được giao. */
@Component
@RequiredArgsConstructor
class AdminAccess {
    private static final int MAX_PAGE_SIZE = 100;

    private final UserService users;
    private final AssignmentPropertyService propertyAssignments;
    private final AssignmentInteractionService interactionAssignments;

    record PageResult<T>(List<T> items, long total, int totalPages) {
        static <T> PageResult<T> of(Page<T> page) {
            return new PageResult<>(page.getContent(), page.getTotalElements(), page.getTotalPages());
        }
    }

    record Assignment(List<Integer> staffIds) {}

    static boolean isAdmin() {
        return SecurityUtils.getAuthorities().contains("ROLE_ADMIN");
    }

    static PageRequest page(int page, int size, Sort sort) {
        return PageRequest.of(Math.clamp(page, 1, 100_000) - 1, Math.clamp(size, 1, MAX_PAGE_SIZE), sort);
    }

    /** Mã nhân viên dùng để lọc, hoặc giá trị quản trị viên tự chọn. */
    Integer scope(Integer requestedStaffId) {
        return isAdmin() ? requestedStaffId : currentUserId();
    }

    Integer currentUserId() {
        return users.findByUsername(SecurityUtils.getUsername()).getId();
    }

    void requireProperty(Integer id) {
        if (!isAdmin() && (id == null || !propertyAssignments.isStaffOfProperty(currentUserId(), id))) {
            throw new AccessDeniedException("Nhân viên chỉ được xử lý tin đã được phân công.");
        }
    }

    void requireInteraction(Integer id) {
        if (!isAdmin() && (id == null || !interactionAssignments.isStaffOfInteraction(currentUserId(), id))) {
            throw new AccessDeniedException("Nhân viên chỉ được xử lý liên hệ đã được phân công.");
        }
    }
}
