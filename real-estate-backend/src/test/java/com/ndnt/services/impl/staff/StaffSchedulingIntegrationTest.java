package com.ndnt.services.impl.staff;

import com.ndnt.controlleradvices.exceptions.PropertyProblem;
import com.ndnt.model.entity.*;
import com.ndnt.repositories.*;
import com.ndnt.services.interfaces.staff.StaffScheduleService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties={"spring.config.location=classpath:test.properties",
        "spring.datasource.url=jdbc:h2:mem:staffschedule;MODE=MYSQL;NON_KEYWORDS=USER;DB_CLOSE_DELAY=-1;LOCK_TIMEOUT=15000",
        "property.mail.review-inbox=backup@example.com"})
class StaffSchedulingIntegrationTest {
    private static final String ADMIN = "/api/secure/admin";
    @Autowired com.ndnt.utils.JwtUtils jwt;
    @Autowired StaffScheduleService service;
    @Autowired StaffScheduleConfigRepository configs;
    @Autowired StaffScheduleWeekRepository weeks;
    @Autowired StaffModerationProfileRepository profiles;
    @Autowired UserRepository users;
    @Autowired RoleRepository roles;
    @Autowired WebApplicationContext context;
    MockMvc mvc;
    Integer staffId;
    LocalDate monday=LocalDate.of(2026,12,14), next=LocalDate.of(2026,12,21);

