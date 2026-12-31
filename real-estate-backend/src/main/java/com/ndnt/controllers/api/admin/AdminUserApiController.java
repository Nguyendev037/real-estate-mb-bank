package com.ndnt.controllers.api.admin;

import com.ndnt.controllers.api.admin.AdminAccess.Assignment;
import com.ndnt.controllers.api.admin.AdminAccess.PageResult;
import com.ndnt.model.dto.AssignmentDTO;
import com.ndnt.model.dto.UserAdminDTO;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.dto.request.UserRequestDTO;
import com.ndnt.services.interfaces.user.AssignmentUserService;
import com.ndnt.services.interfaces.user.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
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

import java.util.List;

@RestController
@RequestMapping("/api/secure/admin/users")
@RequiredArgsConstructor
public class AdminUserApiController {
    private final UserService users;
    private final AssignmentUserService assignments;

    public record PersonOption(Integer id, String name, String username) {
        static PersonOption of(UserDTO user) {
            return new PersonOption(user.getId(), user.getFullname(), user.getUsername());
        }
    }

    @GetMapping
    public PageResult<UserDTO> list(@RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "15") int size,
                                    @ModelAttribute UserRequestDTO search) {
        return PageResult.of(users.getUsers(search, AdminAccess.page(page, size, Sort.by("id").descending())));
    }

    /** Danh sách ngắn cho ô chọn người đăng tin. */
    @GetMapping("/options")
    public List<PersonOption> options() {
        return users.getUsers().stream().map(PersonOption::of).toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(@Valid @ModelAttribute UserAdminDTO user) {
        users.createOrUpdateUser(user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        users.deleteUser(id);
    }

    @GetMapping("/{id}/staff")
    public List<Integer> assigned(@PathVariable Integer id) {
        return assignments.getAssignedStaffIdsByUser(id);
    }

    @PutMapping("/{id}/staff")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assign(@PathVariable Integer id, @RequestBody Assignment body) {
        AssignmentDTO assignment = new AssignmentDTO();
        assignment.setUserId(id);
        assignment.setStaffIds(body.staffIds());
        assignments.createOrUpdateAssignment(assignment);
    }
}
