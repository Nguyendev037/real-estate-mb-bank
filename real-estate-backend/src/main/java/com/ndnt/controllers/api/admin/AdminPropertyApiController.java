package com.ndnt.controllers.api.admin;

import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.controllers.api.admin.AdminAccess.Assignment;
import com.ndnt.controllers.api.admin.AdminAccess.PageResult;
import com.ndnt.model.dto.AssignmentDTO;
import com.ndnt.model.dto.PropertyDTO;
import com.ndnt.model.dto.request.PropertyRequestDTO;
import com.ndnt.model.enums.StatusProperty;
import com.ndnt.services.interfaces.property.AssignmentPropertyService;
import com.ndnt.services.interfaces.property.ListingReviewService;
import com.ndnt.services.interfaces.property.ListingReviewService.Review;
import com.ndnt.services.interfaces.property.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/secure/admin/properties")
@RequiredArgsConstructor
public class AdminPropertyApiController {
    private final AdminAccess access;
    private final PropertyService properties;
    private final AssignmentPropertyService assignments;
    private final ListingReviewService reviews;

    @GetMapping
    public PageResult<PropertyDTO> list(@RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "12") int size,
                                        @RequestParam(defaultValue = "false") boolean oldestFirst, @ModelAttribute PropertyRequestDTO search) {
        search.setStaffId(access.scope(search.getStaffId()));
        Sort sort = Sort.by(oldestFirst ? Sort.Direction.ASC : Sort.Direction.DESC, "id");
        return PageResult.of(properties.getProperties(search, AdminAccess.page(page, size, sort)));
    }

    @GetMapping("/counts")
    public Map<String, Long> counts() {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (StatusProperty status : StatusProperty.values()) {
            PropertyRequestDTO search = new PropertyRequestDTO();
            search.setStaffId(access.scope(null));
            search.setStatus(status.getStatus());
            counts.put(status.getStatus(), properties.getProperties(search, PageRequest.of(0, 1)).getTotalElements());
        }
        return counts;
    }

    @GetMapping("/{id}")
    public PropertyDTO get(@PathVariable Integer id) {
        access.requireProperty(id);
        PropertyDTO property = properties.findById(id);
        if (property == null) throw new PropertyProblem(404, "NOT_FOUND", "Không tìm thấy tin đăng.");
        return property;
    }

    @GetMapping("/{id}/review")
    public Review review(@PathVariable Integer id) {
        access.requireProperty(id);
        return reviews.review(id);
    }

    /** Tạo, sửa hoặc đổi trạng thái. Service giữ quy tắc duyệt và chống ghi đè qua reviewVersion. */
    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(@Valid @RequestBody PropertyDTO property) {
        access.requireProperty(property.getId());
        properties.createOrUpdateProperty(property);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        access.requireProperty(id);
        properties.deleteProperty(id);
    }

    @GetMapping("/{id}/staff")
    public List<Integer> assigned(@PathVariable Integer id) {
        return assignments.getAssignedStaffIdsByProperty(id);
    }

    @PutMapping("/{id}/staff")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assign(@PathVariable Integer id, @RequestBody Assignment body) {
        AssignmentDTO assignment = new AssignmentDTO();
        assignment.setPropertyId(id);
        assignment.setStaffIds(body.staffIds());
        assignments.createOrUpdateAssignment(assignment);
    }
}