    private void admin() {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(
                "schedule-admin","",List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))));
    }
    @BeforeEach void setup() {
        weeks.deleteAll(); profiles.deleteAll(); configs.deleteAll(); configs.saveAndFlush(new StaffScheduleConfig());
        var role=roles.getByCode("ROLE_STAFF");
        if (role==null) { role=new RoleEntity(); role.setCode("ROLE_STAFF"); role.setName("Staff"); role=roles.save(role); }
        var user=new UserEntity(); user.setUsername("schedule_"+UUID.randomUUID()); user.setPassword("unused");
        user.setRole(role); user.setFullname("Nhân viên kiểm duyệt"); user=users.save(user); staffId=user.getId();
        admin(); ReflectionTestUtils.setField(service,"clock",Clock.fixed(Instant.parse("2026-12-14T00:00:00Z"),ZoneOffset.UTC));
        service.profile(staffId,"review"+staffId+"@gmail.com",true,-1);
        mvc=MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }
    @AfterEach void clear() { SecurityContextHolder.clearContext(); }
    private void assign(LocalDate date) {
        var preview=service.preview(staffId,date,date,List.of(date.getDayOfWeek().getValue()),List.of(1,2),false);
        service.assign(preview);
    }
    @Test void accountGmailDefaultsApplyToDisplayAssignmentsAndDutyUntilProfileIsSaved() {
        profiles.deleteById(staffId);
        var staff = users.findById(staffId).orElseThrow();
        String email = "account" + staffId + "@gmail.com";
        staff.setEmail("  " + email.toUpperCase(Locale.ROOT) + "  ");
        users.saveAndFlush(staff);

        var person = service.person(staffId,next);
        assertEquals(email,person.email());
        assertTrue(person.enabled());
        assertEquals(-1,person.version());
        assertFalse(profiles.existsById(staffId));
        assertTrue(service.staff(next,email,true).stream().anyMatch(p -> p.id().equals(staffId)));
        assign(next);
        var recipients = service.onDuty(Instant.parse("2026-12-21T01:00:00Z")).recipients();
        assertEquals(email,recipients.getFirst().email());

        service.profile(staffId,"override"+staffId+"@gmail.com",false,person.version());
        assertFalse(service.person(staffId,next).enabled());
        assertEquals("override"+staffId+"@gmail.com",service.person(staffId,next).email());
        assertTrue(service.onDuty(Instant.parse("2026-12-21T01:00:00Z")).recipients().isEmpty());
    }
    @Test void missingOrNonGmailAccountEmailDefaultsToEmptyAndDisabled() {
        profiles.deleteById(staffId);
        var staff = users.findById(staffId).orElseThrow();
        for (String email : Arrays.asList(null,"  ","staff"+staffId+"@example.com","invalid"+staffId+"@gmail.com.extra")) {
            staff.setEmail(email);
            staff = users.saveAndFlush(staff);
            var person = service.person(staffId,next);
            assertEquals("",person.email());
            assertFalse(person.enabled());
            assertThrows(PropertyProblem.class,() -> service.preview(staffId,next,next,List.of(1),List.of(1),false));
        }
    }
    @Test void persistsBothShiftsAndFiltersDutyBoundaries() {
        assign(next);
        assertEquals(2,service.person(staffId,next).shifts());
        assertEquals(1,service.onDuty(Instant.parse("2026-12-21T01:00:00Z")).recipients().size());
        assertTrue(service.onDuty(Instant.parse("2026-12-21T05:00:00Z")).recipients().isEmpty());
        assertEquals(2,service.onDuty(Instant.parse("2026-12-21T06:00:00Z")).shift());
        assertTrue(service.onDuty(Instant.parse("2026-12-21T10:00:00Z")).recipients().isEmpty());
    }
    @Test void inheritanceBackfillsButPreviewDoesNotPersistAndEmptyStaysEmpty() {
        assign(next);
        long count=weeks.count();
        var preview=service.week(next.plusWeeks(3)); assertTrue(preview.preview()); assertEquals(count,weeks.count());
        assertEquals(1,preview.shifts().getFirst().cells().getFirst().people().size());
        assertEquals(1,service.onDuty(next.plusWeeks(3).atTime(9,0).atZone(StaffScheduleServiceImpl.ZONE).toInstant()).recipients().size());
        assertEquals(count+3,weeks.count());
        var emptyWeek=next.plusWeeks(4); service.copy(emptyWeek,-1,true);
        assertTrue(service.week(emptyWeek.plusWeeks(1)).shifts().getFirst().cells().getFirst().people().isEmpty());
    }
    @Test void repeatedRangeAndConcurrentConfirmDoNotCreateDuplicates() throws Exception {
        var preview=service.preview(staffId,next,next.plusWeeks(1),List.of(1),List.of(1,2),false);
        var pool=Executors.newFixedThreadPool(2);
        try {
            Callable<Boolean> save=() -> { admin(); try { service.assign(preview); return true; }
                catch(PropertyProblem ex) { assertEquals(409,ex.getStatus()); return false; }
                finally { SecurityContextHolder.clearContext(); } };
            var results=pool.invokeAll(List.of(save,save));
            assertEquals(1,results.stream().filter(f -> { try { return f.get(); } catch(Exception e) { throw new RuntimeException(e); }}).count());
        } finally { pool.shutdownNow(); }
        admin(); assertEquals(2,service.person(staffId,next).shifts()); assertEquals(2,service.person(staffId,next.plusWeeks(1)).shifts());
        var repeat=service.preview(staffId,next,next,List.of(1),List.of(1,2),false);
        assertTrue(service.assign(repeat).contains("thêm 0"));
    }
    @Test void disabledStaffNotCopiedOrRoutedAndStalePreviewRejected() {
        assign(next); var preview=service.preview(staffId,next.plusDays(1),next.plusDays(1),List.of(2),List.of(1),false);
        var p=service.person(staffId,next); service.profile(staffId,p.email(),false,p.version());
        assertThrows(PropertyProblem.class,() -> service.assign(preview));
        assertTrue(service.onDuty(Instant.parse("2026-12-21T02:00:00Z")).recipients().isEmpty());
        assertEquals("backup@example.com",service.onDuty(Instant.parse("2026-12-21T02:00:00Z")).fallbackEmail());
        assertTrue(service.week(next.plusWeeks(1)).shifts().getFirst().cells().getFirst().people().isEmpty());
    }
    @Test void changingDefaultsDoesNotRewriteSavedWeek() {
        assign(next); var cfg=service.configuration();
        service.configure(LocalTime.of(7,0),LocalTime.of(11,0),LocalTime.of(12,0),LocalTime.of(16,0),cfg.version());
        assertEquals(LocalTime.of(8,0),service.week(next).shifts().getFirst().start());
        assertEquals(LocalTime.of(7,0),service.week(next.plusWeeks(1)).shifts().getFirst().start());
        assertThrows(PropertyProblem.class,() -> service.configure(LocalTime.of(9,0),LocalTime.of(14,0),LocalTime.of(13,0),LocalTime.of(17,0),service.configuration().version()));
    }
    @Test void removeIsScopedToOneStaffAndPastShiftsCannotBeEdited() {
        assign(next);
        var other=new UserEntity(); other.setUsername("schedule_other_"+UUID.randomUUID()); other.setPassword("unused");
        other.setRole(roles.getByCode("ROLE_STAFF")); other=users.save(other);
        service.profile(other.getId(),"review"+other.getId()+"@gmail.com",true,-1);
        service.assign(service.preview(other.getId(),next,next,List.of(1),List.of(1,2),false));
        var preview=service.preview(staffId,next,next,List.of(1),List.of(1),true); service.assign(preview);
        assertEquals(1,service.person(staffId,next).shifts());
        assertEquals(2,service.person(other.getId(),next).shifts());
        assertThrows(PropertyProblem.class,() -> service.preview(staffId,monday.minusDays(1),monday,List.of(1),List.of(1),false));
    }
    @Test void copyReplacesExistingWeekWithoutUniqueKeyCollisions() {
        assign(next); assign(next.plusWeeks(1));
        var target=service.week(next.plusWeeks(1));
        service.copy(target.start(),target.version(),false);
        assertEquals(2,service.person(staffId,target.start()).shifts());
        service.copy(target.start(),service.week(target.start()).version(),true);
        assertEquals(0,service.person(staffId,target.start()).shifts());
        assertThrows(PropertyProblem.class,() -> service.copy(target.start(),target.version(),false));
    }
    @Test void adminApiServesScheduleAndProtectsWrites() throws Exception {
        assign(next);
        String admin=bearer("admin","ROLE_ADMIN"), colleague=bearer(users.findById(staffId).orElseThrow().getUsername(),"ROLE_STAFF"), customer=bearer("customer","ROLE_USER");
        mvc.perform(get(ADMIN+"/staff").param("week",next.plusDays(2).toString()).header("Authorization",admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$[?(@.id=="+staffId+")].shifts").value(2));
        mvc.perform(get(ADMIN+"/staff").param("week","invalid-date").header("Authorization",admin)).andExpect(status().isUnprocessableEntity());
        mvc.perform(get(ADMIN+"/staff/workload").header("Authorization",admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$[*].id",org.hamcrest.Matchers.hasItem(staffId)));
        String email="review"+staffId+"@gmail.com";
        mvc.perform(get(ADMIN+"/schedule").param("week",next.toString()).header("Authorization",admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.week.start").value(next.toString())).andExpect(jsonPath("$.configuration").exists())
                .andExpect(content().string(org.hamcrest.Matchers.containsString(email)));
        mvc.perform(get(ADMIN+"/schedule").param("week",next.toString()).header("Authorization",colleague))
                .andExpect(status().isOk()).andExpect(jsonPath("$.editable").value(false)).andExpect(jsonPath("$.configuration").isEmpty())
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString(email))));
        mvc.perform(get(ADMIN+"/schedule").header("Authorization",customer)).andExpect(status().isForbidden());
        mvc.perform(get(ADMIN+"/schedule")).andExpect(status().isUnauthorized());
        String range="{\"from\":\""+next+"\",\"to\":\""+next+"\",\"days\":[1],\"shifts\":[1],\"remove\":false";
        mvc.perform(get(ADMIN+"/staff").header("Authorization",colleague)).andExpect(status().isForbidden());
        for (var write : List.of(post(ADMIN+"/schedule/copy"),put(ADMIN+"/schedule/configuration"),put(ADMIN+"/staff/"+staffId+"/profile"),
                post(ADMIN+"/staff/"+staffId+"/assignments"),post(ADMIN+"/staff/"+staffId+"/assignments/preview")))
            mvc.perform(write.header("Authorization",colleague).contentType("application/json").content(range+"}")).andExpect(status().isForbidden());
        mvc.perform(post(ADMIN+"/staff/"+staffId+"/assignments/preview").header("Authorization",admin).contentType("application/json").content(range+"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.slots[0].exists").value(true)).andExpect(jsonPath("$.versions").isNotEmpty());
        mvc.perform(post(ADMIN+"/staff/"+staffId+"/assignments/preview").header("Authorization",admin).contentType("application/json").content("{\"from\":\"hôm nay\"}"))
                .andExpect(status().isUnprocessableEntity());
        var person=service.person(staffId,next);
        String profile="{\"email\":\""+person.email()+"\",\"enabled\":true,\"version\":"+person.version()+"}";
        mvc.perform(put(ADMIN+"/staff/"+staffId+"/profile").header("Authorization",admin).contentType("application/json").content(profile)).andExpect(status().isNoContent());
        var configuration=service.configuration();
        mvc.perform(put(ADMIN+"/schedule/configuration").header("Authorization",admin).contentType("application/json")
                .content("{\"firstStart\":\"08:00\",\"firstEnd\":\"12:00\",\"secondStart\":\"13:00\",\"secondEnd\":\"17:00\",\"version\":"+configuration.version()+"}"))
                .andExpect(status().isNoContent());
        admin();
        var preview=service.preview(staffId,next,next,List.of(1),List.of(1),false);
        mvc.perform(post(ADMIN+"/staff/"+staffId+"/assignments").header("Authorization",admin).contentType("application/json")
                .content(range+",\"versions\":\""+preview.versions()+"\"}")).andExpect(status().isOk()).andExpect(jsonPath("$.message").isNotEmpty());
    }
    private String bearer(String username,String role) throws Exception {
        // Quyền được hỏi lại từ cơ sở dữ liệu ở mỗi yêu cầu, nên tài khoản phải có thật.
        if (!users.existsByUsername(username)) {
            var code=roles.getByCode(role);
            if (code==null) { code=new RoleEntity(); code.setCode(role); code.setName(role); code=roles.save(code); }
            var account=new UserEntity(); account.setUsername(username); account.setPassword("unused"); account.setStatus(1); account.setRole(code);
            users.save(account);
        }
        var user=new com.ndnt.model.dto.UserDTO(); user.setId(1); user.setUsername(username); user.setRoleCode(role);
        return "Bearer "+jwt.generateToken(user);
    }
}
