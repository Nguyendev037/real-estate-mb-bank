package com.ndnt.controllers.api.admin;

import com.ndnt.model.dto.DistrictDTO;
import com.ndnt.model.dto.InteractionTypeDTO;
import com.ndnt.model.dto.PropertyCategoryDTO;
import com.ndnt.model.dto.PropertyTypeDTO;
import com.ndnt.model.dto.RoleDTO;
import com.ndnt.model.dto.WardDTO;
import com.ndnt.services.interfaces.catalog.DistrictService;
import com.ndnt.services.interfaces.catalog.PropertyCategoryService;
import com.ndnt.services.interfaces.catalog.PropertyTypeService;
import com.ndnt.services.interfaces.catalog.WardService;
import com.ndnt.services.interfaces.customer.InteractionTypeService;
import com.ndnt.services.interfaces.user.RoleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Danh mục: mỗi loại có xem, lưu (không có id là thêm mới) và xóa. */
@RestController
@RequestMapping("/api/secure/admin/catalogs")
@RequiredArgsConstructor
public class AdminCatalogApiController {
    private final PropertyTypeService types;
    private final PropertyCategoryService categories;
    private final InteractionTypeService interactionTypes;
    private final DistrictService districts;
    private final WardService wards;
    private final RoleService roles;

    @GetMapping("/types")
    public List<PropertyTypeDTO> types() { return types.getPropertyTypes(); }

    @PostMapping("/types")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveType(@Valid @RequestBody PropertyTypeDTO item) { types.createOrUpdatePropertyType(item); }

    @DeleteMapping("/types/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteType(@PathVariable int id) { types.deletePropertyType(id); }

    @GetMapping("/categories")
    public List<PropertyCategoryDTO> categories() { return categories.getPropertyCategories(); }

    @PostMapping("/categories")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveCategory(@Valid @RequestBody PropertyCategoryDTO item) { categories.createOrUpdatePropertyCategory(item); }

    @DeleteMapping("/categories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable int id) { categories.deletePropertyCategory(id); }

    @GetMapping("/interaction-types")
    public List<InteractionTypeDTO> interactionTypes() { return interactionTypes.getInteractionTypes(); }

    @PostMapping("/interaction-types")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveInteractionType(@Valid @RequestBody InteractionTypeDTO item) { interactionTypes.createOrUpdateInteractionType(item); }

    @DeleteMapping("/interaction-types/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteInteractionType(@PathVariable int id) { interactionTypes.deleteInteractionType(id); }

    @GetMapping("/districts")
    public List<DistrictDTO> districts() { return districts.getAllDistricts(); }

    @PostMapping("/districts")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveDistrict(@Valid @RequestBody DistrictDTO item) { districts.createOrUpdateDistrict(item); }

    @DeleteMapping("/districts/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDistrict(@PathVariable Integer id) { districts.deleteDistrict(id); }

    @GetMapping("/wards")
    public List<WardDTO> wards() { return wards.getWards(); }

    @PostMapping("/wards")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveWard(@Valid @RequestBody WardDTO item) { wards.createOrUpdateWard(item); }

    @DeleteMapping("/wards/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteWard(@PathVariable Integer id) { wards.deleteWard(id); }

    @GetMapping("/roles")
    public List<RoleDTO> roles() { return roles.getRoles(); }

    @PostMapping("/roles")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveRole(@Valid @RequestBody RoleDTO item) { roles.createOrUpdateRole(item); }

    @DeleteMapping("/roles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRole(@PathVariable Integer id) { roles.deleteRole(id); }
}
