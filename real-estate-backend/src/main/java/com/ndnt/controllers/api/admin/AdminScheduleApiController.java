package com.ndnt.controllers.api.admin;

import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.model.dto.response.ResponseDTO;
import com.ndnt.model.dto.staff.StaffScheduling.Cell;
import com.ndnt.model.dto.staff.StaffScheduling.Configuration;
import com.ndnt.model.dto.staff.StaffScheduling.Person;
import com.ndnt.model.dto.staff.StaffScheduling.Preview;
import com.ndnt.model.dto.staff.StaffScheduling.Shift;
import com.ndnt.model.dto.staff.StaffScheduling.Week;
import com.ndnt.services.interfaces.property.ListingReviewService;
import com.ndnt.services.interfaces.property.ListingReviewService.Workload;
import com.ndnt.services.interfaces.staff.StaffScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.dao.PessimisticLockingFailureException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@RestController
@RequestMapping("/api/secure/admin")
@RequiredArgsConstructor
public class AdminScheduleApiController {
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final StaffScheduleService schedules;
    private final ListingReviewService reviews;

    public record Profile(String email, boolean enabled, long version) {}
    public record Range(LocalDate from, LocalDate to, List<Integer> days, List<Integer> shifts, boolean remove, String versions) {}
    public record CopyWeek(LocalDate week, long version, boolean empty) {}
    public record Schedule(Week week, boolean editable, Configuration configuration) {}
    public record Message(String message) {}

    private static LocalDate monday(LocalDate date) {
        return (date == null ? LocalDate.now(ZONE) : date).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    @GetMapping("/staff")
    public List<Person> staff(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate week,
                              @RequestParam(defaultValue = "") String q, @RequestParam(required = false) Boolean enabled) {
        return schedules.staff(monday(week), q, enabled);
    }

    @GetMapping("/staff/workload")
    public List<Workload> workload() {
        return reviews.workload();
    }

    @PutMapping("/staff/{id}/profile")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void profile(@PathVariable Integer id, @RequestBody Profile body) {
        schedules.profile(id, body.email(), body.enabled(), body.version());
    }

    @PostMapping("/staff/{id}/assignments/preview")
    public Preview preview(@PathVariable Integer id, @RequestBody Range body) {
        return schedules.preview(id, body.from(), body.to(), body.days(), body.shifts(), body.remove());
    }

    @PostMapping("/staff/{id}/assignments")
    public Message assign(@PathVariable Integer id, @RequestBody Range body) {
        return new Message(schedules.assign(new Preview(id, body.from(), body.to(), body.days(), body.shifts(), body.remove(), List.of(), body.versions())));
    }

    @GetMapping("/schedule")
    public Schedule schedule(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate week) {
        Week selected = schedules.week(monday(week));
        boolean admin = AdminAccess.isAdmin();
        if (!admin) selected = withoutEmails(selected);
        return new Schedule(selected, admin && selected.start().isAfter(LocalDate.now(ZONE)), admin ? schedules.configuration() : null);
    }

    /** Nhân viên xem được ai trực ca nào, nhưng không xem email của nhau. */
    private static Week withoutEmails(Week week) {
        List<Shift> shifts = week.shifts().stream().map(shift -> new Shift(shift.number(), shift.start(), shift.end(), shift.cells().stream()
                .map(cell -> new Cell(cell.date(), cell.label(), cell.today(), cell.current(), cell.people().stream()
                        .map(person -> new Person(person.id(), person.name(), person.username(), "", person.enabled(), person.active(), person.shifts(), person.version())).toList())).toList())).toList();
        return new Week(week.start(), week.end(), week.source(), week.sourceWeek(), week.preview(), week.version(), shifts, week.warning());
    }

    @PostMapping("/schedule/copy")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void copy(@RequestBody CopyWeek body) {
        schedules.copy(body.week(), body.version(), body.empty());
    }

    @PutMapping("/schedule/configuration")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void configure(@RequestBody Configuration body) {
        schedules.configure(body.firstStart(), body.firstEnd(), body.secondStart(), body.secondEnd(), body.version());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    ResponseEntity<ResponseDTO> invalid() {
        return problem(new PropertyProblem(422, "VALIDATION_ERROR", "Kiểm tra ngày, giờ và chọn ít nhất một thứ, một ca trước khi tiếp tục."));
    }

    @ExceptionHandler({OptimisticLockingFailureException.class, PessimisticLockingFailureException.class, DataIntegrityViolationException.class})
    ResponseEntity<ResponseDTO> conflict() {
        return problem(new PropertyProblem(409, "SCHEDULE_CONFLICT", "Lịch hoặc nhân viên vừa được người khác sửa. Hãy tải lại trước khi lưu."));
    }

    private static ResponseEntity<ResponseDTO> problem(PropertyProblem problem) {
        ResponseDTO body = new ResponseDTO();
        body.setMessage(problem.getMessage());
        body.setDetail(problem.getCode());
        return ResponseEntity.status(problem.getStatus()).body(body);
    }
}
