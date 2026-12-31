package com.ndnt.controllers.api.admin;

import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.model.dto.UserDTO;
import com.ndnt.model.dto.request.PropertyRequestDTO;
import com.ndnt.model.dto.staff.StaffScheduling.Cell;
import com.ndnt.model.enums.StatusProperty;
import com.ndnt.services.interfaces.dashboard.DashboardService;
import com.ndnt.services.interfaces.property.PropertyService;
import com.ndnt.services.interfaces.staff.StaffScheduleService;
import com.ndnt.services.interfaces.user.UserService;
import com.ndnt.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/secure/admin")
@RequiredArgsConstructor
public class AdminOverviewApiController {
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final AdminAccess access;
    private final UserService users;
    private final PropertyService properties;
    private final DashboardService dashboard;
    private final StaffScheduleService schedules;

    public record OnDuty(String name, boolean self) {}
    public record TodayShift(LocalTime start, LocalTime end, boolean current, List<OnDuty> people) {}
    public record Workspace(String name, String avatar, boolean admin, long waiting, List<TodayShift> today) {}
    public record Overview(long live, long users, long interactions) {}

    /** Dữ liệu của khung trang: ai đang đăng nhập, bao nhiêu tin chờ, hôm nay ai trực. */
    @GetMapping("/workspace")
    public Workspace workspace() {
        String username = SecurityUtils.getUsername();
        UserDTO user = users.findByUsername(username);
        String name = user.getFullname() == null || user.getFullname().isBlank() ? username : user.getFullname();
        return new Workspace(name, user.getAvatar(), AdminAccess.isAdmin(), count(StatusProperty.PENDING), today(username));
    }

    /** Chưa cấu hình lịch trực thì khung trang vẫn phải mở được. */
    private List<TodayShift> today(String username) {
        try {
            return schedules.week(LocalDate.now(ZONE)).shifts().stream()
                    .flatMap(shift -> shift.cells().stream().filter(Cell::today).map(cell -> new TodayShift(
                            shift.start(), shift.end(), cell.current(),
                            cell.people().stream().map(person -> new OnDuty(person.name(), person.username().equals(username))).toList())))
                    .toList();
        } catch (PropertyProblem notReady) {
            return List.of();
        }
    }

    @GetMapping("/overview")
    public Overview overview() {
        return new Overview(count(StatusProperty.PUBLISHED), dashboard.getTotalActiveUsers(), dashboard.getTotalInteractions());
    }

    @GetMapping("/stats")
    public Map<String, Object> stats(@RequestParam String kind, @RequestParam int year) {
        return switch (kind) {
            case "users" -> dashboard.getUserStatsByQuarter(year);
            case "interactions" -> dashboard.getInteractionStatsByQuarter(year);
            default -> dashboard.getPropertyStatsByQuarter(year);
        };
    }

    private long count(StatusProperty status) {
        PropertyRequestDTO search = new PropertyRequestDTO();
        search.setStatus(status.getStatus());
        search.setStaffId(access.scope(null));
        return properties.getProperties(search, PageRequest.of(0, 1)).getTotalElements();
    }
}
