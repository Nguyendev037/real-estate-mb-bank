package com.ndnt.controllers.api.admin;

import com.ndnt.controllers.api.admin.AdminAccess.Assignment;
import com.ndnt.controllers.api.admin.AdminAccess.PageResult;
import com.ndnt.model.dto.AssignmentDTO;
import com.ndnt.model.dto.InteractionDTO;
import com.ndnt.model.dto.request.InteractionRequestDTO;
import com.ndnt.services.interfaces.customer.AssignmentInteractionService;
import com.ndnt.services.interfaces.customer.InteractionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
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

import java.util.List;

@RestController
@RequestMapping("/api/secure/admin/interactions")
@RequiredArgsConstructor
public class AdminInteractionApiController {
    private final AdminAccess access;
    private final InteractionService interactions;
    private final AssignmentInteractionService assignments;

    @GetMapping
    public PageResult<InteractionDTO> list(@RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "15") int size,
                                           @ModelAttribute InteractionRequestDTO search) {
        search.setStaffId(access.scope(search.getStaffId()));
        return PageResult.of(interactions.getInteractions(search, AdminAccess.page(page, size, Sort.by("id").descending())));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(@Valid @RequestBody InteractionDTO interaction) {
        access.requireInteraction(interaction.getId());
        interactions.createOrUpdateInteraction(interaction);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        access.requireInteraction(id);
        interactions.deleteInteraction(id);
    }

    @GetMapping("/{id}/staff")
    public List<Integer> assigned(@PathVariable Integer id) {
        return assignments.getAssignedStaffIdsByInteraction(id);
    }

    @PutMapping("/{id}/staff")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assign(@PathVariable Integer id, @RequestBody Assignment body) {
        AssignmentDTO assignment = new AssignmentDTO();
        assignment.setInteractionId(id);
        assignment.setStaffIds(body.staffIds());
        assignments.createOrUpdateAssignment(assignment);
    }
}
